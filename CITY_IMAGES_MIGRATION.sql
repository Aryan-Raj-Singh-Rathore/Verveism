-- Migration to add CityImages table
-- Run this in your SQL Server database

-- Create CityImages table
CREATE TABLE CityImages (
    Id INT PRIMARY KEY IDENTITY(1,1),
    ImageUrl NVARCHAR(MAX) NOT NULL,
    DisplayOrder INT NOT NULL DEFAULT 0,
    CityId INT NOT NULL,
    CONSTRAINT FK_CityImages_Cities FOREIGN KEY (CityId) REFERENCES Cities(Id) ON DELETE CASCADE
);

-- Create index for better performance
CREATE INDEX IX_CityImages_CityId ON CityImages(CityId);
CREATE INDEX IX_CityImages_DisplayOrder ON CityImages(DisplayOrder);

-- Optional: Add some sample images for existing cities
-- Replace these URLs with actual image URLs

-- Example for Mumbai (assuming CityId = 1)
-- INSERT INTO CityImages (ImageUrl, DisplayOrder, CityId) VALUES
-- ('https://example.com/mumbai1.jpg', 1, 1),
-- ('https://example.com/mumbai2.jpg', 2, 1),
-- ('https://example.com/mumbai3.jpg', 3, 1);

-- Example for Delhi (assuming CityId = 2)
-- INSERT INTO CityImages (ImageUrl, DisplayOrder, CityId) VALUES
-- ('https://example.com/delhi1.jpg', 1, 2),
-- ('https://example.com/delhi2.jpg', 2, 2);
