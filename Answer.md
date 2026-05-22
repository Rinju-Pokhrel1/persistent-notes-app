1) How to run

Install Node.js, then in the project root:

```bash
npm install
npm start
```

Open http://localhost:3000 in a browser.

2) Stack choice

I chose Node.js + Express for the backend and vanilla JavaScript for the frontend. This keeps the submission lightweight, easy to run on a fresh machine, and demonstrates a real web app with persistence. A worse choice would be a heavy framework (React, Angular) which increases setup time and distracts from persistence and API design.

3) One real edge case handled

Edge case: empty title on create/update is rejected to avoid blank records. See [server.js](/server.js#L28-L32).

Without this, users could create empty-title notes which are confusing in lists and break assumptions in the UI.

4) AI usage

- Used AI (Copilot) to suggest small UI patterns and error messages; I reviewed and adjusted the code for consistent API paths and improved error handling.

5) Honest gap

The app uses a simple file-based storage (`data/notes.json`) without concurrency controls or transactions. With another day I'd add SQLite (or better write locking) and unit tests.