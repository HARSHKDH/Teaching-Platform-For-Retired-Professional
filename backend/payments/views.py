from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(["POST"])
def create_order(request):
    return Response({"error": "Paid checkout is not configured. Free batches can be enrolled directly."}, status=503)

@api_view(["POST"])
def verify_payment(request):
    return Response({"error": "Payment verification is unavailable until a real gateway is configured."}, status=503)
