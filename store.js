// store.js - all persistence (localStorage). Data is kept per user.
const USERS_KEY = "spendwise_users";
const SESSION_KEY = "spendwise_session";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage blocked or full
  }
}

export const getUsers = () => read(USERS_KEY, {});
export const saveUsers = (users) => write(USERS_KEY, users);

export const getSession = () => read(SESSION_KEY, null);
export const setSession = (username) => write(SESSION_KEY, username);
export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

export function loadExpenses(user) {
  const list = read(`spendwise_expenses_${user}`, []);
  return Array.isArray(list) ? list : [];
}
export const saveExpenses = (user, list) => write(`spendwise_expenses_${user}`, list);

export const loadBudget = (user) => Number(read(`spendwise_budget_${user}`, 0)) || 0;
export const saveBudget = (user, value) => write(`spendwise_budget_${user}`, value);
