from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from .models import AuditoriumBooking
from .serializers import AuditoriumBookingSerializer

@api_view(["POST"])
def create_booking(request):
    data = request.data

    auditorium_name = data.get("auditorium_name")
    booking_date = data.get("booking_date")
    start_time = data.get("start_time")
    end_time = data.get("end_time")

    # Check for conflicting bookings
    conflict = AuditoriumBooking.objects.filter(
        auditorium_name=auditorium_name,
        booking_date=booking_date
    ).filter(
        ~Q(end_time__lte=start_time) & ~Q(start_time__gte=end_time)
    )

    if conflict.exists():
        return Response(
            {"message": "This auditorium is already booked for the selected time slot."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Add user_id to data if provided
    user_id = data.get("user_id")
    serializer = AuditoriumBookingSerializer(data=data)
    if serializer.is_valid():
        booking = serializer.save()
        if user_id:
            from users.models import User, Notification
            try:
                user = User.objects.get(id=user_id)
                booking.user = user
                booking.save()
                # Create confirmation notification
                Notification.objects.create(
                    user=user,
                    type='BOOKING',
                    message=f"Booking confirmed for {auditorium_name} on {booking_date}",
                    related_id=booking.id
                )
            except User.DoesNotExist:
                pass
        return Response({"message": "Booking successful!"}, status=status.HTTP_201_CREATED)
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
