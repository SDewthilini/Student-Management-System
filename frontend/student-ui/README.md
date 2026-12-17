# Student Management System

A small web app for managing student records, courses, and course enrollments. You can add, edit, and remove records from the browser, with a summary chart showing the current totals.

## Tech stack

- React 19 and Vite for the frontend
- ASP.NET Core Web API targeting .NET 9
- SQL Server for data storage
- `Microsoft.Data.SqlClient` for database access


## Run the app

Open two terminals from the project folder.

In the first terminal, start the API:

```powershell
cd backend/StudentMgmtApi
dotnet run
```

The API listens at `http://localhost:5224`.

In the second terminal, start the frontend:

```powershell
cd frontend/student-ui
npm install
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`. The frontend is configured to call the API at `http://localhost:5224/api`.

## Useful frontend commands

Run these from `frontend/student-ui`:

```powershell
npm run build
npm run lint
```
