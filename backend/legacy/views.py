from django.db import transaction
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import LegacyProject, ProjectSubmission, StudentTutorial

class ProjectSerializer(serializers.ModelSerializer):
    mentor_name=serializers.CharField(source='mentor.get_full_name',read_only=True)
    class Meta:
        model=LegacyProject
        fields=['id','title','description','problem_statement','industry_context','difficulty_level','category','deadline','mentor_name']

class SubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model=ProjectSubmission
        fields=['id','description','submission_url','mentor_review','rating']
        read_only_fields=['mentor_review','rating']
    def validate_submission_url(self,value):
        if value and not value.startswith('https://'):raise serializers.ValidationError('Use an HTTPS URL.')
        return value

class TutorialSerializer(serializers.ModelSerializer):
    student_name=serializers.CharField(source='student.get_full_name',read_only=True)
    content_url=serializers.URLField(required=True,max_length=500)
    def validate_content_url(self,v):
        if not v.startswith('https://'):raise serializers.ValidationError('Use an HTTPS URL.')
        return v
    class Meta:
        model=StudentTutorial
        fields=['id','title','description','category','content_url','student_name']

@api_view(['GET','POST'])
def list_projects(request):
    if request.method=='GET':
        return Response(ProjectSerializer(LegacyProject.objects.filter(is_active=True,mentor__verification_status='approved').select_related('mentor')[:100],many=True).data)
    if request.user.user_type!='mentor' or request.user.verification_status!='approved':
        return Response({'error':'Approved mentors only'},status=403)
    s=ProjectSerializer(data=request.data);s.is_valid(raise_exception=True)
    s.save(mentor=request.user)
    return Response(s.data,status=201)

@api_view(['GET'])
def project_detail(request,pk):
    p=LegacyProject.objects.filter(pk=pk,is_active=True,mentor__verification_status='approved').first()
    return Response(ProjectSerializer(p).data) if p else Response({'error':'Not found'},status=404)

@api_view(['POST'])
def submit_project(request,pk):
    if request.user.user_type!='student':return Response({'error':'Students only'},status=403)
    p=LegacyProject.objects.filter(pk=pk,is_active=True,mentor__verification_status='approved').first()
    if not p:return Response({'error':'Not found'},status=404)
    s=SubmissionSerializer(data=request.data);s.is_valid(raise_exception=True)
    with transaction.atomic():
        _,created=ProjectSubmission.objects.get_or_create(project=p,student=request.user,defaults=s.validated_data)
    return Response({'message':'Submitted for mentor review.'},status=201) if created else Response({'error':'Already submitted'},status=409)

@api_view(['GET','POST'])
def tutorials(request):
    if request.method=='GET':
        return Response(TutorialSerializer(StudentTutorial.objects.filter(is_published=True).select_related('student')[:100],many=True).data)
    if request.user.user_type!='student':return Response({'error':'Students only'},status=403)
    s=TutorialSerializer(data=request.data);s.is_valid(raise_exception=True)
    s.save(student=request.user,is_published=True)
    return Response(s.data,status=201)

@api_view(['POST'])
def join_tutorial(request,pk):
    if request.user.user_type!='mentor' or request.user.verification_status!='approved':return Response({'error':'Approved mentors only'},status=403)
    t=StudentTutorial.objects.filter(pk=pk,is_published=True).first()
    if not t:return Response({'error':'Not found'},status=404)
    t.enrolled_mentors.add(request.user)
    return Response({'content_url':t.content_url})
