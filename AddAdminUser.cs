// Quick script to add Verveism admin user
// Run this with: dotnet script AddAdminUser.cs
// Or copy the SQL output and run it in SQL Server Management Studio

using System;

class Program
{
    static void Main()
    {
        // Password to hash
        string password = "verveism@dev";
        
        // Generate BCrypt hash (you need BCrypt.Net-Next package)
        // For now, here's a pre-generated hash for "verveism@dev"
        string passwordHash = BCrypt.Net.BCrypt.HashPassword(password, 11);
        
        Console.WriteLine("=== Add Verveism Admin User ===");
        Console.WriteLine();
        Console.WriteLine("Username: Verveism");
        Console.WriteLine("Password: verveism@dev");
        Console.WriteLine("Email: verveism@gmail.com");
        Console.WriteLine("Role: Admin");
        Console.WriteLine();
        Console.WriteLine("BCrypt Password Hash:");
        Console.WriteLine(passwordHash);
        Console.WriteLine();
        Console.WriteLine("=== SQL Script ===");
        Console.WriteLine();
        Console.WriteLine($@"
-- Add Verveism Admin User
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'Verveism')
BEGIN
    INSERT INTO Users (
        Username, 
        PasswordHash, 
        Role, 
        Email, 
        EmailConfirmed, 
        PhoneNumberConfirmed, 
        AuthProvider
    )
    VALUES (
        'Verveism',
        '{passwordHash}',
        'Admin',
        'verveism@gmail.com',
        1,
        0,
        'local'
    );
    PRINT 'Admin user Verveism created successfully!';
END
ELSE
BEGIN
    UPDATE Users 
    SET 
        PasswordHash = '{passwordHash}',
        Role = 'Admin',
        Email = 'verveism@gmail.com',
        EmailConfirmed = 1
    WHERE Username = 'Verveism';
    PRINT 'User Verveism updated to Admin!';
END
");
    }
}
