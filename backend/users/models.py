from django.db import models
from django.contrib.auth.hashers import make_password, check_password


class User(models.Model):
    ROLE_CHOICES = [
        ('visitor', 'Visitor'),
        ('student', 'Student'),
        ('staff', 'Staff'),
        ('admin', 'Admin'),
    ]

    username = models.CharField(max_length=100, unique=True)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15, unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    password = models.CharField(max_length=128)
    profile_photo = models.ImageField(upload_to="profiles/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password)

    def __str__(self):
        return self.username


class LostFoundItem(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="lostfound_items"
    )

    TYPE_CHOICES = [
        ('lost', 'Lost'),
        ('found', 'Found'),
    ]
    item_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='lost')
    description = models.TextField()
    contact_phone = models.CharField(max_length=15)
    image = models.ImageField(upload_to="lostfound/", null=True, blank=True)

    reactions = models.PositiveIntegerField(default=0)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class ChatMessage(models.Model):
    item = models.ForeignKey(LostFoundItem, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_messages")
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name="received_messages", null=True, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Msg from {self.sender.username} on {self.item.id}"


class BloodDonor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="blood_profile")
    blood_group = models.CharField(max_length=10)
    last_donated = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username} ({self.blood_group})"


class DirectMessage(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_direct_messages")
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name="received_direct_messages")
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"From {self.sender.username} to {self.recipient.username}"


class Notification(models.Model):
    NOTIFICATION_TYPES = [
        ('CHAT', 'Chat Message'),
        ('INQUIRY', 'Item Inquiry'),
        ('BOOKING', 'Auditorium Booking'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    type = models.CharField(max_length=10, choices=NOTIFICATION_TYPES)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    related_id = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.username}: {self.type}"


class BloodChatThread(models.Model):
    """Chat thread between two blood donors"""
    user1 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blood_threads_as_user1')
    user2 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blood_threads_as_user2')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user1', 'user2')
        ordering = ['-updated_at']

    def __str__(self):
        return f"Chat: {self.user1.username} & {self.user2.username}"

    def get_other_user(self, current_user):
        """Get the other user in the thread"""
        return self.user2 if self.user1 == current_user else self.user1


class BloodChatMessage(models.Model):
    """Individual message in a blood donor chat"""
    thread = models.ForeignKey(BloodChatThread, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.sender.username}: {self.message[:30]}"


class PasswordResetOTP(models.Model):
    """OTP for password reset with expiration"""
    email = models.EmailField()
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)
    
    def is_expired(self):
        from django.utils import timezone
        from datetime import timedelta
        return timezone.now() > self.created_at + timedelta(minutes=10)
    
    def __str__(self):
        return f"OTP for {self.email}"


class SupportRequest(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="support_requests")
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    email = models.EmailField()
    description = models.TextField()
    photo = models.ImageField(upload_to="support/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"Support from {self.name} - {self.description[:30]}"


class LifeSavedRecord(models.Model):
    """Tracks when a user confirms a donor saved their life/helped"""
    donor = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saves_as_donor")
    saved_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saves_as_recipient")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('donor', 'saved_by')

    def __str__(self):
        return f"{self.saved_by.username} saved by {self.donor.username}"

