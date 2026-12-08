# LevelUp-Application
Level Up Graduate Practical Assessment
Database provider: JsonFile

I chose the JSON file provider because it satisfies the requirement that the API runs from a fresh clone: it needs no database server, no installed tooling and no migration, since the data folder is created automatically at startup. Unlike the InMemory provider, data survives restarts, so the full create, update and soft-delete flow can be checked across sessions.

SQL Server is the most likely provider to fail on a reviewer's machine, because it needs LocalDB or a server installed and an EF Core migration applied before the first run.

Trade-offs: the JSON provider reads and rewrites the whole file on every change, so it doesn't scale and only suits a single server instance. Concurrent requests are serialised with a lock, and writes go to a temporary file first so a crash can't corrupt the data. For production I would switch to SQL Server, which is already supported through the Database:Provider setting, with no changes to the service or controller.
