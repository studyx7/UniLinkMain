from rest_framework import serializers
from .models import AuditoriumBooking

class AuditoriumBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditoriumBooking
        fields = "__all__"
