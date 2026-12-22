from django.urls import path
from . import views

urlpatterns = [
    path('<int:pk>/certificate/',views.download_certificate),
    path('progress/<int:pk>/',views.update_progress),
    path('', views.MyEnrollmentsView.as_view(), name='my_enrollments'),
]
