/*using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Entities;

namespace LevelUp.Application.Graduates;

public class GraduateService : IGraduateService
{
    private readonly IRepository<Graduate> _graduates;

    public GraduateService(IRepository<Graduate> graduates)
    {
        _graduates = graduates;
    }

    // TODO: Implement IGraduateService using _graduates.
}*/
using System.Net.Mail;
using LevelUp.Application.Common.Exceptions;
using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Entities;

namespace LevelUp.Application.Graduates;

public class GraduateService : IGraduateService
{
    private readonly IRepository<Graduate> _graduates;

    public GraduateService(IRepository<Graduate> graduates)
    {
        _graduates = graduates;
    }

    public async Task<IReadOnlyList<Graduate>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var all = await _graduates.GetAllAsync(cancellationToken);
        return all.Where(g => !g.IsDeleted).ToList();
    }

    public async Task<Graduate?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var graduate = await _graduates.GetByIdAsync(id, cancellationToken);
        return graduate is { IsDeleted: false } ? graduate : null;
    }

    public async Task<Graduate> CreateAsync(GraduateRequest request, CancellationToken cancellationToken = default)
    {
        Validate(request);
await EnsureEmailIsUniqueAsync(request.EmailAddress, null, cancellationToken);
        var graduate = new Graduate
        {
            GraduateId = Guid.NewGuid(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            EmailAddress = request.EmailAddress.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            DateOfBirth = request.DateOfBirth,
            DateCreated = Now(),
            DateEdited = null,
            IsDeleted = false
        };

        return await _graduates.AddAsync(graduate, cancellationToken);
    }

    public async Task<Graduate?> UpdateAsync(Guid id, GraduateRequest request, CancellationToken cancellationToken = default)
    {
        Validate(request);
// calling the no 2 email validation method to ensure the email is unique for the graduate being updated
        
        var graduate = await GetByIdAsync(id, cancellationToken);
        if (graduate is null) return null;
await EnsureEmailIsUniqueAsync(request.EmailAddress, id, cancellationToken);
        graduate.FirstName = request.FirstName.Trim();
        graduate.LastName = request.LastName.Trim();
        graduate.EmailAddress = request.EmailAddress.Trim();
        graduate.PhoneNumber = request.PhoneNumber.Trim();
        graduate.DateOfBirth = request.DateOfBirth;
        graduate.DateEdited = Now();

        await _graduates.UpdateAsync(graduate, cancellationToken);
        return graduate;
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var graduate = await GetByIdAsync(id, cancellationToken);
        if (graduate is null) return false;

        graduate.IsDeleted = true;
        await _graduates.UpdateAsync(graduate, cancellationToken);
        return true;
    }

    private static void Validate(GraduateRequest request)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(request.FirstName))
            errors["firstName"] = ["First name is required."];

        if (string.IsNullOrWhiteSpace(request.LastName))
            errors["lastName"] = ["Last name is required."];

        if (string.IsNullOrWhiteSpace(request.PhoneNumber))
            errors["phoneNumber"] = ["Phone number is required."];

        if (!IsValidEmail(request.EmailAddress))
            errors["emailAddress"] = ["A valid email address is required."];

        if (request.DateOfBirth >= DateOnly.FromDateTime(DateTime.Today))
            errors["dateOfBirth"] = ["Date of birth must be before today."];

        if (errors.Count > 0)
            throw new RequestValidationException(errors);
    }

    private static bool IsValidEmail(string? email)
    {
        if (string.IsNullOrWhiteSpace(email)) return false;

        var trimmed = email.Trim();
        // Comparing Address to the input rejects things like "John <john@x.com>".
        return MailAddress.TryCreate(trimmed, out var parsed)
               && parsed.Address == trimmed
               && parsed.Host.Contains('.');
    }

    // UTC, with fractional seconds dropped so the JSON looks like "2024-10-17T05:50:06" as in the spec.
    private static DateTime Now()
    {
        var utc = DateTime.UtcNow;
        return new DateTime(utc.Ticks - utc.Ticks % TimeSpan.TicksPerSecond, DateTimeKind.Unspecified);
    }
//-------------------------------------------------------------------------
    // Rejects an email that already belongs to another (non-deleted) graduate. Ignores upper/lower case.
// excludeId lets an update keep the graduate's own email.
private async Task EnsureEmailIsUniqueAsync(string email, Guid? excludeId, CancellationToken cancellationToken)
{
    var all = await _graduates.GetAllAsync(cancellationToken);
    var taken = all.Any(g =>
        !g.IsDeleted
        && g.GraduateId != excludeId
        && string.Equals(g.EmailAddress, email.Trim(), StringComparison.OrdinalIgnoreCase));

    if (taken)
        throw new RequestValidationException(new Dictionary<string, string[]>
        {
            ["emailAddress"] = ["A graduate with this email address already exists."]
        });
}
}


