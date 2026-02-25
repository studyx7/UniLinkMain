from rest_framework import serializers
from .models import User, LostFoundItem, ChatMessage, BloodDonor, DirectMessage, Notification, BloodChatThread, BloodChatMessage, SupportRequest


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "phone_number",
            "role",
            "password",
            "profile_photo",
        ]

    def create(self, validated_data):
        blood_group = self.context['request'].data.get('blood_group')
        password = validated_data.pop("password", None)
        profile_photo = validated_data.pop("profile_photo", None)
        
        user = User(**validated_data)
        if password:
            user.set_password(password)
        if profile_photo:
            user.profile_photo = profile_photo
        user.save()
        
        if blood_group and user.role != 'admin':
            BloodDonor.objects.create(user=user, blood_group=blood_group)
        return user


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "email", "phone_number", "profile_photo"]
        extra_kwargs = {
            "username": {"required": False},
            "email": {"required": False},
            "phone_number": {"required": False},
            "profile_photo": {"required": False},
        }


class BloodDonorSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source="user.username")
    phone_number = serializers.ReadOnlyField(source="user.phone_number")
    role = serializers.ReadOnlyField(source="user.role")

    class Meta:
        model = BloodDonor
        fields = ["id", "user", "username", "blood_group", "phone_number", "role"]


class LostFoundItemSerializer(serializers.ModelSerializer):
    uploader_name = serializers.ReadOnlyField(source="user.username")
    uploaded_at = serializers.DateTimeField(
        source="created_at",
        format="%b %d, %I:%M %p",
        read_only=True
    )

    class Meta:
        model = LostFoundItem
        fields = [
            "id",
            "user",
            "uploader_name",
            "item_type",
            "description",
            "contact_phone",
            "image",
            "reactions",
            "is_resolved",
            "uploaded_at",
        ]


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(source="sender.username")
    recipient_name = serializers.ReadOnlyField(source="recipient.username")
    sent_at = serializers.DateTimeField(source="created_at", format="%b %d, %I:%M %p", read_only=True)

    class Meta:
        model = ChatMessage
        fields = ["id", "item", "sender", "sender_name", "recipient", "recipient_name", "message", "sent_at"]


class DirectMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(source="sender.username")
    recipient_name = serializers.ReadOnlyField(source="recipient.username")
    sent_at = serializers.DateTimeField(source="created_at", format="%b %d, %I:%M %p", read_only=True)

    class Meta:
        model = DirectMessage
        fields = ["id", "sender", "sender_name", "recipient", "recipient_name", "message", "sent_at"]


class NotificationSerializer(serializers.ModelSerializer):
    sent_at = serializers.DateTimeField(source="created_at", format="%b %d, %I:%M %p", read_only=True)

    class Meta:
        model = Notification
        fields = ["id", "type", "message", "is_read", "related_id", "sent_at"]


class BloodChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(source="sender.username")
    sender_id = serializers.ReadOnlyField(source="sender.id")
    sent_at = serializers.DateTimeField(source="timestamp", format="%b %d, %I:%M %p", read_only=True)

    class Meta:
        model = BloodChatMessage
        fields = ["id", "thread", "sender", "sender_id", "sender_name", "message", "is_read", "sent_at", "timestamp"]


class BloodChatThreadSerializer(serializers.ModelSerializer):
    other_user_id = serializers.SerializerMethodField()
    other_user_name = serializers.SerializerMethodField()
    other_user_blood_group = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    updated_at_formatted = serializers.DateTimeField(source="updated_at", format="%b %d, %I:%M %p", read_only=True)

    class Meta:
        model = BloodChatThread
        fields = ["id", "user1", "user2", "other_user_id", "other_user_name", "other_user_blood_group", 
                  "last_message", "unread_count", "created_at", "updated_at", "updated_at_formatted"]

    def get_other_user_id(self, obj):
        current_user = self.context['request'].user
        other_user = obj.get_other_user(current_user)
        return other_user.id

    def get_other_user_name(self, obj):
        current_user = self.context['request'].user
        other_user = obj.get_other_user(current_user)
        return other_user.username

    def get_other_user_blood_group(self, obj):
        current_user = self.context['request'].user
        other_user = obj.get_other_user(current_user)
        try:
            return other_user.blood_profile.blood_group
        except:
            return "N/A"

    def get_last_message(self, obj):
        last_msg = obj.messages.last()
        if last_msg:
            return {
                "message": last_msg.message,
                "sender_id": last_msg.sender.id,
                "timestamp": last_msg.timestamp.strftime("%b %d, %I:%M %p")
            }
        return None

    def get_unread_count(self, obj):
        current_user = self.context['request'].user
        return obj.messages.filter(is_read=False).exclude(sender=current_user).count()


class SupportRequestSerializer(serializers.ModelSerializer):
    created_at_formatted = serializers.DateTimeField(source="created_at", format="%b %d, %I:%M %p", read_only=True)
    
    class Meta:
        model = SupportRequest
        fields = ["id", "user", "name", "phone", "email", "description", "photo", "is_resolved", "created_at", "created_at_formatted"]
        read_only_fields = ["is_resolved"]
