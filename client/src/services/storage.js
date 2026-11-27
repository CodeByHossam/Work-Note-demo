/**
 * Browser-only storage service.
 *
 * Every method is async and returns a consistent response envelope, so the UI
 * keeps its loading and error handling without making any network requests.
 */
import seed from '../data/seed.json';

export const STORAGE_KEYS = {
  notes: 'workNoteDemo.notes',
  users: 'workNoteDemo.users',
  recentTasks: 'workNoteDemo.recentTasks',
  session: 'workNoteDemo.session',
  bannerDismissed: 'workNoteDemo.bannerDismissed',
  version: 'workNoteDemo.seedVersion',
};

const SEED_VERSION = '1';

const clone = (value) => JSON.parse(JSON.stringify(value));
const wait = () =>
  new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 101)));

function createError(error, fallback) {
  const message = error?.data?.message || error?.message || fallback;
  const wrapped = new Error(message);
  wrapped.data = { message };
  return wrapped;
}

/** Wrap every call with a realistic network-like delay and error envelope. */
const call = (handler) => async (...args) => {
  await wait();
  try {
    return await handler(...args);
  } catch (error) {
    throw createError(error, 'Demo storage is unavailable.');
  }
};

function readCollection(key, seedValue) {
  const raw = localStorage.getItem(key);
  if (raw !== null) {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  }

  const initial = clone(seedValue);
  localStorage.setItem(key, JSON.stringify(initial));
  return initial;
}

function writeCollection(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

function safeSession(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || seed.admin.avatar,
    token: `demo-token-${user._id}`,
  };
}

function hydrateNotes(notes, users) {
  const byId = new Map(users.map((user) => [user._id, user]));
  const person = (id) => {
    const user = byId.get(id);
    return user ? { _id: user._id, name: user.name } : { _id: id, name: '-' };
  };

  return notes.map((note) => ({
    ...note,
    creator: person(note.creator),
    assignedTo: person(note.assignedTo),
  }));
}

function normalizeNoteInput(data) {
  return {
    title: String(data.title || '').trim(),
    description: String(data.description || '').trim(),
    assignedTo:
      typeof data.assignedTo === 'object' ? data.assignedTo?._id : data.assignedTo,
  };
}

function validateNote(data, partial = false) {
  const title = data.title;
  const description = data.description;

  if (!partial || title !== undefined) {
    if (!title || !String(title).trim()) throw new Error('Task title is required.');
  }
  if (!partial || description !== undefined) {
    if (!description || !String(description).trim()) throw new Error('Description is required.');
  }
  if (!partial || data.assignedTo !== undefined) {
    if (!data.assignedTo) throw new Error('Please assign the task to an employee.');
  }
}

/** Seed once on first load (and whenever the demo seed version changes). */
export function ensureSeeded() {
  const currentVersion = localStorage.getItem(STORAGE_KEYS.version);
  if (currentVersion === SEED_VERSION) return;

  localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(clone(seed.notes)));
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(clone(seed.users)));
  localStorage.setItem(STORAGE_KEYS.recentTasks, JSON.stringify(clone(seed.recentTasks)));
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(clone(seed.admin)));
  localStorage.setItem(STORAGE_KEYS.version, SEED_VERSION);
}

export const storage = {
  // ---------------------------------------------------------------- session
  getSession: call(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    return raw ? JSON.parse(raw) : null;
  }),

  login: call(({ email, password }) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = users.find((candidate) => candidate.email.toLowerCase() === normalizedEmail);

    if (!user || user.password !== password) {
      throw new Error('Invalid email or password');
    }

    const session = safeSession(user);
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    return session;
  }),

  switchUser: call((userId) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const user = users.find((candidate) => candidate._id === userId);
    if (!user) throw new Error('Demo user not found');

    const session = safeSession(user);
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    return session;
  }),

  register: call(({ name, email, password }) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) throw new Error('Please add all fields');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      throw new Error('User already exists');
    }

    const user = {
      _id: makeId('u'),
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'employee',
      createdAt: new Date().toISOString(),
    };

    writeCollection(STORAGE_KEYS.users, [...users, user]);
    const session = safeSession(user);
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    return session;
  }),

  logout: call(() => {
    localStorage.removeItem(STORAGE_KEYS.session);
    return { isSuccess: true, message: 'Logged out' };
  }),

  // ------------------------------------------------------------------ notes
  getNotes: call(({ limit = 10, offset = 0 } = {}) => {
    const notes = readCollection(STORAGE_KEYS.notes, seed.notes);
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const sorted = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      isSuccess: true,
      data: hydrateNotes(sorted.slice(offset, offset + limit), users),
      total: sorted.length,
      message: 'Notes retrieved successfully',
    };
  }),

  getNote: call((id) => {
    const notes = readCollection(STORAGE_KEYS.notes, seed.notes);
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const note = notes.find((item) => item._id === id);

    if (!note) throw new Error('Note not found');

    return {
      isSuccess: true,
      data: hydrateNotes([note], users)[0],
      message: 'Note retrieved successfully',
    };
  }),

  saveNote: call((data) => {
    validateNote(data);
    const input = normalizeNoteInput(data);
    const notes = readCollection(STORAGE_KEYS.notes, seed.notes);
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || 'null') || seed.admin;
    const now = new Date().toISOString();

    const note = {
      ...input,
      _id: makeId('n'),
      state: 'pending',
      completed: false,
      creator: session._id || seed.admin._id,
      createdAt: now,
      updatedAt: now,
    };

    writeCollection(STORAGE_KEYS.notes, [note, ...notes]);
    return {
      isSuccess: true,
      data: hydrateNotes([note], users)[0],
      message: 'Note created successfully',
    };
  }),

  updateNote: call((id, patch = {}) => {
    validateNote(patch, true);
    const notes = readCollection(STORAGE_KEYS.notes, seed.notes);
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const index = notes.findIndex((item) => item._id === id);
    if (index === -1) throw new Error('Note not found');

    const updates = { ...patch };
    if (updates.assignedTo !== undefined) {
      updates.assignedTo =
        typeof updates.assignedTo === 'object' ? updates.assignedTo?._id : updates.assignedTo;
    }
    if (updates.state === 'completed') updates.completed = true;
    if (updates.state && updates.state !== 'completed') updates.completed = false;

    const updated = {
      ...notes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    const next = [...notes];
    next[index] = updated;
    writeCollection(STORAGE_KEYS.notes, next);

    return {
      isSuccess: true,
      data: hydrateNotes([updated], users)[0],
      message: 'Note updated successfully',
    };
  }),

  deleteNote: call((id) => {
    const notes = readCollection(STORAGE_KEYS.notes, seed.notes);
    const note = notes.find((item) => item._id === id);
    if (!note) throw new Error('Note not found');

    writeCollection(
      STORAGE_KEYS.notes,
      notes.filter((item) => item._id !== id),
    );

    return { isSuccess: true, data: note, message: 'Note deleted successfully' };
  }),

  // ------------------------------------------------------------------ users
  getUsers: call(() => ({
    isSuccess: true,
    data: readCollection(STORAGE_KEYS.users, seed.users).map(publicUser),
    message: 'Users retrieved successfully',
  })),

  getUser: call((id) => {
    const user = readCollection(STORAGE_KEYS.users, seed.users).find((item) => item._id === id);
    if (!user) throw new Error('User not found');
    return { isSuccess: true, data: publicUser(user), message: 'User retrieved successfully' };
  }),

  getUserDropdown: call(() => ({
    isSuccess: true,
    data: readCollection(STORAGE_KEYS.users, seed.users).map((user) => ({
      _id: user._id,
      name: user.name,
      role: user.role,
    })),
    message: 'Users retrieved successfully',
  })),

  saveUser: call((data) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const email = String(data.email || '').trim().toLowerCase();

    if (!data.name || !email) throw new Error('Name and email are required');
    if (users.some((user) => user.email.toLowerCase() === email)) {
      throw new Error('A user with this email already exists');
    }

    const user = {
      _id: makeId('u'),
      name: String(data.name).trim(),
      email,
      password: data.password || 'Demo123',
      role: data.role === 'admin' ? 'admin' : 'employee',
      createdAt: new Date().toISOString(),
    };

    writeCollection(STORAGE_KEYS.users, [...users, user]);
    return { isSuccess: true, data: publicUser(user), message: 'User created successfully' };
  }),

  updateUser: call((id, patch = {}) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const index = users.findIndex((user) => user._id === id);
    if (index === -1) throw new Error('User not found');

    const updated = { ...users[index], ...patch };
    const next = [...users];
    next[index] = updated;
    writeCollection(STORAGE_KEYS.users, next);

    return { isSuccess: true, data: publicUser(updated), message: 'User updated successfully' };
  }),

  deleteUser: call((id) => {
    const users = readCollection(STORAGE_KEYS.users, seed.users);
    const user = users.find((item) => item._id === id);
    if (!user) throw new Error('User not found');

    writeCollection(
      STORAGE_KEYS.users,
      users.filter((item) => item._id !== id),
    );

    return { isSuccess: true, data: publicUser(user), message: 'User deleted successfully' };
  }),

  // ------------------------------------------------------------------ misc.
  getRecentTasks: call(() => ({
    isSuccess: true,
    data: readCollection(STORAGE_KEYS.recentTasks, seed.recentTasks),
    message: 'Recent tasks retrieved successfully',
  })),

  resetDemoData: call(() => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    ensureSeeded();
    return { isSuccess: true, message: 'Demo data reset to its original state' };
  }),
};

export default storage;
