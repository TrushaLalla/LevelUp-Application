namespace LevelUp.Application.Graduates;

/// <summary>
/// The fields a client may supply when creating or updating a graduate.
/// </summary>
public class GraduateRequest
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string EmailAddress { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
} 