-- Verify Verveism has Admin role
SELECT Id, Username, Role, Email, EmailConfirmed 
FROM Users 
WHERE Username = 'Verveism';

-- If role is not 'Admin', update it:
-- UPDATE Users SET Role = 'Admin' WHERE Username = 'Verveism';
