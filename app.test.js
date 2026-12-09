// Use a temporary in-memory database so real notes are never touched.
// This must be set before the app is loaded.
process.env.DB_FILE = ":memory:";

const { test } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const app = require("./server");

test("GET /health returns status ok", async () => {
  const res = await request(app).get("/health");
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.status, "ok");
});

test("POST /notes creates a note", async () => {
  const res = await request(app)
    .post("/notes")
    .send({ title: "Test note", content: "Hello" });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.title, "Test note");
  assert.strictEqual(typeof res.body.id, "number");
});

test("POST /notes without a title returns 400", async () => {
  const res = await request(app).post("/notes").send({ content: "no title" });
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.error, "Title is required");
});

test("GET /notes/:id returns the note", async () => {
  const created = await request(app).post("/notes").send({ title: "Find me" });
  const res = await request(app).get(`/notes/${created.body.id}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.title, "Find me");
});

test("GET /notes/:id for a missing note returns 404", async () => {
  const res = await request(app).get("/notes/99999");
  assert.strictEqual(res.status, 404);
});

test("PUT /notes/:id updates a note", async () => {
  const created = await request(app).post("/notes").send({ title: "Old title" });
  const res = await request(app)
    .put(`/notes/${created.body.id}`)
    .send({ title: "New title" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.title, "New title");
});

test("DELETE /notes/:id removes a note", async () => {
  const created = await request(app).post("/notes").send({ title: "Delete me" });
  const res = await request(app).delete(`/notes/${created.body.id}`);
  assert.strictEqual(res.status, 204);

  const after = await request(app).get(`/notes/${created.body.id}`);
  assert.strictEqual(after.status, 404);
});