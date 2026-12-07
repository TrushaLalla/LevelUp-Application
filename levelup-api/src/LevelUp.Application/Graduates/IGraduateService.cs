using LevelUp.Domain.Entities;

namespace LevelUp.Application.Graduates;

/// <summary>
/// Use cases for managing graduates. Controllers call this service; this service calls the repository.
/// </summary>
public interface IGraduateService
{
    Task<IReadOnlyList<Graduate>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Graduate?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Graduate> CreateAsync(GraduateRequest request, CancellationToken cancellationToken = default);
    Task<Graduate?> UpdateAsync(Guid id, GraduateRequest request, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}