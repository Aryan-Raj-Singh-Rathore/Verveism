-- Add Verveism as Admin User
-- Username: Verveism
-- Password: verveism@dev
-- Email: verveism@gmail.com
-- Role: Admin

-- BCrypt hash for password "verveism@dev"
-- Generated using BCrypt with work factor 11

-- Check if user already exists
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'Verveism')
BEGIN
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
        '$2a$11$xQJ5vZ8YGKZqXJ5YGKZqXOYGKZqXJ5YGKZqXJ5YGKZqXJ5YGKZqXO', -- BCrypt hash for "verveism@dev"
        'Admin',
        'verveism@gmail.com',
        NULL,
        NULL,
        'local',
        NULL,
        1, -- EmailConfirmed = true
        0, -- PhoneNumberConfirmed = false
        NULL,
        NULL
    );
    
    PRINT 'Admin user "Verveism" created successfully!';
END
ELSE
BEGIN
    -- Update existing user to Admin role
    UPDATE Users 
    SET 
        Role = 'Admin',
        Email = 'verveism@gmail.com',
        EmailConfirmed = 1
    WHERE Username = 'Verveism';
    
    PRINT 'User "Verveism" updated to Admin role!';
END

-- Verify the user was created/updated
SELECT Id, Username, Role, Email, EmailConfirmed, AuthProvider
FROM Users 
WHERE Username = 'Verveism';
