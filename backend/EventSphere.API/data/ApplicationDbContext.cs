
using EventSphere.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // Database tables
    public DbSet<User> Users { get; set; }

    public DbSet<Event> Events { get; set; }

    public DbSet<Booking> Bookings { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();

            entity.Property(u => u.Role)
                  .HasConversion<string>();
        });

        // Event configuration
        modelBuilder.Entity<Event>(entity =>
        {
            entity.Property(e => e.Status)
                  .HasConversion<string>();

            entity.HasOne(e => e.Organiser)
                  .WithMany()
                  .HasForeignKey(e => e.OrganiserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
