# Municipality Arabic App

Arabic RTL municipality dashboard built with React and Vite.

The app is designed as a local-first internal tool for a small or medium municipality to manage:

- citizens
- households
- properties
- businesses
- reports
- backup and restore

## What Improved

This version now includes:

- stronger form validation for citizens, households, properties, and businesses
- duplicate checks for national ID, property plot number, and business license number
- safer form behavior so invalid records do not close the modal
- a dashboard data-quality section for missing and follow-up records
- a clearer settings page for backup, restore, and quality checks

## Tech Stack

- React 18
- Vite 5

## Run Locally

1. Open a terminal in this folder:

```powershell
cd C:\Users\Admin\Downloads\municipality_arabic_app\municipality_arabic_app
```

2. Install dependencies:

```powershell
npm install
```

3. Start the development server:

```powershell
npm run dev
```

4. Open the local URL shown in the terminal. In most cases it will be:

```text
http://localhost:5173
```

## Build for Production

```powershell
npm run build
```

The production files will be generated in `dist/`.

## Project Structure

```text
src/
  components/
  context/
  data/
  utils/
  App.jsx
  main.jsx
  styles.css
```

## Current Limits

This is still a frontend-only app. It does not yet include:

- user login and permissions
- backend API
- real database
- file uploads
- audit log
- PDF report generation

## Suggested Next Step

Move the shared data logic from `localStorage` to a backend API with PostgreSQL, then add authentication and roles.
