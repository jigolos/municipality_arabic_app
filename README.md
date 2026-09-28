# Municipality Arabic App

Arabic, right-to-left dashboard for a small or medium municipality to manage
its citizens, households, properties and businesses. Local-first: runs in the
browser and keeps data in `localStorage`, with backup and restore.

![Dashboard with sample data](docs/screenshot.jpg)

## Features

- Registers for citizens, households, properties and businesses, linked to each other
- Form validation with duplicate checks on national ID, property plot number and business license number
- Invalid records keep the form open instead of losing input
- Dashboard with key counts, activity feed and a data-quality section for missing or follow-up records
- Reports view
- Backup to file, restore from file, and one-click sample data from the settings page
- Light and dark theme, full RTL layout

## Tech Stack

- React 18
- Vite 5
- Plain CSS, no UI library

## Getting Started

### Prerequisites

- Node.js 18 or later

### Install and run

```bash
git clone https://github.com/elias-khalil-eng/municipality-arabic-app.git
cd municipality-arabic-app
npm install
npm run dev
```

Open http://localhost:5173. The app starts empty; load the sample data from
the settings page to explore it.

### Production build

```bash
npm run build
npm run preview
```

Output goes to `dist/`.

## Project Structure

```text
src/
  components/   One view per register, plus dashboard, reports and settings
  context/      DataContext: state, validation, persistence
  data/         Sample data and select options
  utils/        Formatting helpers
  App.jsx
  main.jsx
  styles.css
```

## Limits and Next Steps

Frontend only for now: no login, backend API, real database, file uploads,
audit log or PDF reports. Next step is moving the data layer from
`localStorage` to a backend API with PostgreSQL, then adding authentication
and roles.

## License

[MIT](LICENSE)
