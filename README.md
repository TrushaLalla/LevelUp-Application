# LevelUp-Application
Level Up Graduate Practical Assessment
Database provider: JsonFile

I chose the JSON file provider because it satisfies the requirement that the API runs from a fresh clone: it needs no database server, no installed tooling and no migration, since the data folder is created automatically at startup. Unlike the InMemory provider, data survives restarts, so the full create, update and soft-delete flow can be checked across sessions.

SQL Server is the most likely provider to fail on a reviewer's machine, because it needs LocalDB or a server installed and an EF Core migration applied before the first run.

Trade-offs: the JSON provider reads and rewrites the whole file on every change, so it doesn't scale and only suits a single server instance. Concurrent requests are serialised with a lock, and writes go to a temporary file first so a crash can't corrupt the data. For production I would switch to SQL Server, which is already supported through the Database:Provider setting, with no changes to the service or controller.

# Level Up: The Graduate Experience
 
A small full-stack app for managing Level Up graduates: create, view, update, soft-delete and list them.
 
- **`levelup-api`**: RESTful Web API in C# / ASP.NET (.NET 10), built with Clean Architecture.
- **`levelup-app`**: React 19 + Vite app (Tailwind CSS) that recreates the supplied designs and gets all of its data from the API.
- **`levelup-designs`**: the desktop and mobile designs and the brand guide.
 
## Contents
 
1. [Running both apps from scratch](#running-both-apps-from-scratch)
2. [What the app does](#what-the-app-does)
3. [Database provider: JsonFile](#database-provider-jsonfile)
4. [The API](#the-api)
5. [Architecture decisions](#architecture-decisions)
6. [Troubleshooting](#troubleshooting)
7. [Testing](#testing)
8. [Future improvements](#future-improvements)
 
---
 
## Running both apps from scratch
 
### Prerequisites
 
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (current LTS)
- Git
 
No database server is needed: the default storage is a JSON file.
 
### 1. Clone
 
```powershell
git clone https://github.com/TrushaLalla/LevelUp-Application.git
cd LevelUp-Application
```
 
### 2. Start the API (terminal 1)
 
```powershell
cd levelup-api
dotnet run --project src/LevelUp.Api --launch-profile http
```
 
Wait for `Now listening on: http://localhost:5045`, then open Swagger at <http://localhost:5045/swagger>.
 
### 3. Start the React app (terminal 2)
 
Leave the API running and open a second terminal:
 
```powershell
cd levelup-app
npm install
npm run dev
```
 
Open <http://localhost:5173>.
 
**Both apps must be running at the same time.** The React dev server forwards every request to `/api/...` to the API on port 5045, so the app needs no CORS setup and calls `fetch("/api/graduates")` directly. To point the proxy somewhere else, copy `levelup-app/.env.example` to `.env` and set `VITE_API_PROXY_TARGET`.
 
### 4. Check that it works
 
1. Open <http://localhost:5173> and click **View graduates**.
2. Go to **Create Graduate**, add someone and submit. You land on the list with the new graduate in it.
3. Use **View more**, **Update** and **Delete** on that row.
4. Stop the API (Ctrl+C), start it again and reload the list: the data is still there, because it is stored in a file.
5. Open `App_Data/Graduates.json`: a deleted graduate is still in the file with `"isDeleted": true` (soft delete).
 
---
 
## What the app does
 
| Page | Route | API call |
|---|---|---|
| Home (landing) | `/` | none |
| Graduate List | `/graduates` | `GET /api/graduates` |
| Create Graduate | `/graduates/create` | `POST /api/graduates` |
| View Graduate | `/graduates/{id}` | `GET /api/graduates/{id}` |
| Update Graduate | `/graduates/{id}/edit` | `GET` then `PUT /api/graduates/{id}` |
| Delete (popup on the list) | `/graduates` | `DELETE /api/graduates/{id}` |
| Not found | any other address | none |
 
Details worth knowing:
 
- **Delete confirmation:** a popup shows the graduate's full name before anything is deleted. **Cancel** is focused first, so pressing Enter by accident does not delete anyone. Escape and clicking the dark area also cancel.
- **Sorting:** the rocket icons in the list header sort by name or by contact details, and turn to show the direction.
- **Every page handles its states:** loading, empty list, API error (with a **Try again** button) and "graduate not found".
- **Forms** check the same rules as the API before sending, move focus to the first invalid field, and show the API's own messages under the right field if it still rejects the data. The submit button is disabled while saving.
- **Date of birth** picker only offers past dates.
- **View page** shows dates as `MM.DD.YYYY`, and "Not edited yet" for a graduate who has never been edited.
- **Responsive:** on mobile the table collapses (contact details are hidden and the action buttons stack), and the forms switch to one column, matching the mobile designs.
- **Motion:** content fades in on load, rows appear one after another, and buttons react to hover. Animations are switched off for people who set "reduce motion" in their system.
- **Unknown addresses** show a designed "Page not found" screen, and the browser tab is titled "Level Up Graduates".
 
---
 
## Database provider: JsonFile
 
The provider is chosen with `Database:Provider` in `levelup-api/src/LevelUp.Api/appsettings.json`. This submission uses **`JsonFile`**.
 
**Why:** it satisfies the requirement that the API runs from a fresh clone. It needs no database server, no installed tooling and no migration, because the data folder is created automatically at startup. Unlike the InMemory provider, the data survives restarts, so the whole create, update and soft-delete flow can be checked across sessions.
 
SQL Server is the most likely provider to fail on a reviewer's machine, because it needs LocalDB or a server installed and an EF Core migration applied before the first run.
 
**Trade-offs:** the JSON provider reads and rewrites the whole file on every change, so it does not scale and only suits a single server instance. Concurrent requests are serialised with a lock, and writes go to a temporary file that is then moved into place, so a crash mid-write cannot corrupt the data. For real use I would switch to SQL Server, which is already supported through the same setting with no changes to the service or controller.
 
### Switching provider
 
| Provider | Storage | Notes |
|---|---|---|
| `JsonFile` (submitted) | `App_Data/Graduates.json` | Folder created automatically, ignored by Git. |
| `InMemory` | EF Core In-Memory database | Data resets every time the API stops. |
| `SqlServer` | SQL Server via EF Core | Uses `ConnectionStrings:LevelUpDb` (LocalDB by default). Needs a migration first. |
 
Change the value in `appsettings.json`, or override it for one run:
 
```powershell
$env:Database__Provider = "InMemory"; dotnet run --project src/LevelUp.Api --launch-profile http
```
 
I tested `JsonFile` and `InMemory` end to end. `SqlServer` goes through the same repository and EF configuration, but I have not run it against a database, and no migration is committed. The commands to create one are in [`levelup-api/README.md`](levelup-api/README.md).
 
---
 
## The API
 
Swagger is available at <http://localhost:5045/swagger> in development.
 
| Method | Route | Success | Other responses |
|---|---|---|---|
| `GET` | `/api/graduates` | `200` list | none |
| `GET` | `/api/graduates/{id}` | `200` graduate | `404` not found |
| `POST` | `/api/graduates` | `201` graduate, with a `Location` header | `400` validation errors |
| `PUT` | `/api/graduates/{id}` | `200` updated graduate | `400` validation errors, `404` not found |
| `DELETE` | `/api/graduates/{id}` | `204` no content | `404` not found |
 
### Graduate JSON
 
```json
{
  "graduateId": "de87cc26-4e31-4b1c-8255-a2c212ccce78",
  "firstName": "John",
  "lastName": "Doe",
  "emailAddress": "johndoe@gmail.com",
  "phoneNumber": "+27 74 657 8909",
  "dateOfBirth": "1997-10-03",
  "age": 29,
  "dateCreated": "2026-12-08T10:11:31",
  "dateEdited": null,
  "isDeleted": false
}
```
 
### Rules the API enforces
 
| Rule | Behaviour |
|---|---|
| `firstName`, `lastName`, `phoneNumber` | Required (blank or whitespace is rejected). |
| `emailAddress` | Must be a valid email address. |
| `dateOfBirth` | Must be before today (today and future dates are rejected). |
| Duplicate email | Rejected if another non-deleted graduate already has it (case-insensitive). Names and ages may repeat, because different people can share them. |
| `graduateId` | A new `Guid` generated by the API. Clients cannot set it. |
| `age` | Calculated from `dateOfBirth`. Never stored and never sent by the client. |
| `dateCreated` | Set by the API (UTC, no fractional seconds, as in the example JSON). |
| `dateEdited` | `null` until the graduate is first updated. |
| Delete | A soft delete: `isDeleted` becomes `true`. Deleted graduates disappear from every read and are treated as not found, and their email can be reused. |
 
Every problem is reported at once, in the standard problem-details shape, keyed by field name:
 
```json
{
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "firstName": ["First name is required."],
    "emailAddress": ["A valid email address is required."],
    "dateOfBirth": ["Date of birth must be before today."]
  }
}
```
 
---
 
## Architecture decisions
 
### Backend
 
- **Clean Architecture, as supplied:** `Api → Application → Domain`, with `Infrastructure` plugged in behind interfaces. Only Infrastructure knows which storage is in use.
- **Thin controller:** `GraduatesController` only turns the service's results into HTTP responses (201, 204, 404, 400). All rules live in `GraduateService`.
- **Request model:** create and update take a `GraduateRequest` holding only the five fields a user may supply, so a client cannot send its own `graduateId`, `age`, `dateCreated` or `isDeleted`.
- **Validation:** the service collects every error and throws one `RequestValidationException`, which the controller returns as a `400` with a field-by-field list.
- **Generic repository, four methods:** `GetAllAsync`, `GetByIdAsync`, `AddAsync` and `UpdateAsync`. There is no delete method, because a soft delete is an update that sets `IsDeleted`. Filtering out deleted graduates is a business rule, so it lives in the service and not in storage.
- **`Age` is calculated, not stored:** it is a getter on the entity, and the EF configuration explicitly ignores it so it never becomes a column.
- **EF configuration:** required fields and maximum lengths are set in `GraduateConfiguration`, so SQL Server creates sensible `NOT NULL` columns.
- **JSON repository:** one lock shared by all requests, plus write-to-a-temp-file-then-move.
- **`UseAppHost` is set to `false`** in `LevelUp.Api.csproj`, so `dotnet run` starts the API through its `.dll` instead of the generated `.exe`. A company security policy blocked the exe with "Access is denied". It changes nothing about how the app behaves and can be removed on a machine without that restriction.
 
### Frontend
 
- **One place for API access:** pages never call `fetch` directly. They use `graduateService`, which wraps the supplied `apiClient`. Failures arrive as an `ApiError` carrying the status and the response body, so pages can tell a 404 from a 400 from a network failure.
- **One reusable form:** `GraduateForm` is used by both Create and Update, so both behave identically.
- **Shared pieces:** `PageHeading` (year line, title and retro stripes), the `DeleteGraduateDialog`, a `fade-up` animation and date helpers in `utils/date.js`.
- **Native `<dialog>` for the delete popup:** it gives the dimmed backdrop, focus handling and the Escape key for free.
- **Accessibility basics:** labelled inputs, `aria-invalid` with linked error messages, `role="alert"` on errors, keyboard focus moved to the first invalid field, visible gold focus outlines, and `alt=""` on decorative images.
- **Styling:** Tailwind with the brand tokens from `theme.css`, plus the supplied plain-CSS helpers for the stripes and starfield.
 
---
 
## Troubleshooting
 
| Problem | Fix |
|---|---|
| The app shows "Could not load the graduates" | The API is not running (or has stopped). Start it, then click **Try again**. |
| `dotnet build` fails with "file is locked by LevelUp.Api.exe" | Stop the running API (Ctrl+C) before building again. `dotnet run` rebuilds by itself. |
| "Access is denied" when starting the API | A security policy is blocking the generated exe. `UseAppHost=false` is already set, so run it exactly as shown above. |
| Data disappeared after a restart | You are on the `InMemory` provider. Switch back to `JsonFile`. |
| VS Code says "problems loading project" but `dotnet run` works | An editor-only issue. Make sure `DOTNET_ROOT` points to the folder that contains your SDK, close and reopen VS Code completely, then run **.NET: Restart Language Server**. |
 
---
 
## Testing
 
I tested manually, through Swagger and through the app:
 
- every endpoint, on both the `InMemory` and `JsonFile` providers (create, list, get one, update, delete),
- every validation rule (empty names, bad email, date of birth of today and in the future, duplicate email),
- that soft-deleted graduates are hidden but kept in the file,
- that data survives an API restart on `JsonFile`,
- each page's loading, error, empty and not-found states, including stopping the API mid-use,
- the desktop and mobile layouts against the supplied designs, and keyboard navigation.
 
There are no automated tests yet (see below).
 
---
 
## Future improvements
 
If a real team used this daily, I would do these first:
 
1. **Automated tests:** unit tests for `GraduateService` (validation, soft delete, duplicate email), API integration tests with `WebApplicationFactory`, and end-to-end tests with Playwright. They would run on every push in a CI pipeline (GitHub Actions) so the app keeps working as it evolves.
2. **SQL Server for real use:** commit the EF migration, test that provider, and add a **unique index on email**. Today the duplicate-email check reads and then saves, so two requests arriving at the same instant could both pass it. A database constraint closes that gap.
3. **Same limits on every provider:** maximum lengths are currently enforced only by SQL Server through the EF configuration. The service should validate them too, so all providers behave alike.
4. **Search, filtering and paging** on the list, with the filtering done by the API once the list grows.
5. **Authentication and roles:** sign-in, and restricting create, update and delete to admins.
6. **Better delete handling:** an undo option after deleting, and a way to restore soft-deleted graduates.
7. **Central error handling:** one exception handler middleware instead of catching validation errors in each controller action, plus structured logging.
8. **Hosting:** a Dockerfile for the API, a production build of the React app served behind the same host, and configuration through environment variables.
9. **Concurrency control:** a row version or ETag so two people editing the same graduate cannot silently overwrite each other.
 
