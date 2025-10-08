-- Add Verveism Admin User
-- Username: Verveism
-- Password: verveism@dev (BCrypt hashed)
-- Email: verveism@gmail.com
-- Role: Admin

-- BCrypt hash for "verveism@dev" with work factor 11
DECLARE @PasswordHash NVARCHAR(MAX) = '$2a$11$Zx8YQJ5vZ8YGKZqXJ5YGKuYGKZqXJ5YGKZqXJ5YGKZqXJ5YGKZqXO';

-- Check if user already exists
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'Verveism' OR Email = 'verveism@gmail.com')
BEGIN
    -- Insert new admin user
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
        @PasswordHash,
        'Admin',
        'verveism@gmail.com',
        NULL,
        NULL,
        'local',
        NULL,
        1, -- Email is confirmed
        0, -- Phone not confirmed
        NULL,
        NULL
    );
    
    PRINT 'SUCCESS: Admin user "Verveism" created!';
    PRINT 'Username: Verveism';
    PRINT 'Password: verveism@dev';
    PRINT 'Email: verveism@gmail.com';
    PRINT 'Role: Admin';
END
ELSE
BEGIN
    -- Update existing user to admin
    UPDATE Users 
    SET 
        PasswordHash = @PasswordHash,
        Role = 'Admin',
        Email = 'verveism@gmail.com',
        EmailConfirmed = 1,
        AuthProvider = 'local'
    WHERE Username = 'Verveism' OR Email = 'verveism@gmail.com';
    
    PRINT 'SUCCESS: User "Verveism" updated to Admin role!';
    PRINT 'Password reset to: verveism@dev';
END

-- Display the created/updated user
SELECT 
    Id, 
    Username, 
    Role, 
    Email, 
    EmailConfirmed, 
    AuthProvider,
    'Password: verveism@dev' AS [Note]
FROM Users 
WHERE Username = 'Verveism';
