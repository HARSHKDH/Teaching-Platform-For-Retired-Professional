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

from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from datetime import timedelta

class FunctionalFlowTests(APITestCase):
    def setUp(self):
        self.student=User.objects.create_user(username='student2',email='student2@example.invalid',password='Testing!123',user_type='student')
        self.mentor=User.objects.create_user(username='mentor2',email='mentor2@example.invalid',password='Testing!123',user_type='mentor',verification_status='pending')
        self.admin=User.objects.create_user(username='admin2',email='admin2@example.invalid',password='Testing!123',user_type='admin',is_staff=True)

    def test_docs_approval_course_lesson_enrollment_certificate_meeting(self):
        self.client.force_authenticate(self.mentor)
        data={'degree':SimpleUploadedFile('degree.pdf',b'%PDF-1.4 test',content_type='application/pdf'),
              'experience':SimpleUploadedFile('experience.pdf',b'%PDF-1.4 test',content_type='application/pdf')}
        self.assertEqual(self.client.post('/api/auth/mentor/upload-docs/',data,format='multipart').status_code,201)
        from users.models import VerificationDocument
        doc=VerificationDocument.objects.first()
        self.assertEqual(self.client.get(f'/api/admin/documents/{doc.id}/').status_code,403)
        self.assertEqual(self.client.post('/api/batches/',{'title':'New','description':'description','category':'tech','price':0}).status_code,403)
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.get(f'/api/admin/documents/{doc.id}/').status_code,200)
        self.assertEqual(self.client.post(f'/api/admin/mentors/{self.mentor.id}/approve/').status_code,200)
        self.mentor.refresh_from_db()
        self.client.force_authenticate(self.mentor)
        b=self.client.post('/api/batches/',{'title':'New','description':'description','category':'tech','price':0,'is_published':True})
        self.assertEqual(b.status_code,201,b.data);bid=b.data['id']
        lesson=self.client.post(f'/api/batches/{bid}/content/',{'title':'Lesson','description':'Learn','video_url':'https://example.invalid/learn'})
        self.assertEqual(lesson.status_code,201,lesson.data)
        meet=self.client.post(f'/api/batches/{bid}/sessions/',{'title':'Meeting','meeting_url':'https://example.invalid/meet','scheduled_at':(timezone.now()+timedelta(days=1)).isoformat()})
        self.assertEqual(meet.status_code,201,meet.data)
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.get(f'/api/batches/{bid}/sessions/').status_code,403)
        e=self.client.post(f'/api/batches/{bid}/enroll/')
        self.assertEqual(e.status_code,201,e.data)
        self.assertEqual(self.client.get(f'/api/enrollments/{e.data["id"]}/certificate/').status_code,403)
        self.assertEqual(self.client.get(f'/api/batches/{bid}/sessions/').status_code,200)
        p=self.client.patch(f'/api/enrollments/progress/{lesson.data["id"]}/',{})
        self.assertEqual(p.data['completion_percentage'],100)
        pdf=self.client.get(f'/api/enrollments/{e.data["id"]}/certificate/')
        self.assertEqual(pdf.status_code,200)
        self.assertTrue(pdf.content.startswith(b'%PDF'))

    def test_mood_private_and_fake_booking_disabled(self):
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.post('/api/wellness/mood/',{'mood_score':'bad'}).status_code,400)
        self.assertEqual(self.client.post('/api/wellness/mood/',{'mood_score':4}).status_code,201)
        self.assertEqual(len(self.client.get('/api/wellness/mood/history/').data),1)
        self.client.force_authenticate(self.mentor)
        self.assertEqual(self.client.get('/api/wellness/mood/history/').data,[])
        self.assertEqual(self.client.post('/api/wellness/sessions/',{}).status_code,503)

    def test_legacy_and_reverse(self):
        self.mentor.verification_status='approved';self.mentor.save()
        self.client.force_authenticate(self.mentor)
        p=self.client.post('/api/legacy/',{'title':'Project','description':'Test','problem_statement':'Test','category':'tech','difficulty_level':'beginner'})
        self.assertEqual(p.status_code,201,p.data)
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.post(f'/api/legacy/{p.data["id"]}/submit/',{'description':'QA','submission_url':'https://example.invalid/qa'}).status_code,201)
        t=self.client.post('/api/legacy/tutorials/',{'title':'Digital skills','description':'QA','category':'tech','content_url':'https://example.invalid/learn'})
        self.assertEqual(t.status_code,201,t.data)
        self.client.force_authenticate(self.mentor)
        self.assertEqual(self.client.post(f'/api/legacy/tutorials/{t.data["id"]}/join/').status_code,200)
