// auth.js - simulated authentication (front-end only).
// Passwords are salted with the username and hashed with SHA-256 before storing.
// This is a demo: real apps authenticate on a server.
import { getUsers, saveUsers, getSession, setSession, clearSession } from "./store.js";

async function hash(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function validate(username, password) {
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return "Username must be 3 to 20 characters: lowercase letters, numbers or underscores.";
  }
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export async function register(rawUsername, password) {
  const username = rawUsername.trim().toLowerCase();
  const problem = validate(username, password);
  if (problem) return { ok: false, error: problem };

  const users = getUsers();
  if (users[username]) return { ok: false, error: "That username is already taken." };

  users[username] = await hash(username, password);
  if (!saveUsers(users)) return { ok: false, error: "Could not save the account. Is browser storage blocked?" };
  setSession(username);
  return { ok: true, user: username };
}

export async function login(rawUsername, password) {
  const username = rawUsername.trim().toLowerCase();
  const users = getUsers();
  if (!users[username] || users[username] !== (await hash(username, password))) {
    return { ok: false, error: "Wrong username or password." };
  }
  setSession(username);
  return { ok: true, user: username };
}

export function logout() { clearSession(); }

export function currentUser() {
  const user = getSession();
  return user && getUsers()[user] ? user : null;
}
