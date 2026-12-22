from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import MoodCheck

@api_view(['POST'])
def log_mood(request):
    try:
        score=int(request.data.get('mood_score'))
    except (ValueError,TypeError):
        return Response({'error':'mood_score must be 1-5'},status=400)
    notes=request.data.get('notes','')
    if not 1<=score<=5 or not isinstance(notes,str) or len(notes)>2000:
        return Response({'error':'Invalid mood score or notes.'},status=400)
    mood=MoodCheck.objects.create(student=request.user,mood_score=score,notes=notes)
    return Response({'id':mood.id,'mood_score':score,'timestamp':mood.timestamp},status=201)

@api_view(['GET'])
def mood_history(request):
    return Response(list(MoodCheck.objects.filter(student=request.user).values('mood_score','notes','timestamp')[:30]))

@api_view(['POST'])
def book_session(request):
    return Response({'error':'No verified counselling service has been connected. No booking was made.'},status=503)
