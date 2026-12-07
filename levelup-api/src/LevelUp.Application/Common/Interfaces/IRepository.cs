using LevelUp.Domain.Common;

namespace LevelUp.Application.Common.Interfaces;

/// <summary>
/// Generic data access abstraction. The Application layer depends only on this interface;
/// the Infrastructure layer decides where the data actually lives
/// (EF Core In-Memory, SQL Server or a JSON file — see <c>Database:Provider</c> in appsettings).
/// </summary>
public interface IRepository<T> where T : class, IEntity
{
    // TODO: Define the data access operations your services need.

    //according to endpoint verbs in the document:
    //Task async lets the server handle other requests while it waits.
    Task<IReadOnlyList<T>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<T?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);//when nothing matches , will return a 404. T is a placeholder for type grsduate
    Task<T> AddAsync(T entity, CancellationToken cancellationToken = default);
    Task UpdateAsync(T entity, CancellationToken cancellationToken = default);//aka a soft delete having Isdeleted=true
    //CancellationToken ... = default: if the browser cancels the request, ASP.NET signals this token and the work can stop early.
}
 