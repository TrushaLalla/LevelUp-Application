/*using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace LevelUp.Infrastructure.Persistence.Repositories;

/// <summary>
/// <see cref="IRepository{T}"/> backed by EF Core. Used for both the In-Memory and SQL Server providers.
/// </summary>
public class EfRepository<T>(LevelUpDbContext context) : IRepository<T> where T : class, IEntity
{
    private readonly LevelUpDbContext _context = context;
    private readonly DbSet<T> _set = context.Set<T>();

    // TODO: Implement IRepository<T> using _context and _set.
}
*/
using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace LevelUp.Infrastructure.Persistence.Repositories;

/// <summary>
/// <see cref="IRepository{T}"/> backed by EF Core. Used for both the In-Memory and SQL Server providers.
/// </summary>
public class EfRepository<T>(LevelUpDbContext context) : IRepository<T> where T : class, IEntity //means it only works for classes implementing your IEntity.
{
    private readonly LevelUpDbContext _context = context;
    private readonly DbSet<T> _set = context.Set<T>(); //A DbSet<T> is EF's view of one table, here the Graduates table.

    public async Task<IReadOnlyList<T>> GetAllAsync(CancellationToken cancellationToken = default)
        => await _set.AsNoTracking().ToListAsync(cancellationToken);//returns a list of all graduates in the database. AsNoTracking() means EF won't track changes to these entities, which is more efficient for read-only operations.

    public async Task<T?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => await _set.FindAsync([id], cancellationToken); //gradute id. primary key

    public async Task<T> AddAsync(T entity, CancellationToken cancellationToken = default)
    {
        await _set.AddAsync(entity, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);//writes the changes to the database. If you don't call SaveChangesAsync, the new entity won't be persisted.
        return entity;
    }

    public async Task UpdateAsync(T entity, CancellationToken cancellationToken = default)
    {
        _set.Update(entity);
        await _context.SaveChangesAsync(cancellationToken);
    }
}