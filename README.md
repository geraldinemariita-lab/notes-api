# Notes API

A REST API for creating, reading, updating and deleting notes, built with Node.js, Express and SQLite.

## Features

- Full CRUD for notes
- Data stored in a SQL database (SQLite), so notes survive restarts
- Input validation with clear error messages
- Correct HTTP status codes (200, 201, 204, 400, 404)
- Parameterized SQL queries to prevent SQL injection

## Requirements

- Node.js 22 or newer

## Run it locally

```bash
npm install
npm run dev
```

The API runs at http://localhost:3000.
## Run the tests

```bash
npm test
```

The tests use Node's built-in test runner and Supertest. They run against a temporary in-memory database, so your real notes are never touched. They cover creating, reading, updating and deleting notes, plus validation errors and missing notes (400 and 404).

## Endpoints

| Method | Path         | Description        |
| ------ | ------------ | ------------------ |
| GET    | /health      | Health check       |
| GET    | /notes       | List all notes     |
| GET    | /notes/:id   | Get one note       |
| POST   | /notes       | Create a note      |
| PUT    | /notes/:id   | Update a note      |
| DELETE | /notes/:id   | Delete a note      |

## Example

Create a note:

```bash
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"My first note","content":"Hello API"}'
```

Response:

```json
{
  "id": 1,
  "title": "My first note",
  "content": "Hello API",
  "createdAt": "2026-12-09T12:00:00.000Z"
}
```

## Author

Geradin Mongina Mariita