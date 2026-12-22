
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status


@api_view(['POST'])
def analyze_skills(request):

    # Candidate aur job ki skills receive karo
    candidate_skills = request.data.get('candidate_skills', [])
    required_skills = request.data.get('required_skills', [])

    # Input validation
    if not isinstance(candidate_skills, list) or not isinstance(required_skills, list):
        return Response(
            {"error": "Skills must be provided as lists."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not required_skills:
        return Response(
            {"error": "Required skills cannot be empty."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Skills ko lowercase mein convert karo
    candidate = {
        skill.strip().lower()
        for skill in candidate_skills
        if isinstance(skill, str) and skill.strip()
    }

    required = {
        skill.strip().lower()
        for skill in required_skills
        if isinstance(skill, str) and skill.strip()
    }

    if not required:
        return Response(
            {"error": "Provide at least one valid required skill."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Matching aur missing skills find karo
    matched = sorted(candidate & required)
    missing = sorted(required - candidate)

    # Match percentage calculate karo
    percentage = round((len(matched) / len(required)) * 100, 2)

    return Response({
        "match_percentage": percentage,
        "matched_skills": matched,
        "missing_skills": missing,
        "total_required_skills": len(required),
        "total_matched_skills": len(matched)
    })