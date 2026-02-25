from django.db import models

class AuditoriumBooking(models.Model):
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name="bookings", null=True, blank=True)
    auditorium_name = models.CharField(max_length=255)
    coordinator = models.CharField(max_length=255)
    department = models.CharField(max_length=255, default="General")
    program = models.CharField(max_length=255)
    booking_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    requirements = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "auditorium_bookings"  # ✅ use the existing table
        unique_together = ("auditorium_name", "booking_date", "start_time", "end_time")

