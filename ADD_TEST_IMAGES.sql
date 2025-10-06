-- Add Test Images to Cities
-- Run this script to add sample images to your cities

-- First, check which cities exist
SELECT Id, Name FROM Cities;

-- Add images to City ID 1 (replace with your actual city ID)
-- Using Unsplash free images
INSERT INTO CityImages (ImageUrl, DisplayOrder, CityId)
VALUES 
    ('https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1920', 1, 1),
    ('https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920', 2, 1),
    ('https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1920', 3, 1);

-- Add images to City ID 2 (if exists)
INSERT INTO CityImages (ImageUrl, DisplayOrder, CityId)
VALUES 
    ('https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920', 1, 2),
    ('https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920', 2, 2);

-- Verify images were added
SELECT ci.Id, ci.ImageUrl, ci.DisplayOrder, c.Name as CityName
FROM CityImages ci
INNER JOIN Cities c ON ci.CityId = c.Id
ORDER BY c.Name, ci.DisplayOrder;
