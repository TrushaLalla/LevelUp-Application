/*using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Common;
using LevelUp.Infrastructure.Options;
using Microsoft.Extensions.Options;

namespace LevelUp.Infrastructure.Persistence.Repositories;

/// <summary>
/// <see cref="IRepository{T}"/> that stores every <typeparamref name="T"/> in a JSON file at
/// <c>{JsonDataDirectory}/{TypeName}s.json</c> (for example <c>App_Data/Graduates.json</c>).
/// </summary>
public class JsonFileRepository<T> : IRepository<T> where T : class, IEntity
{
    private readonly string _filePath;

    public JsonFileRepository(IOptions<DatabaseOptions> options)
    {
        var directory = Path.GetFullPath(options.Value.JsonDataDirectory);
        _filePath = Path.Combine(directory, $"{typeof(T).Name}s.json");
    }

    // TODO: Implement IRepository<T> by reading from and writing to _filePath.
    // Tip: several requests can hit the file at the same time.
}
*/
using System.Text.Json;
using LevelUp.Application.Common.Interfaces;
using LevelUp.Domain.Common;
using LevelUp.Infrastructure.Options;
using Microsoft.Extensions.Options;

namespace LevelUp.Infrastructure.Persistence.Repositories;

/// <summary>
/// <see cref="IRepository{T}"/> that stores every <typeparamref name="T"/> in a JSON file at
/// <c>{JsonDataDirectory}/{TypeName}s.json</c> (for example <c>App_Data/Graduates.json</c>).
/// </summary>
public class JsonFileRepository<T> : IRepository<T> where T : class, IEntity
{
    // Static: one lock per entity type, shared by every request (the repository itself is created per request).
    private static readonly SemaphoreSlim FileLock = new(1, 1);//A SemaphoreSlim(1, 1) is a lock that lets one caller through at a time. static means every request shares the same lock, which matters because a new repository object is created per request.

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true
    };

    private readonly string _filePath;

    public JsonFileRepository(IOptions<DatabaseOptions> options)
    {
        var directory = Path.GetFullPath(options.Value.JsonDataDirectory);
        _filePath = Path.Combine(directory, $"{typeof(T).Name}s.json");
    }

    public async Task<IReadOnlyList<T>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await FileLock.WaitAsync(cancellationToken);
        try
        {
            return await ReadAllAsync(cancellationToken);
        }
        finally
        {
            FileLock.Release();
        }
    }

    public async Task<T?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        await FileLock.WaitAsync(cancellationToken);
        try
        {
            var items = await ReadAllAsync(cancellationToken);
            return items.FirstOrDefault(e => e.Id == id);//Looks through the list for the item whose Id matches. 
            //This is where IEntity.Id earns its place: the repository can find any entity without knowing it's a Graduate.
        }
        finally
        {
            FileLock.Release();
        }
    }

    public async Task<T> AddAsync(T entity, CancellationToken cancellationToken = default)
    {
        await FileLock.WaitAsync(cancellationToken);
        try
        {
            var items = await ReadAllAsync(cancellationToken);
            items.Add(entity);
            await WriteAllAsync(items, cancellationToken);
            return entity;
        }
        finally
        {
            FileLock.Release();
        }
    }

    public async Task UpdateAsync(T entity, CancellationToken cancellationToken = default)
    {
        await FileLock.WaitAsync(cancellationToken);
        try
        {
            var items = await ReadAllAsync(cancellationToken);
            var index = items.FindIndex(e => e.Id == entity.Id);
            if (index < 0)
                throw new KeyNotFoundException($"{typeof(T).Name} with id {entity.Id} was not found.");

            items[index] = entity;
            await WriteAllAsync(items, cancellationToken);
        }
        finally
        {
            FileLock.Release();
        }
    }

    private async Task<List<T>> ReadAllAsync(CancellationToken cancellationToken)
    {
        if (!File.Exists(_filePath))
            return [];

        await using var stream = File.OpenRead(_filePath);
        return await JsonSerializer.DeserializeAsync<List<T>>(stream, JsonOptions, cancellationToken) ?? [];
    }

    private async Task WriteAllAsync(List<T> items, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_filePath)!);

        // Write to a temp file first so a crash mid-write can't corrupt the real file.
        var tempPath = _filePath + ".tmp";
        await using (var stream = File.Create(tempPath))
        {
            await JsonSerializer.SerializeAsync(stream, items, JsonOptions, cancellationToken);
        }
        File.Move(tempPath, _filePath, overwrite: true);
    }//EF has SQL doing the finding and saving for it. 
    //The JSON version has to read the whole file, change the list in memory, and write it all back.
}//using the dotnet run --project src/LevelUp.Api --launch-profile http to launch and build every time