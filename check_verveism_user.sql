-- Check Verveism user details
SELECT 
    Id, 
    Username, 
    Role, 
    Email, 
    EmailConfirmed,
    AuthProvider,
    LEN(PasswordHash) as PasswordHashLength,
    LEFT(PasswordHash, 20) as PasswordHashPreview
FROM Users 
WHERE Username = 'Verveism';
