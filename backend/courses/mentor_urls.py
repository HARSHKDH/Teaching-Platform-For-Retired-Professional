from django.urls import path
from users import views as user_views
from . import views

urlpatterns = [
    path('', user_views.MentorListView.as_view(), name='mentor_list'),
    path('stats/', views.MentorStatsView.as_view(), name='mentor_stats'),
    path('batches/', views.MentorBatchesView.as_view(), name='mentor_batches'),
    path('recommendations/', user_views.recommended_mentors, name='recommended_mentors'),
    path('<int:pk>/', user_views.MentorDetailView.as_view(), name='mentor_detail'),
]
