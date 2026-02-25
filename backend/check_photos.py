import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'unilink_backend.settings')
django.setup()

from users.models import User

print("User Photo Data:")
for user in User.objects.all():
    print(f"ID: {user.id} | Username: {user.username} | Photo: {user.profile_photo}")
