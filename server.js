const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'notes.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([]), 'utf8');
}

function readNotes() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

function writeNotes(notes) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
}

app.get('/api/notes', (req, res) => {
  const { tag, q } = req.query;
  let notes = readNotes();
  if (tag) {
    notes = notes.filter(n => (n.tags || '').split(',').map(t => t.trim()).includes(tag));
  }
  if (q) {
    const qq = q.toLowerCase();
    notes = notes.filter(n => (n.title || '').toLowerCase().includes(qq) || (n.content || '').toLowerCase().includes(qq));
  }
  notes.sort((a,b)=> (b.updated_at||'') .localeCompare(a.updated_at||''));
  res.json(notes.map(n => ({ id: n.id, title: n.title, tags: n.tags, created_at: n.created_at, updated_at: n.updated_at })));
});

app.get('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const notes = readNotes();
  const n = notes.find(x => x.id === id);
  if (!n) return res.status(404).json({ error: 'Not found' });
  res.json(n);
});

app.post('/api/notes', (req, res) => {
  const { title, content, tags } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'title required' });
  const notes = readNotes();
  const now = new Date().toISOString();
  const id = notes.length ? Math.max(...notes.map(n=>n.id)) + 1 : 1;
  const tagsStr = (tags || '').split(',').map(t=>t.trim()).filter(Boolean).join(',');
  const note = { id, title: title.trim(), content: content||'', tags: tagsStr, created_at: now, updated_at: now };
  notes.push(note);
  writeNotes(notes);
  res.status(201).json(note);
});

app.put('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, content, tags } = req.body;
  const notes = readNotes();
  const idx = notes.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined && (!title || !title.trim())) return res.status(400).json({ error: 'title cannot be empty' });
  notes[idx].title = title !== undefined ? title.trim() : notes[idx].title;
  notes[idx].content = content !== undefined ? content : notes[idx].content;
  notes[idx].tags = tags !== undefined ? tags.split(',').map(t=>t.trim()).filter(Boolean).join(',') : notes[idx].tags;
  notes[idx].updated_at = new Date().toISOString();
  writeNotes(notes);
  res.json(notes[idx]);
});

app.delete('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  let notes = readNotes();
  const before = notes.length;
  notes = notes.filter(n => n.id !== id);
  if (notes.length === before) return res.status(404).json({ error: 'Not found' });
  writeNotes(notes);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});