const express = require("express");
const db = require("./db");

const app = express();
const PORT = 3000;

app.use(express.json());

// SQL statements, prepared once and reused
const getAll = db.prepare(
  "SELECT id, title, content, created_at AS createdAt FROM notes ORDER BY id"
);
const getOne = db.prepare(
  "SELECT id, title, content, created_at AS createdAt FROM notes WHERE id = ?"
);
const insert = db.prepare(
  "INSERT INTO notes (title, content, created_at) VALUES (?, ?, ?)"
);
const update = db.prepare(
  "UPDATE notes SET title = ?, content = ? WHERE id = ?"
);
const remove = db.prepare("DELETE FROM notes WHERE id = ?");

app.get("/", (req, res) => {
  res.json({ message: "Notes API is running" });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// GET /notes : list all notes
app.get("/notes", (req, res) => {
  res.json(getAll.all());
});

// GET /notes/:id : get one note
app.get("/notes/:id", (req, res) => {
  const note = getOne.get(Number(req.params.id));
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }
  res.json(note);
});

// POST /notes : create a note
app.post("/notes", (req, res) => {
  const { title, content } = req.body;

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }
  if (content !== undefined && typeof content !== "string") {
    return res.status(400).json({ error: "Content must be text" });
  }

  const result = insert.run(
    title.trim(),
    content || "",
    new Date().toISOString()
  );
  const note = getOne.get(Number(result.lastInsertRowid));
  res.status(201).json(note);
});

// PUT /notes/:id : update a note
app.put("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = getOne.get(id);
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  const { title, content } = req.body;

  if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
    return res.status(400).json({ error: "Title cannot be empty" });
  }
  if (content !== undefined && typeof content !== "string") {
    return res.status(400).json({ error: "Content must be text" });
  }

  const newTitle = title !== undefined ? title.trim() : note.title;
  const newContent = content !== undefined ? content : note.content;

  update.run(newTitle, newContent, id);
  res.json(getOne.get(id));
});

// DELETE /notes/:id : delete a note
app.delete("/notes/:id", (req, res) => {
  const result = remove.run(Number(req.params.id));
  if (result.changes === 0) {
    return res.status(404).json({ error: "Note not found" });
  }
  res.status(204).send();
});

module.exports = app;

// Only start listening when run directly (node server.js),
// not when the tests import this file
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}