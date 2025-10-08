using CityBlogs.DTOs;
using CityBlogs.Models;
using CityBlogs.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;


namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CitiesController : ControllerBase
    {
        private readonly BlogContext _context;

        public CitiesController(BlogContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CityDto>>> GetCities()
        {
            try
            {
                return await _context.Cities
                    .Include(c => c.Images)
                    .Select(c => new CityDto
                    {
                        Id = c.Id,
                        Name = c.Name,
                        Images = c.Images.OrderBy(i => i.DisplayOrder).Select(i => new CityImageDto
                        {
                            Id = i.Id,
                            ImageUrl = i.ImageUrl,
                            DisplayOrder = i.DisplayOrder
                        }).ToList()
                    })
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load cities. Please try again later.", error = ex.Message });
            }
        }

        [HttpGet("search/{name}")]
        public async Task<ActionResult<CityDto>> SearchCityByName(string name)
        {
            try
            {
                var city = await _context.Cities
                    .Include(c => c.Images)
                    .FirstOrDefaultAsync(c => c.Name.ToLower() == name.ToLower());

                if (city == null)
                {
                    return NotFound(new { message = "We are not in this location" });
                }

                return new CityDto
                {
                    Id = city.Id,
                    Name = city.Name,
                    Images = city.Images.OrderBy(i => i.DisplayOrder).Select(i => new CityImageDto
                    {
                        Id = i.Id,
                        ImageUrl = i.ImageUrl,
                        DisplayOrder = i.DisplayOrder
                    }).ToList()
                };
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to search for city. Please try again later.", error = ex.Message });
            }
        }

        [HttpPost]
        [Authorize(Roles = "Admin,admin")]
        public async Task<ActionResult<CityDto>> PostCity(CityDto cityDto)
        {
            var city = new City
            {
                Name = cityDto.Name
            };

            _context.Cities.Add(city);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCities), new { id = city.Id }, 
                new CityDto { Id = city.Id, Name = city.Name });
        }

        [HttpPost("{cityId}/images")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<ActionResult<CityImageDto>> AddCityImage(int cityId, [FromBody] CityImageDto imageDto)
        {
            var city = await _context.Cities.FindAsync(cityId);
            if (city == null)
            {
                return NotFound(new { message = "City not found. Please check the city ID and try again." });
            }

            var cityImage = new CityImage
            {
                ImageUrl = imageDto.ImageUrl,
                DisplayOrder = imageDto.DisplayOrder,
                CityId = cityId
            };

            _context.CityImages.Add(cityImage);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCities), new { id = cityImage.Id },
                new CityImageDto
                {
                    Id = cityImage.Id,
                    ImageUrl = cityImage.ImageUrl,
                    DisplayOrder = cityImage.DisplayOrder
                });
        }

        [HttpDelete("{cityId}/images/{imageId}")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> DeleteCityImage(int cityId, int imageId)
        {
            var cityImage = await _context.CityImages
                .FirstOrDefaultAsync(ci => ci.Id == imageId && ci.CityId == cityId);

            if (cityImage == null)
            {
                return NotFound(new { message = "City image not found. It may have already been deleted." });
            }

            _context.CityImages.Remove(cityImage);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
