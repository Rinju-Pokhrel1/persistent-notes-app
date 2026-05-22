const api = path => `/api${path}`;

async function request(method, path, data) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (data) opts.body = JSON.stringify(data);
  const res = await fetch(api(path), opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json().catch(() => null);
}

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

async function load() {
  const q = document.getElementById('search').value;
  const tag = document.getElementById('filterTag').value;
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (tag) params.set('tag', tag);
  const notes = await request('GET', `/notes?${params.toString()}`);
  const list = document.getElementById('list');
  list.innerHTML = '';
  notes.forEach(n => {
    const card = el('div', 'card');
    const h = el('div', 'card-header'); h.textContent = `[${n.id}] ${n.title}`;
    const meta = el('div', 'meta'); meta.textContent = `tags:${n.tags || ''} updated:${n.updated_at || ''}`;
    card.appendChild(h); card.appendChild(meta);
    card.addEventListener('click', () => view(n.id));
    list.appendChild(card);
  });
}

async function view(id) {
  const n = await request('GET', `/notes/${id}`);
  document.getElementById('vtitle').textContent = n.title;
  document.getElementById('vtags').textContent = 'tags: ' + (n.tags || '');
  document.getElementById('vcontent').textContent = n.content || '';
  document.getElementById('viewer').dataset.id = id;
  document.getElementById('viewer').classList.remove('hidden');
}

async function add(e) {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const tags = document.getElementById('tags').value;
  const content = document.getElementById('content').value;
  try {
    await request('POST', '/notes', { title, tags, content });
    document.getElementById('addForm').reset();
    load();
  } catch (err) { alert(err.message); }
}

async function del() {
  const id = document.getElementById('viewer').dataset.id;
  if (!confirm('Delete?')) return;
  await request('DELETE', `/notes/${id}`, null);
  document.getElementById('viewer').classList.add('hidden');
  load();
}

async function edit() {
  const id = document.getElementById('viewer').dataset.id;
  if (!id) return;
  try {
    const note = await request('GET', `/notes/${id}`);
    const title = prompt('Title', note.title);
    if (title === null) return;
    const tags = prompt('Tags (comma separated)', note.tags || '');
    if (tags === null) return;
    const content = prompt('Content', note.content || '');
    if (content === null) return;
    await request('PUT', `/notes/${id}`, { title, tags, content });
    document.getElementById('viewer').classList.add('hidden');
    load();
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('addForm').addEventListener('submit', add);
  document.getElementById('refresh').addEventListener('click', load);
  document.getElementById('search').addEventListener('input', load);
  document.getElementById('filterTag').addEventListener('input', load);
  document.getElementById('closeViewer').addEventListener('click', () => document.getElementById('viewer').classList.add('hidden'));
  document.getElementById('editBtn').addEventListener('click', edit);
  document.getElementById('delBtn').addEventListener('click', del);
  load();
});