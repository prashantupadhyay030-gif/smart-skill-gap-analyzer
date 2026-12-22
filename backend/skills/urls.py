from django.urls import path
from .views import analyze_skills

urlpatterns = [
    path('analyze/', analyze_skills, name='analyze-skills'),
]