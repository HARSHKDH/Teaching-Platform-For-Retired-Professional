from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from courses.models import Batch, Enrollment, Content

User = get_user_model()

class DeploymentSafetyTests(APITestCase):
    def setUp(self):
        self.student = User.objects.create_user(username="student", email="student@example.invalid", password="test-password-123", user_type="student")
        self.mentor = User.objects.create_user(username="mentor", email="mentor@example.invalid", password="test-password-123", user_type="mentor", verification_status="approved")
        self.other = User.objects.create_user(username="other", email="other@example.invalid", password="test-password-123", user_type="mentor", verification_status="approved")
        self.batch = Batch.objects.create(title="Test", description="Test", category="tech", mentor=self.mentor, price=100, is_published=True)
        self.client.force_authenticate(self.student)

    def test_public_registration_cannot_make_admin(self):
        self.client.force_authenticate(None)
        response = self.client.post("/api/auth/signup/", {"email":"attacker@example.invalid","password":"local-long-password","confirm_password":"local-long-password","user_type":"admin"})
        self.assertEqual(response.status_code,400)
        self.assertFalse(User.objects.filter(email="attacker@example.invalid").exists())

    def test_real_registration_and_login(self):
        self.client.force_authenticate(None)
        response = self.client.post("/api/auth/signup/", {"email":"new@example.invalid","first_name":"New","last_name":"Student","password":"local-long-password","confirm_password":"local-long-password","user_type":"student"})
        self.assertEqual(response.status_code,201,response.data)
        response = self.client.post("/api/auth/login/", {"email":"new@example.invalid","password":"local-long-password"})
        self.assertEqual(response.status_code,200,response.data)
        self.assertIn("access",response.data)

    def test_profile_cannot_elevate_role(self):
        response = self.client.patch("/api/auth/profile/", {"user_type":"admin","badge_level":"Platinum Icon"})
        self.assertEqual(response.status_code,200)
        self.student.refresh_from_db()
        self.assertEqual(self.student.user_type,"student")
        self.assertEqual(self.student.badge_level,"")

    def test_payment_bypass_blocked(self):
        self.assertEqual(self.client.post("/api/payments/verify/", {"batch_id":self.batch.id}).status_code,503)
        self.assertFalse(Enrollment.objects.exists())
        self.assertEqual(self.client.post(f"/api/batches/{self.batch.id}/enroll/").status_code,503)

    def test_free_batch_enrollment(self):
        self.batch.price=0
        self.batch.save()
        self.assertEqual(self.client.post(f"/api/batches/{self.batch.id}/enroll/").status_code,201)
        self.assertEqual(Enrollment.objects.get().payment_status,"completed")

    def test_student_cannot_mutate_batch(self):
        self.assertEqual(self.client.patch(f"/api/batches/{self.batch.id}/", {"title":"Changed"}).status_code,404)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.delete(f"/api/batches/{self.batch.id}/").status_code,404)
        self.client.force_authenticate(self.mentor)
        self.assertEqual(self.client.patch(f"/api/batches/{self.batch.id}/", {"title":"Changed"}).status_code,200)

    def test_private_content_and_mentor_email_not_public(self):
        Content.objects.create(batch=self.batch,title="Private",video_url="https://example.invalid/private",is_preview=False)
        Content.objects.create(batch=self.batch,title="Preview",is_preview=True)
        self.client.force_authenticate(None)
        response=self.client.get(f"/api/batches/{self.batch.id}/")
        self.assertEqual([c["title"] for c in response.data["contents"]],["Preview"])
        self.assertNotIn("email",self.client.get(f"/api/mentors/{self.mentor.id}/").data)
