const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory user store
const users = [];
let nextUserId = 1;

function parseId(param) {
  const id = Number(param);
  return Number.isNaN(id) ? null : id;
}

function findUserIndexById(userId) {
  return users.findIndex((user) => user.id === userId);
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// List users
app.get('/users', (req, res) => {
  res.json({ users });
});

// Create user
app.post('/users', (req, res) => {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const emailExists = users.some((u) => u.email === email);
  if (emailExists) {
    return res.status(409).json({ error: 'email already exists' });
  }

  const user = {
    id: nextUserId++,
    name,
    email,
    createdAt: new Date().toISOString(),
  };
  users.push(user);

  res.status(201).json({ user });
});

// Get user by id
app.get('/users/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'user not found' });
  }

  res.json({ user });
});

// Update user (partial)
app.put('/users/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const index = findUserIndexById(id);
  if (index === -1) {
    return res.status(404).json({ error: 'user not found' });
  }

  const { name, email } = req.body || {};
  if (!name && !email) {
    return res.status(400).json({ error: 'nothing to update' });
  }

  if (email) {
    const taken = users.some((u) => u.email === email && u.id !== id);
    if (taken) {
      return res.status(409).json({ error: 'email already exists' });
    }
  }

  const existing = users[index];
  const updated = {
    ...existing,
    name: name ?? existing.name,
    email: email ?? existing.email,
    updatedAt: new Date().toISOString(),
  };
  users[index] = updated;

  res.json({ user: updated });
});

// Delete user
app.delete('/users/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const index = findUserIndexById(id);
  if (index === -1) {
    return res.status(404).json({ error: 'user not found' });
  }

  const [deleted] = users.splice(index, 1);
  res.json({ user: deleted });
});

// Fallback 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

module.exports = app;
