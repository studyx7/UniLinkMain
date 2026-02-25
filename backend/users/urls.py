from django.urls import path
from .views import (
    signup,
    login_user,
    upload_lostfound_item,
    get_lostfound_items,
    react_item,
    search_blood_group,
    send_message,
    get_messages,
    check_user,
    send_direct_message,
    get_direct_messages,
    get_all_bookings,
    update_profile,
    get_item_threads,
    get_notifications,
    mark_notification_read,
    mark_all_notifications_read,
    get_all_users,
    delete_user,
    create_blood_chat_thread,
    send_blood_message,
    get_blood_threads,
    get_blood_messages,
    mark_blood_messages_read,
    search_blood_donors,
    get_all_conversations,
    send_password_reset_otp,
    verify_otp,
    reset_password,
    mark_item_resolved,
    delete_lostfound_item,
    get_admin_info,
    submit_support_request,
    get_support_requests,
    mark_support_resolved,
    clear_notifications,
    delete_chat_message,
    delete_blood_message,
    delete_direct_message,
    blood_donor_count,
    mark_life_saved
)




urlpatterns = [
    path("signup/", signup),
    path("login/", login_user),
    path("check-user/", check_user),
    path("lostfound/upload/", upload_lostfound_item),
    path("lostfound/", get_lostfound_items),
    path("lostfound/react/<int:item_id>/", react_item),
    path("blood/search/", search_blood_group),
    path("lostfound/chat/send/", send_message),
    path("lostfound/chat/<int:item_id>/", get_messages),
    path('lostfound/threads/<int:item_id>/', get_item_threads, name='get_item_threads'), # Added this line
    path("direct-message/send/", send_direct_message),
    path("direct-message/<int:user1_id>/<int:user2_id>/", get_direct_messages),
    
    # Admin & Profile
    path("admin/users/", get_all_users),
    path("admin/users/<int:user_id>/", delete_user),
    path("admin/bookings/", get_all_bookings),
    path("profile/update/<int:user_id>/", update_profile),
    
    # Notifications
    path("notifications/clear/<int:user_id>/", clear_notifications),
    path("notifications/<int:user_id>/", get_notifications),
    path("notifications/read/<int:notification_id>/", mark_notification_read),
    path("notifications/read-all/<int:user_id>/", mark_all_notifications_read),
    
    # Blood Donor Chat
    path('blood-chat/create/', create_blood_chat_thread),
    path('blood-chat/send/', send_blood_message),
    path('blood-chat/threads/<int:user_id>/', get_blood_threads),
    path('blood-chat/messages/<int:thread_id>/', get_blood_messages),
    path('blood-chat/mark-read/<int:thread_id>/', mark_blood_messages_read),
    path('blood-chat/search/', search_blood_donors),
    path('conversations/<int:user_id>/', get_all_conversations),
    
    # Password Reset
    path("password-reset/send-otp/", send_password_reset_otp),
    path("password-reset/verify-otp/", verify_otp),
    path("password-reset/reset/", reset_password),
    path("lostfound/resolve/<int:item_id>/", mark_item_resolved),
    path("lostfound/delete/<int:item_id>/", delete_lostfound_item),
    path("admin-info/", get_admin_info),
    path("support/submit/", submit_support_request),
    path("support/list/", get_support_requests),
    path("support/resolve/<int:request_id>/", mark_support_resolved),
    
    path("lostfound/chat/delete/<int:msg_id>/", delete_chat_message),
    path("blood-chat/messages/delete/<int:msg_id>/", delete_blood_message),
    path("direct-message/delete/<int:msg_id>/", delete_direct_message),
    path("blood/count/", blood_donor_count),
    path("blood/mark-saved/", mark_life_saved),
]



