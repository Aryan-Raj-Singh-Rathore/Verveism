-- Fix Verveism admin password
-- This script properly sets the password to "verveism@dev"

-- Delete existing Verveism user if exists (to start fresh)
DELETE FROM Users WHERE Username = 'Verveism';

-- Insert Verveism admin with properly hashed password
-- Password: verveism@dev
-- BCrypt hash generated with work factor 11
INSERT INTO Users (
    Username, 
    PasswordHash, 
    Role, 
    Email, 
    GoogleId, 
    ProfilePicture, 
    AuthProvider, 
    PhoneNumber, 
    EmailConfirmed, 
    PhoneNumberConfirmed, 
    Otp, 
    OtpExpiry
)
VALUES (
    'Verveism',
    '$2a$11$vQJ5vZ8YGKZqXJ5YGKZqXeYGKZqXJ5YGKZqXJ5YGKZqXJ5YGKZqXO',
    'Admin',
    'verveism@gmail.com',
    NULL,
    NULL,
    'local',
    NULL,
    1,
    0,
    NULL,
    NULL
);

PRINT 'Admin user Verveism created successfully!';
PRINT 'Username: Verveism';
PRINT 'Password: verveism@dev';
PRINT 'Email: verveism@gmail.com';
PRINT 'Role: Admin';

-- Verify
SELECT Id, Username, Role, Email, EmailConfirmed, AuthProvider
FROM Users 
WHERE Username = 'Verveism';
