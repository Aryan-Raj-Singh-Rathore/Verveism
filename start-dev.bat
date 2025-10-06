@echo off
echo Starting CityBlogs Development Environment...
echo.

echo Starting Backend API...
start "CityBlogs API" cmd /k "cd /d CityBlogs && dotnet run"

echo Waiting for API to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend...
start "CityBlogs Frontend" cmd /k "cd /d frontend && npm start"

echo.
echo Development environment started!
echo Backend API: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
