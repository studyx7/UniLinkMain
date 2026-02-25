from django.db import models
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import (
    User,
    LostFoundItem,
    ChatMessage,
    BloodDonor,
    DirectMessage,
    Notification,
    BloodChatThread,
    BloodChatMessage,
    PasswordResetOTP,
    SupportRequest,
    LifeSavedRecord
)

from bookings.models import AuditoriumBooking
from bookings.serializers import AuditoriumBookingSerializer
from .serializers import (
    UserSerializer,
    LostFoundItemSerializer,
    ChatMessageSerializer,
    BloodDonorSerializer,
    DirectMessageSerializer,
    ProfileUpdateSerializer,
)
from .serializers import (
    NotificationSerializer,
    BloodChatMessageSerializer,
    BloodChatThreadSerializer,
    SupportRequestSerializer
)


@api_view(['POST'])
def check_user(request):
    email = request.data.get('email')
    phone = request.data.get('phone_number')
    
    email_exists = User.objects.filter(email=email).exists() if email else False
    phone_exists = User.objects.filter(phone_number=phone).exists() if phone else False
    
    return Response({
        "email_exists": email_exists,
        "phone_exists": phone_exists
    }, status=200)


@api_view(['POST'])
def signup(request):
    import random
    import string
    
    email = request.data.get('email')
    phone = request.data.get('phone_number')

    if User.objects.filter(email=email).exists():
        return Response({"error": "Email already exists"}, status=400)

    if User.objects.filter(phone_number=phone).exists():
        return Response({"error": "Phone number already exists"}, status=400)

    # Auto-generate password only if not provided
    password = request.data.get('password')
    
    if not password:
        # Generate password from email and phone
        email_part = email.split('@')[0][:4].upper()
        phone_part = phone[-4:]
        random_chars = ''.join(random.choices(string.ascii_uppercase + string.digits, k=2))
        password = f"{email_part}{phone_part}{random_chars}"

    # Add password to request data
    data = request.data.copy()
    data['password'] = password

    serializer = UserSerializer(data=data, context={'request': request})
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            "message": "Signup successful",
            "role": user.role,
            "id": user.id,
            "username": user.username,
            "profile_photo": user.profile_photo.url if user.profile_photo else None
        }, status=201)

    return Response(serializer.errors, status=400)


@api_view(['POST'])
def login_user(request):
    identifier = request.data.get('identifier')
    password = request.data.get('password')
    role = request.data.get('role')

    if not identifier or not password or not role:
        return Response({"error": "Missing fields"}, status=400)

    user = (
        User.objects.filter(username=identifier).first()
        or User.objects.filter(email=identifier).first()
    )

    if not user or not user.check_password(password):
        return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

    if user.role != role:
        return Response({"error": "Role mismatch"}, status=status.HTTP_403_FORBIDDEN)

    return Response({
        "message": "Login successful",
        "role": user.role,
        "id": user.id,
        "username": user.username,
        "profile_photo": user.profile_photo.url if user.profile_photo else None
    }, status=200)


@api_view(['POST'])
def upload_lostfound_item(request):
    user_id = request.data.get("user")

    if not user_id:
        return Response({"error": "User ID required"}, status=400)

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    serializer = LostFoundItemSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=user)
        return Response({"message": "Item uploaded"}, status=201)

    return Response(serializer.errors, status=400)


@api_view(['GET'])
def get_lostfound_items(request):
    items = LostFoundItem.objects.all().order_by("-created_at")
    serializer = LostFoundItemSerializer(items, many=True)
    return Response(serializer.data, status=200)


@api_view(['POST'])
def react_item(request, item_id):
    try:
        item = LostFoundItem.objects.get(id=item_id)
        item.reactions += 1
        item.save()
        return Response({"reactions": item.reactions}, status=200)
    except LostFoundItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


@api_view(['POST'])
def mark_item_resolved(request, item_id):
    try:
        item = LostFoundItem.objects.get(id=item_id)
        item.is_resolved = True
        item.save()
        return Response({"message": "Item marked as resolved", "is_resolved": True}, status=200)
    except LostFoundItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


@api_view(['DELETE'])
def delete_lostfound_item(request, item_id):
    try:
        item = LostFoundItem.objects.get(id=item_id)
        item.delete()
        return Response({"message": "Item deleted successfully"}, status=204)
    except LostFoundItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


@api_view(['POST'])
def send_message(request):
    item_id = request.data.get("item")
    sender_id = request.data.get("sender")
    recipient_id = request.data.get("recipient")
    message_text = request.data.get("message")

    if not item_id or not sender_id or not message_text:
        return Response({"error": "Missing fields"}, status=400)

    try:
        item = LostFoundItem.objects.get(id=item_id)
        sender = User.objects.get(id=sender_id)
        # If recipient is not provided, default to item uploader
        if not recipient_id:
            recipient = item.user
        else:
            recipient = User.objects.get(id=recipient_id)
    except (LostFoundItem.DoesNotExist, User.DoesNotExist):
        return Response({"error": "Item or User not found"}, status=404)

    msg = ChatMessage.objects.create(item=item, sender=sender, recipient=recipient, message=message_text)
    
    # Create notification for recipient - Fixed type comparison
    try:
        # Ensure both are integers for comparison
        sender_id_int = int(sender_id)
        item_user_id = item.user.id
        
        Notification.objects.create(
            user=recipient,
            type='CHAT' if sender_id_int == item_user_id else 'INQUIRY',
            message=f"New message from {sender.username} regarding {item.description}",
            related_id=item.id
        )
    except Exception as e:
        # Log the error but don't fail the message send
        print(f"Error creating notification: {e}")

    serializer = ChatMessageSerializer(msg)
    return Response(serializer.data, status=201)


@api_view(['GET'])
def get_messages(request, item_id):
    other_user_id = request.query_params.get("other_user_id")
    current_user_id = request.query_params.get("current_user_id")

    if not current_user_id or not other_user_id:
        # Fallback for existing public messages (if any) or missing params
        messages = ChatMessage.objects.filter(item_id=item_id).order_by("created_at")
    else:
        messages = ChatMessage.objects.filter(
            models.Q(item_id=item_id) &
            (
                (models.Q(sender_id=current_user_id, recipient_id=other_user_id)) |
                (models.Q(sender_id=other_user_id, recipient_id=current_user_id))
            )
        ).order_by("created_at")

    serializer = ChatMessageSerializer(messages, many=True)
    return Response(serializer.data, status=200)


@api_view(['GET'])
def get_item_threads(request, item_id):
    uploader_id = request.query_params.get("uploader_id")
    if not uploader_id:
        return Response({"error": "Uploader ID required"}, status=400)
    
    # Get all unique users who sent messages to this uploader for this item
    senders = ChatMessage.objects.filter(item_id=item_id, recipient_id=uploader_id).values('sender').distinct()
    user_ids = [s['sender'] for s in senders]
    users = User.objects.filter(id__in=user_ids)
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data, status=200)


@api_view(['GET'])
def search_blood_group(request):
    blood_group = request.query_params.get('blood_group')
    if not blood_group:
        return Response({"error": "Blood group is required"}, status=400)
    
    donors = BloodDonor.objects.filter(blood_group__icontains=blood_group)
    serializer = BloodDonorSerializer(donors, many=True)
    return Response(serializer.data, status=200)


@api_view(['POST'])
def send_direct_message(request):
    sender_id = request.data.get("sender")
    recipient_id = request.data.get("recipient")
    message_text = request.data.get("message")

    if not sender_id or not recipient_id or not message_text:
        return Response({"error": "Missing fields"}, status=400)

    try:
        sender = User.objects.get(id=sender_id)
        recipient = User.objects.get(id=recipient_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    msg = DirectMessage.objects.create(sender=sender, recipient=recipient, message=message_text)
    
    # Create notification for recipient
    Notification.objects.create(
        user=recipient,
        type='CHAT',
        message=f"New message from {sender.username}",
        related_id=sender.id
    )

    serializer = DirectMessageSerializer(msg)
    return Response(serializer.data, status=201)


@api_view(['GET'])
def get_notifications(request, user_id):
    try:
        notifications = Notification.objects.filter(user_id=user_id).order_by("-created_at")[:20]
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)
    except Exception as e:
        return Response({"error": f"Failed to fetch notifications: {str(e)}"}, status=500)


@api_view(['POST'])
def mark_notification_read(request, notification_id):
    try:
        notification = Notification.objects.get(id=notification_id)
        notification.is_read = True
        notification.save()
        return Response({"message": "Marked as read"})
    except Notification.DoesNotExist:
        return Response({"error": "Notification not found"}, status=404)


@api_view(['POST'])
def mark_all_notifications_read(request, user_id):
    Notification.objects.filter(user_id=user_id, is_read=False).update(is_read=True)
    return Response({"message": "All notifications marked as read"})


@api_view(['GET'])
def get_direct_messages(request, user1_id, user2_id):
    messages = DirectMessage.objects.filter(
        models.Q(sender_id=user1_id, recipient_id=user2_id) |
        models.Q(sender_id=user2_id, recipient_id=user1_id)
    ).order_by("created_at")
    
    serializer = DirectMessageSerializer(messages, many=True)
    return Response(serializer.data, status=200)


# --- ADMIN VIEWS ---

@api_view(['GET'])
def get_all_users(request):
    users = User.objects.all().order_by('-created_at')
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['DELETE'])
def delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        user.delete()
        return Response({"message": "User deleted successfully"}, status=204)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


@api_view(['GET'])
def get_all_bookings(request):
    bookings = AuditoriumBooking.objects.all().order_by('-booking_date')
    serializer = AuditoriumBookingSerializer(bookings, many=True)
    return Response(serializer.data)


@api_view(['PUT', 'PATCH'])
def update_profile(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    
    password = request.data.get("password")
    if password:
        user.set_password(password)
        user.save()

    serializer = ProfileUpdateSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Profile updated successfully",
            "user": UserSerializer(user).data
        })
    return Response(serializer.errors, status=400)


# --- BLOOD DONOR CHAT VIEWS ---

@api_view(['POST'])
def create_blood_chat_thread(request):
    """Create or get existing chat thread between two users"""
    user1_id = request.data.get('user1')
    user2_id = request.data.get('user2')
    
    if not user1_id or not user2_id:
        return Response({"error": "Both user IDs required"}, status=400)
    
    try:
        user1 = User.objects.get(id=user1_id)
        user2 = User.objects.get(id=user2_id)
        
        # Identify the requesting user for context (user1 is the initiator in the payload)
        current_user = user1
        
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    
    # Ensure consistent ordering (lower ID as user1)
    if user1.id > user2.id:
        user1, user2 = user2, user1
    
    # Get or create thread
    thread, created = BloodChatThread.objects.get_or_create(
        user1=user1,
        user2=user2
    )
    
    # Mock request object since we aren't using token auth
    class MockRequest:
        def __init__(self, user):
            self.user = user
    
    serializer = BloodChatThreadSerializer(thread, context={'request': MockRequest(current_user)})
    return Response(serializer.data, status=201 if created else 200)


@api_view(['POST'])
def send_blood_message(request):
    """Send a message in blood donor chat"""
    thread_id = request.data.get('thread')
    sender_id = request.data.get('sender')
    message_text = request.data.get('message')
    
    if not thread_id or not sender_id or not message_text:
        return Response({"error": "Missing required fields"}, status=400)
    
    try:
        thread = BloodChatThread.objects.get(id=thread_id)
        sender = User.objects.get(id=sender_id)
    except (BloodChatThread.DoesNotExist, User.DoesNotExist):
        return Response({"error": "Thread or User not found"}, status=404)
    
    # Create message
    message = BloodChatMessage.objects.create(
        thread=thread,
        sender=sender,
        message=message_text
    )
    
    # Update thread timestamp
    thread.save()  # This triggers auto_now on updated_at
    
    # Get recipient (the other user in the thread)
    recipient = thread.get_other_user(sender)
    
    # Create notification for recipient
    try:
        Notification.objects.create(
            user=recipient,
            type='CHAT',
            message=f"New message from {sender.username} in Blood Donor chat",
            related_id=thread.id
        )
    except Exception as e:
        print(f"Error creating notification: {e}")
    
    serializer = BloodChatMessageSerializer(message)
    return Response(serializer.data, status=201)


@api_view(['GET'])
def get_blood_threads(request, user_id):
    """Get all chat threads for a user"""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    
    # Get threads where user is either user1 or user2
    threads = BloodChatThread.objects.filter(
        models.Q(user1=user) | models.Q(user2=user)
    )
    
    # Create a mock request object with the user for serializer context
    class MockRequest:
        def __init__(self, user):
            self.user = user
    
    mock_request = MockRequest(user)
    serializer = BloodChatThreadSerializer(threads, many=True, context={'request': mock_request})
    return Response(serializer.data, status=200)


@api_view(['GET'])
def get_blood_messages(request, thread_id):
    """Get all messages in a thread"""
    try:
        thread = BloodChatThread.objects.get(id=thread_id)
    except BloodChatThread.DoesNotExist:
        return Response({"error": "Thread not found"}, status=404)
    
    messages = thread.messages.all()
    serializer = BloodChatMessageSerializer(messages, many=True)
    return Response(serializer.data, status=200)


@api_view(['POST'])
def mark_blood_messages_read(request, thread_id):
    """Mark all messages in a thread as read for the current user"""
    user_id = request.data.get('user_id')
    
    if not user_id:
        return Response({"error": "User ID required"}, status=400)
    
    try:
        thread = BloodChatThread.objects.get(id=thread_id)
        user = User.objects.get(id=user_id)
    except (BloodChatThread.DoesNotExist, User.DoesNotExist):
        return Response({"error": "Thread or User not found"}, status=404)
    
    # Mark all messages not sent by this user as read
    thread.messages.filter(is_read=False).exclude(sender=user).update(is_read=True)
    
    return Response({"message": "Messages marked as read"}, status=200)


@api_view(['GET'])
def search_blood_donors(request):
    """Search for blood donors by name or blood group"""
    query = request.query_params.get('query', '')
    current_user_id = request.query_params.get('current_user_id')
    
    if not query:
        # Return all donors if no query
        donors = BloodDonor.objects.all()
    else:
        # Search by username or blood group
        donors = BloodDonor.objects.filter(
            models.Q(user__username__icontains=query) |
            models.Q(blood_group__icontains=query)
        )
    
    # Exclude current user if provided
    if current_user_id:
        donors = donors.exclude(user_id=current_user_id)
    
    serializer = BloodDonorSerializer(donors, many=True)
    return Response(serializer.data, status=200)


@api_view(['GET'])
def get_all_conversations(request, user_id):
    """Aggregate all conversations (Blood, Lost & Found, Direct) for a user"""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    conversations = []

    # 1. Blood Donor Chats
    blood_threads = BloodChatThread.objects.filter(
        models.Q(user1=user) | models.Q(user2=user)
    )
    for thread in blood_threads:
        other_user = thread.get_other_user(user)
        last_msg = thread.messages.last()
        unread_count = thread.messages.filter(is_read=False).exclude(sender=user).count()
        
        conversations.append({
            "id": f"blood_{thread.id}",
            "type": "BLOOD",
            "thread_id": thread.id,
            "other_user": {
                "id": other_user.id,
                "username": other_user.username,
                "profile_photo": other_user.profile_photo.url if other_user.profile_photo else None,
                "blood_group": getattr(other_user, 'blood_profile', None).blood_group if hasattr(other_user, 'blood_profile') else "N/A"
            },
            "last_message": {
                "text": last_msg.message if last_msg else "",
                "timestamp": last_msg.timestamp if last_msg else thread.updated_at,
                "sender_id": last_msg.sender.id if last_msg else None
            },
            "unread_count": unread_count,
            "context": {} 
        })

    # 2. Lost & Found Chats
    # Find all messages where user is sender or recipient
    lf_messages = ChatMessage.objects.filter(
        models.Q(sender=user) | models.Q(recipient=user)
    ).select_related('item', 'sender', 'recipient')

    # Group by (item_id, other_user_id)
    lf_groups = {}
    for msg in lf_messages:
        is_sender = msg.sender == user
        other = msg.recipient if is_sender else msg.sender
        if not other: continue # Skip if no recipient (public msg?)

        group_key = f"{msg.item.id}_{other.id}"
        
        if group_key not in lf_groups:
            lf_groups[group_key] = {
                "item": msg.item,
                "other_user": other,
                "messages": [],
                "unread_count": 0
            }
        
        lf_groups[group_key]["messages"].append(msg)
        if not is_sender: # Count simple unread (logic could be improved if read status existed on ChatMessage)
             # ChatMessage model doesn't have is_read field yet, assuming read for now or implementing logic later
             pass

    for key, data in lf_groups.items():
        # Sort messages to get last one
        sorted_msgs = sorted(data["messages"], key=lambda x: x.created_at)
        last_msg = sorted_msgs[-1]
        
        conversations.append({
            "id": f"lf_{key}",
            "type": "LOSTFOUND",
            "item_id": data["item"].id,
            "other_user_id": data["other_user"].id, # Helper for frontend
            "other_user": {
                "id": data["other_user"].id,
                "username": data["other_user"].username,
                "profile_photo": data["other_user"].profile_photo.url if data["other_user"].profile_photo else None
            },
            "last_message": {
                "text": last_msg.message,
                "timestamp": last_msg.created_at,
                "sender_id": last_msg.sender.id
            },
            "unread_count": 0, # Placeholder until is_read is added to ChatMessage
            "context": {
                "item_name": data["item"].description[:30],
                "item_type": data["item"].item_type
            }
        })

    # 3. Direct Messages
    # Group manually similarly to LF
    dm_messages = DirectMessage.objects.filter(
        models.Q(sender=user) | models.Q(recipient=user)
    ).select_related('sender', 'recipient')

    dm_groups = {}
    for msg in dm_messages:
        is_sender = msg.sender == user
        other = msg.recipient if is_sender else msg.sender
        
        if other.id not in dm_groups:
            dm_groups[other.id] = {
                "other_user": other,
                "messages": []
            }
        dm_groups[other.id]["messages"].append(msg)

    for other_id, data in dm_groups.items():
        sorted_msgs = sorted(data["messages"], key=lambda x: x.created_at)
        last_msg = sorted_msgs[-1]

        conversations.append({
            "id": f"dm_{other_id}",
            "type": "DIRECT",
            "other_user_id": other_id,
            "other_user": {
                "id": data["other_user"].id,
                "username": data["other_user"].username,
                "profile_photo": data["other_user"].profile_photo.url if data["other_user"].profile_photo else None
            },
            "last_message": {
                "text": last_msg.message,
                "timestamp": last_msg.created_at,
                "sender_id": last_msg.sender.id
            },
            "unread_count": 0, # Placeholder
            "context": {}
        })

    # Sort all conversations by last message timestamp (descending)
    conversations.sort(key=lambda x: x["last_message"]["timestamp"], reverse=True)

    return Response(conversations, status=200)


# --- PASSWORD RESET VIEWS ---

@api_view(['POST'])
def send_password_reset_otp(request):
    """Generate and send OTP to user's email"""
    import random
    from django.core.mail import send_mail
    
    email = request.data.get('email')
    if not email:
        return Response({"error": "Email is required"}, status=400)
    
    # Check if user exists
    if not User.objects.filter(email=email).exists():
        return Response({"error": "No account found with this email"}, status=404)
    
    # Generate 6-digit OTP
    otp = ''.join([str(random.randint(0, 9)) for _ in range(6)])
    
    # Save OTP to database
    PasswordResetOTP.objects.create(email=email, otp=otp)
    
    # Send email
    try:
        send_mail(
            subject='UniLink - Password Reset OTP',
            message=f'Your OTP for password reset is: {otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.',
            from_email=None,  # Uses DEFAULT_FROM_EMAIL
            recipient_list=[email],
            fail_silently=False,
        )
        return Response({"message": "OTP sent to your email"}, status=200)
    except Exception as e:
        return Response({"error": f"Failed to send email: {str(e)}"}, status=500)


@api_view(['POST'])
def verify_otp(request):
    """Verify OTP"""
    email = request.data.get('email')
    otp = request.data.get('otp')
    
    if not email or not otp:
        return Response({"error": "Email and OTP are required"}, status=400)
    
    try:
        otp_record = PasswordResetOTP.objects.filter(
            email=email, 
            otp=otp, 
            is_used=False
        ).latest('created_at')
        
        if otp_record.is_expired():
            return Response({"error": "OTP has expired"}, status=400)
        
        return Response({"message": "OTP verified successfully"}, status=200)
    except PasswordResetOTP.DoesNotExist:
        return Response({"error": "Invalid OTP"}, status=400)


@api_view(['POST'])
def reset_password(request):
    """Reset password after OTP verification"""
    email = request.data.get('email')
    otp = request.data.get('otp')
    new_password = request.data.get('new_password')
    
    if not email or not otp or not new_password:
        return Response({"error": "All fields are required"}, status=400)
    
    try:
        # Verify OTP again
        otp_record = PasswordResetOTP.objects.filter(
            email=email, 
            otp=otp, 
            is_used=False
        ).latest('created_at')
        
        if otp_record.is_expired():
            return Response({"error": "OTP has expired"}, status=400)
        
        # Update password
        user = User.objects.get(email=email)
        user.set_password(new_password)
        user.save()
        
        # Mark OTP as used
        otp_record.is_used = True
        otp_record.save()
        
        return Response({"message": "Password reset successfully"}, status=200)
    except PasswordResetOTP.DoesNotExist:
        return Response({"error": "Invalid OTP"}, status=400)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

@api_view(['GET'])
def get_admin_info(request):
    """Return info of a primary admin for support chats"""
    admin = User.objects.filter(role='admin').first()
    if not admin:
        return Response({"error": "No admin found"}, status=404)
    
    return Response({
        "id": admin.id,
        "username": admin.username,
        "profile_photo": admin.profile_photo.url if admin.profile_photo else None
    }, status=200)

@api_view(['POST'])
def submit_support_request(request):
    """Handle support request submission with optional file upload"""
    serializer = SupportRequestSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Support request submitted successfully"}, status=201)
    return Response(serializer.errors, status=400)

@api_view(['GET'])
def get_support_requests(request):
    """Fetch all support requests for admin"""
    requests = SupportRequest.objects.all().order_by("-created_at")
    serializer = SupportRequestSerializer(requests, many=True)
    return Response(serializer.data, status=200)

@api_view(['POST', 'DELETE'])
def clear_notifications(request, user_id):
    """Delete all notifications for a user"""
    try:
        Notification.objects.filter(user_id=user_id).delete()
        return Response({"message": "All notifications cleared"}, status=200)
    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(['POST'])
def mark_support_resolved(request, request_id):
    """Mark a support request as resolved and notify the user"""
    try:
        support_req = SupportRequest.objects.get(id=request_id)
        support_req.is_resolved = True
        support_req.save()
        
        # Notify the user
        Notification.objects.create(
            user=support_req.user,
            type='SUPPORT',
            message=f"Your support request '{support_req.description[:20]}...' has been resolved.",
            related_id=support_req.id
        )
        
        return Response({"message": "Support request marked as resolved and user notified"}, status=200)
    except SupportRequest.DoesNotExist:
        return Response({"error": "Request not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(['DELETE'])
def delete_chat_message(request, msg_id):
    """Delete a Lost & Found chat message"""
    user_id = request.data.get("user_id")
    try:
        msg = ChatMessage.objects.get(id=msg_id)
        if str(msg.sender.id) != str(user_id):
            return Response({"error": "Unauthorized"}, status=403)
        msg.delete()
        return Response({"message": "Message deleted"}, status=200)
    except ChatMessage.DoesNotExist:
        return Response({"error": "Message not found"}, status=404)


@api_view(['DELETE'])
def delete_blood_message(request, msg_id):
    """Delete a Blood chat message"""
    user_id = request.data.get("user_id")
    try:
        msg = BloodChatMessage.objects.get(id=msg_id)
        if str(msg.sender.id) != str(user_id):
            return Response({"error": "Unauthorized"}, status=403)
        msg.delete()
        return Response({"message": "Message deleted"}, status=200)
    except BloodChatMessage.DoesNotExist:
        return Response({"error": "Message not found"}, status=404)


@api_view(['DELETE'])
def delete_direct_message(request, msg_id):
    """Delete a Direct message"""
    user_id = request.data.get("user_id")
    try:
        msg = DirectMessage.objects.get(id=msg_id)
        if str(msg.sender.id) != str(user_id):
            return Response({"error": "Unauthorized"}, status=403)
        msg.delete()
        return Response({"message": "Message deleted"}, status=200)
    except DirectMessage.DoesNotExist:
        return Response({"error": "Message not found"}, status=404)

@api_view(['GET'])
def blood_donor_count(request):
    """Get count of total users (active donors) and breakdown by blood group"""
    count = User.objects.count()
    # Real life saved count from records

    lives_saved = LifeSavedRecord.objects.count()
    
    # Get counts per blood group
    from django.db.models import Count
    group_stats = BloodDonor.objects.values('blood_group').annotate(count=Count('blood_group')).order_by('blood_group')
    
    return Response({
        "donor_count": count,
        "lives_saved": lives_saved,
        "group_stats": list(group_stats)
    })


@api_view(['POST'])
def mark_life_saved(request):
    """Record that a donor saved someone's life"""
    donor_id = request.data.get("donor_user_id")
    saved_by_id = request.data.get("saved_by_user_id")

    if not donor_id or not saved_by_id:
        return Response({"error": "Missing IDs"}, status=400)

    if str(donor_id) == str(saved_by_id):
        return Response({"error": "You cannot save yourself"}, status=400)

    try:
        donor = User.objects.get(id=donor_id)
        saved_by = User.objects.get(id=saved_by_id)
        
        LifeSavedRecord.objects.create(donor=donor, saved_by=saved_by)
        return Response({"message": "Successfully recorded. Thank you for sharing!"}, status=201)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    except Exception as e:
        # Likely unique constraint violation
        if "unique" in str(e).lower():
            return Response({"error": "You have already recorded this donor's help"}, status=400)
        return Response({"error": str(e)}, status=500)


