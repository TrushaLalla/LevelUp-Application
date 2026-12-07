/*using LevelUp.Domain.Common;

namespace LevelUp.Domain.Entities;

/// <summary>
/// A Level Up graduate.
/// </summary>
public class Graduate : IEntity
{//i added these properties acc to the paper  
    public Guid GraduateId { get; set; }
    public string FirstName { get; set; } 
    public string LastName { get; set; }
    public string EmailAddress { get; set; } 
    public string PhoneNumber { get; set; } 
    public DateOnly DateOfBirth { get; set; }
    public int Age { get; set; }    
    public DateTime DateCreated { get; set; }   
    public DateTime DateEdited { get; set; }
    public bool IsDeleted { get; set; }

    // TODO: Add the remaining properties listed in the Practical Assessment document.

    // Exposes GraduateId to the generic repositories without adding a second "Id" property
    // to the model (explicit interface members are ignored by EF Core and the JSON serializer).

    // i added these as well.

    Guid IEntity.Id => GraduateId;
    string IEntity.firstname=> FirstName;
    string IEntity.lastname=> LastName;
    string IEntity.emailaddress=> EmailAddress;
    string IEntity.phonenumber=> PhoneNumber;
    DateOnly IEntity.dateofbirth=> DateOfBirth;
    int IEntity.age=> Age;
    DateTime IEntity.datecreated=> DateCreated;
    DateTime IEntity.dateedited=> DateEdited;
    bool IEntity.isdeleted=> IsDeleted;
}
*/

using LevelUp.Domain.Common;

namespace LevelUp.Domain.Entities;

/// <summary>
/// A Level Up graduate.
/// </summary>
public class Graduate : IEntity
{
    public Guid GraduateId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string EmailAddress { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }

    // Calculated from dob, not storing directly.
    public int Age
    {
        get
        {
            var today = DateOnly.FromDateTime(DateTime.Today);
            var age = today.Year - DateOfBirth.Year;
            if (DateOfBirth > today.AddYears(-age)) age--;
            return age;
        }
    }

    public DateTime DateCreated { get; set; }
    public DateTime? DateEdited { get; set; }
    public bool IsDeleted { get; set; }

    // Exposes GraduateId to the generic repositories without adding a second "Id" property
    // to the model (explicit interface members are ignored by EF Core and the JSON serializer).
    Guid IEntity.Id => GraduateId;
}