# Restart Django Server Script
# This script helps restart the Django development server

Write-Host "Stopping Django server..." -ForegroundColor Yellow

# Find and stop the Python process running manage.py
Get-Process | Where-Object {$_.ProcessName -like "*python*" -and $_.CommandLine -like "*manage.py*"} | Stop-Process -Force

Start-Sleep -Seconds 2

Write-Host "Starting Django server..." -ForegroundColor Green

# Start the server
cd c:\UniLink\backend
.\venv\Scripts\python.exe manage.py runserver

Write-Host "Django server restarted successfully!" -ForegroundColor Green
