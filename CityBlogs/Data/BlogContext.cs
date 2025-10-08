using CityBlogs.Models;
using Microsoft.EntityFrameworkCore;

namespace CityBlogs.Data
{
    public class BlogContext : DbContext
    {
        public BlogContext(DbContextOptions<BlogContext> options) : base(options)
        {
        }

        public DbSet<Blog> Blogs { get; set; }
        public DbSet<City> Cities { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Like> Likes { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Wishlist> Wishlists { get; set; }
        public DbSet<CityImage> CityImages { get; set; }
        public DbSet<PlaceFeedback> PlaceFeedbacks { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Blog to City relationship (one-to-many)
            modelBuilder.Entity<Blog>()
                .HasOne(b => b.City)
                .WithMany(c => c.Blogs)
                .HasForeignKey(b => b.CityId);

            // Blog to User relationship (one-to-many)
            modelBuilder.Entity<Blog>()
                .HasOne(b => b.User)
                .WithMany(u => u.Blogs)
                .HasForeignKey(b => b.UserId);

            // Comment to Blog relationship (one-to-many)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.Blog)
                .WithMany(b => b.Comments)
                .HasForeignKey(c => c.BlogId);

            // Comment to User relationship (one-to-many)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.User)
                .WithMany(u => u.Comments)
                .HasForeignKey(c => c.UserId);

            // Like to Blog relationship (one-to-many)
            modelBuilder.Entity<Like>()
                .HasOne(l => l.Blog)
                .WithMany(b => b.Likes)
                .HasForeignKey(l => l.BlogId);

            // Like to User relationship (one-to-many)
            modelBuilder.Entity<Like>()
                .HasOne(l => l.User)
                .WithMany(u => u.Likes)
                .HasForeignKey(l => l.UserId);

            // Review to Blog relationship (one-to-many)
            modelBuilder.Entity<Review>()
                .HasOne(r => r.Blog)
                .WithMany(b => b.Reviews)
                .HasForeignKey(r => r.BlogId);

            // Review to User relationship (one-to-many)
            modelBuilder.Entity<Review>()
                .HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId);

            // Wishlist to Blog relationship (one-to-many)
            modelBuilder.Entity<Wishlist>()
                .HasOne(w => w.Blog)
                .WithMany()
                .HasForeignKey(w => w.BlogId);

            // Wishlist to User relationship (one-to-many)
            modelBuilder.Entity<Wishlist>()
                .HasOne(w => w.User)
                .WithMany()
                .HasForeignKey(w => w.UserId);

            // Unique constraint: A user can only wishlist a blog once
            modelBuilder.Entity<Wishlist>()
                .HasIndex(w => new { w.UserId, w.BlogId })
                .IsUnique();

            // CityImage to City relationship (one-to-many)
            modelBuilder.Entity<CityImage>()
                .HasOne(ci => ci.City)
                .WithMany(c => c.Images)
                .HasForeignKey(ci => ci.CityId);
        }
    }
}
