from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.http import HttpResponse
from rest_framework.exceptions import PermissionDenied
from .models import Batch, Content, Enrollment, Progress
from .serializers import BatchSerializer, BatchDetailSerializer, EnrollmentSerializer

import io
try:
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import landscape, letter
    from reportlab.lib.units import inch
except ImportError:
    canvas = None

User = get_user_model()


class BatchListView(generics.ListCreateAPIView):
    serializer_class = BatchSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = Batch.objects.filter(is_published=True, mentor__verification_status='approved')
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        if category: qs = qs.filter(category=category)
        if search: qs = qs.filter(title__icontains=search)
        return qs.select_related('mentor')

    def perform_create(self, serializer):
        if self.request.user.user_type != "mentor" or self.request.user.verification_status != "approved":
            raise PermissionDenied("Only approved mentors can create batches.")
        serializer.save(mentor=self.request.user)


class BatchDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BatchDetailSerializer
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.user_type == "mentor" and user.verification_status == "approved":
            if self.request.method == "GET":
                from django.db.models import Q
                return Batch.objects.filter(Q(is_published=True, mentor__verification_status="approved") | Q(mentor=user))
            return Batch.objects.filter(mentor=user)
        if self.request.method != 'GET': return Batch.objects.none()
        from django.db.models import Q
        public = Q(is_published=True, mentor__verification_status='approved')
        if user.is_authenticated and user.user_type == 'student':
            public |= Q(enrollments__student=user,enrollments__payment_status='completed')
        return Batch.objects.filter(public).distinct()

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


@api_view(['POST'])
def enroll_batch(request, pk):
    """Enroll a student in a batch (post-payment)."""
    try:
        batch = Batch.objects.get(pk=pk, is_published=True, mentor__verification_status='approved')
    except Batch.DoesNotExist:
        return Response({'error': 'Batch not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.user.user_type != 'student':
        return Response({'error': 'Only students may enroll'}, status=403)
    if batch.price != 0:
        return Response({'error': 'Paid enrollments are not enabled'}, status=503)
    with transaction.atomic():
        batch=Batch.objects.select_for_update().get(pk=batch.pk)
        if batch.enrolled_count >= batch.max_students:
            return Response({'error':'Batch is full'},status=409)
        enrollment, created=Enrollment.objects.get_or_create(student=request.user,batch=batch,defaults={'payment_status':'completed'})
    if not created:
        return Response({'error': 'Already enrolled'}, status=status.HTTP_400_BAD_REQUEST)
    return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)


class MyEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer

    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user).select_related('batch')


class MentorStatsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        batches = request.user.batches.all()
        total_students = sum(b.enrolled_count for b in batches)
        total_earned = sum((b.enrolled_count * float(b.price)) for b in batches)
        return Response({
            'total_students': total_students,
            'total_batches': batches.count(),
            'total_earned': total_earned,
            'mentor_share': total_earned * 0.7,
            'karma_points': request.user.karma_points,
            'badge_level': request.user.badge_level,
        })


class MentorBatchesView(generics.ListAPIView):
    serializer_class = BatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Batch.objects.filter(mentor=self.request.user)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def download_certificate(request, pk):
    try:
        enrollment = Enrollment.objects.get(pk=pk, student=request.user)
    except Enrollment.DoesNotExist:
        return Response({'error': 'Not found'}, status=404)
        
    total=enrollment.batch.contents.count()
    done=enrollment.progress_items.filter(completed=True,content__batch=enrollment.batch).count()
    if enrollment.payment_status != 'completed' or not total or done < total:
        return Response({"error": "Complete the course before downloading a certificate."}, status=403)
    
    if not canvas:
        return Response({'error': 'PDF generation not available'}, status=500)
        
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=landscape(letter))
    
    # Draw certificate
    c.rect(0.5*inch, 0.5*inch, 10*inch, 7.5*inch)
    c.rect(0.6*inch, 0.6*inch, 9.8*inch, 7.3*inch)

    c.setFont("Helvetica-Bold", 36)
    c.drawCentredString(5.5*inch, 6*inch, "Certificate of Completion")
    
    c.setFont("Helvetica", 20)
    c.drawCentredString(5.5*inch, 4.5*inch, "This is to certify that")
    
    name = request.user.get_full_name() or request.user.email
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(5.5*inch, 3.5*inch, name)
    
    c.setFont("Helvetica", 20)
    c.drawCentredString(5.5*inch, 2.5*inch, "has successfully completed the batch")
    
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(5.5*inch, 1.5*inch, enrollment.batch.title)
    
    c.setFont("Helvetica", 14)
    mentor_name = enrollment.batch.mentor.get_full_name() or enrollment.batch.mentor.email
    c.drawString(1*inch, 0.5*inch, f"Mentor: {mentor_name}")
    c.drawRightString(10*inch, 0.5*inch, "Vridhi Platform")
    
    c.showPage()
    c.save()
    enrollment.certificate_issued = True
    enrollment.save(update_fields=["certificate_issued"])
    
    buffer.seek(0)
    response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="vridhi_cert_{enrollment.id}.pdf"'
    return response

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from .models import LiveSession
from .serializers import ContentSerializer

def owned_batch(user,pk):
    return Batch.objects.filter(pk=pk,mentor=user,mentor__verification_status='approved').first() if user.user_type=='mentor' else None

class LessonInput(serializers.ModelSerializer):
    video_url=serializers.URLField(required=False,allow_blank=True,max_length=500)
    def validate_video_url(self,value):
        if value and not value.startswith('https://'): raise serializers.ValidationError('Use an HTTPS resource URL.')
        return value
    class Meta:
        model=Content
        fields=['title','description','video_url','duration_minutes','order','is_preview']

@api_view(['POST'])
def create_content(request,pk):
    batch=owned_batch(request.user,pk)
    if not batch:return Response({'error':'Not found'},status=404)
    data=LessonInput(data=request.data)
    data.is_valid(raise_exception=True)
    with transaction.atomic():
        lesson=data.save(batch=batch)
        total=batch.contents.count()
        for enrollment in batch.enrollments.all():
            enrollment.completion_percentage=int(enrollment.progress_items.filter(completed=True,content__batch=batch).count()*100/total)
            enrollment.save(update_fields=['completion_percentage'])
    return Response(ContentSerializer(lesson).data,status=201)

@api_view(['PATCH'])
def update_progress(request,pk):
    enrollment=Enrollment.objects.filter(student=request.user,batch__contents__pk=pk,payment_status='completed').first()
    if not enrollment:return Response({'error':'Enrollment required'},status=403)
    content=Content.objects.get(pk=pk,batch=enrollment.batch)
    with transaction.atomic():
        enrollment=Enrollment.objects.select_for_update().get(pk=enrollment.pk)
        Progress.objects.update_or_create(enrollment=enrollment,content=content,defaults={'completed':True,'watched_percentage':100})
        total=enrollment.batch.contents.count()
        done=enrollment.progress_items.filter(completed=True,content__batch=enrollment.batch).count()
        enrollment.completion_percentage=int(done*100/total) if total else 0
        enrollment.save(update_fields=['completion_percentage'])
    return Response({'completion_percentage':enrollment.completion_percentage})

class SessionInput(serializers.ModelSerializer):
    def validate_meeting_url(self,value):
        if not value.startswith('https://'):raise serializers.ValidationError('Use an HTTPS meeting URL.')
        return value
    def validate_scheduled_at(self,value):
        if value<=timezone.now():raise serializers.ValidationError('Choose a future time.')
        return value
    class Meta:
        model=LiveSession
        fields=['id','title','scheduled_at','meeting_url','duration_minutes']
        extra_kwargs={'meeting_url':{'required':True,'allow_blank':False}}

@api_view(['GET','POST'])
def live_sessions(request,pk):
    batch=owned_batch(request.user,pk)
    if request.method=='POST':
        if not batch:return Response({'error':'Not found'},status=404)
        form=SessionInput(data=request.data);form.is_valid(raise_exception=True)
        item=form.save(batch=batch)
        return Response(SessionInput(item).data,status=201)
    if not batch:
        enrollment=Enrollment.objects.filter(batch_id=pk,student=request.user,payment_status='completed').first()
        if not enrollment:return Response({'error':'Enrollment required'},status=403)
        batch=enrollment.batch
    return Response(SessionInput(batch.live_sessions.all().order_by('scheduled_at'),many=True).data)
