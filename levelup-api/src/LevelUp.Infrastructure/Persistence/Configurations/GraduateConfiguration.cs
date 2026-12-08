/*using LevelUp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LevelUp.Infrastructure.Persistence.Configurations;

public class GraduateConfiguration : IEntityTypeConfiguration<Graduate>
{
    public void Configure(EntityTypeBuilder<Graduate> builder)
    {
        builder.ToTable("Graduates");

        builder.HasKey(g => g.GraduateId);

        // The application assigns the Guid, so the EF providers and the JSON file provider behave the same.
        builder.Property(g => g.GraduateId).ValueGeneratedNever();

        // TODO: Configure the remaining columns (required fields, max lengths, ...).
    }
}*/

using LevelUp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LevelUp.Infrastructure.Persistence.Configurations;

public class GraduateConfiguration : IEntityTypeConfiguration<Graduate>
{
    public void Configure(EntityTypeBuilder<Graduate> builder)
    {
        builder.ToTable("Graduates");

        builder.HasKey(g => g.GraduateId);

        // The application assigns the Guid, so the EF providers and the JSON file provider behave the same.
        builder.Property(g => g.GraduateId).ValueGeneratedNever();

        builder.Property(g => g.FirstName).IsRequired().HasMaxLength(100);
        builder.Property(g => g.LastName).IsRequired().HasMaxLength(100);
        builder.Property(g => g.EmailAddress).IsRequired().HasMaxLength(254);
        builder.Property(g => g.PhoneNumber).IsRequired().HasMaxLength(30);

        builder.Property(g => g.DateOfBirth).IsRequired();
        builder.Property(g => g.DateCreated).IsRequired();
        builder.Property(g => g.DateEdited);          // nullable: null until the first edit
        builder.Property(g => g.IsDeleted).IsRequired();

        // Age is calculated from DateOfBirth, so it must never become a column.
        builder.Ignore(g => g.Age);
    }
}
