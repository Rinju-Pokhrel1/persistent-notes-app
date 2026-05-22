# Notes App

A simple persistent notes application with CRUD functionality, search, and tag filtering.

## How to Run

### Requirements
- Node.js >= 14
- npm

### Steps

1. Install dependencies

```bash
npm install
```

2. Start the application

```bash
npm start
```

3. Open in browser

```txt
http://localhost:3000
```

## Features

- Create notes
- View notes
- Edit notes
- Delete notes
- Search notes
- Filter by tags
- Persistent storage using `data/notes.json`

## Persistence

All notes are stored in:

```txt
data/notes.json
```

Data remains available after restarting the app.