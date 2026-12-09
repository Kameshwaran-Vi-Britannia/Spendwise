// app.js - controller: connects auth, storage and UI.
import * as auth from "./auth.js";
import * as store from "./store.js";
import * as ui from "./ui.js";

const $ = (id) => document.getElementById(id);
const els = {
  authView: $("auth-view"), appView: $("app-view"), userArea: $("user-area"), userName: $("user-name"),
  logout: $("logout-btn"), tabLogin: $("tab-login"), tabRegister: $("tab-register"),
  authForm: $("auth-form"), authUser: $("auth-username"), authPass: $("auth-password"),
  authError: $("auth-error"), authSubmit: $("auth-submit"),
  month: $("month"), budgetForm: $("budget-form"), budget: $("budget"),
  spent: $("sum-spent"), budgetOut: $("sum-budget"), left: $("sum-left"),
  progress: $("budget-progress"), progressText: $("progress-text"), breakdown: $("breakdown"),
  form: $("expense-form"), formTitle: $("form-title"), id: $("expense-id"), title: $("title"),
  amount: $("amount"), category: $("category"), date: $("date"), formError: $("form-error"),
  save: $("save-btn"), cancel: $("cancel-edit"),
  search: $("search"), sort: $("sort"), catTabs: $("cat-tabs"), status: $("list-status"),
  list: $("expense-list"), exportBtn: $("export-btn"),
  dialog: $("confirm-dialog"), confirmText: $("confirm-text"),
};

const today = () => new Date().toISOString().slice(0, 10);
const state = { user: null, mode: "login", expenses: [], budget: 0, filterCategory: "All", pendingDelete: null };

/* ---------- AUTH ---------- */
function setMode(mode) {
  state.mode = mode;
  els.tabLogin.setAttribute("aria-pressed", String(mode === "login"));
  els.tabRegister.setAttribute("aria-pressed", String(mode === "register"));
  els.authSubmit.textContent = mode === "login" ? "Log in" : "Create account";
  els.authPass.autocomplete = mode === "login" ? "current-password" : "new-password";
  els.authError.textContent = "";
}

els.tabLogin.addEventListener("click", () => setMode("login"));
els.tabRegister.addEventListener("click", () => setMode("register"));

els.authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.authError.textContent = "";
  const action = state.mode === "login" ? auth.login : auth.register;
  const result = await action(els.authUser.value, els.authPass.value);
  if (!result.ok) { els.authError.textContent = result.error; return; }
  els.authForm.reset();
  startApp(result.user);
});

els.logout.addEventListener("click", () => {
  auth.logout();
  state.user = null;
  els.appView.hidden = true;
  els.userArea.hidden = true;
  els.authView.hidden = false;
  els.authUser.focus();
});

/* ---------- APP ---------- */
function startApp(user) {
  state.user = user;
  state.expenses = store.loadExpenses(user);
  state.budget = store.loadBudget(user);
  state.filterCategory = "All";
  els.userName.textContent = user;
  els.authView.hidden = true;
  els.appView.hidden = false;
  els.userArea.hidden = false;
  els.month.value = today().slice(0, 7);
  els.budget.value = state.budget || "";
  resetForm();
  render();
}

function persist() { store.saveExpenses(state.user, state.expenses); }

function monthExpenses() {
  return state.expenses.filter((e) => e.date.startsWith(els.month.value));
}

function visibleExpenses() {
  const term = els.search.value.trim().toLowerCase();
  const items = monthExpenses().filter((e) =>
    (state.filterCategory === "All" || e.category === state.filterCategory) &&
    (term === "" || e.title.toLowerCase().includes(term)));
  const sorters = {
    newest: (a, b) => b.date.localeCompare(a.date),
    oldest: (a, b) => a.date.localeCompare(b.date),
    highest: (a, b) => b.amount - a.amount,
    lowest: (a, b) => a.amount - b.amount,
  };
  return items.sort(sorters[els.sort.value]);
}

function render() {
  const month = monthExpenses();
  const spent = month.reduce((sum, e) => sum + e.amount, 0);
  const left = state.budget - spent;

  els.spent.textContent = ui.money(spent);
  els.budgetOut.textContent = ui.money(state.budget);
  els.left.textContent = ui.money(left);
  els.left.classList.toggle("over", state.budget > 0 && left < 0);

  if (state.budget > 0) {
    const pct = Math.round((spent / state.budget) * 100);
    els.progress.value = Math.min(pct, 100);
    els.progressText.textContent = left < 0
      ? `Over budget by ${ui.money(-left)} (${pct}% used)`
      : `${pct}% of your budget used`;
  } else {
    els.progress.value = 0;
    els.progressText.textContent = "Set a monthly budget to track progress.";
  }

  ui.renderBreakdown(els.breakdown, month);
  ui.renderCategoryTabs(els.catTabs, state.filterCategory, (name) => { state.filterCategory = name; render(); });

  const items = visibleExpenses();
  ui.renderList(els.list, items, { onEdit: startEdit, onDelete: askDelete });
  els.status.textContent = items.length === 0
    ? "No expenses to show for this month and filter."
    : `Showing ${items.length} of ${month.length} expenses`;
}

/* ---------- CREATE / UPDATE ---------- */
function resetForm() {
  els.form.reset();
  els.id.value = "";
  els.date.value = today();
  els.formTitle.textContent = "Add expense";
  els.save.textContent = "Add expense";
  els.cancel.hidden = true;
  els.formError.textContent = "";
}

function startEdit(item) {
  els.id.value = item.id;
  els.title.value = item.title;
  els.amount.value = item.amount;
  els.category.value = item.category;
  els.date.value = item.date;
  els.formTitle.textContent = "Edit expense";
  els.save.textContent = "Save changes";
  els.cancel.hidden = false;
  els.title.focus();
  els.form.scrollIntoView({ block: "center" });
}

els.cancel.addEventListener("click", resetForm);

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = els.title.value.trim();
  const amount = Number(els.amount.value);
  const date = els.date.value;

  if (!title) { els.formError.textContent = "Please enter a title."; return; }
  if (!(amount > 0)) { els.formError.textContent = "Amount must be greater than zero."; return; }
  if (!date) { els.formError.textContent = "Please choose a date."; return; }

  const record = { title, amount: Math.round(amount * 100) / 100, category: els.category.value, date };
  if (els.id.value) {
    state.expenses = state.expenses.map((e) => (e.id === els.id.value ? { ...e, ...record } : e));
  } else {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    state.expenses = [...state.expenses, { id, ...record }];
  }
  persist();
  // Jump to the saved expense's month so the user sees it.
  els.month.value = date.slice(0, 7);
  resetForm();
  render();
});

/* ---------- DELETE ---------- */
function askDelete(item) {
  state.pendingDelete = item;
  els.confirmText.textContent = `"${item.title}" will be removed permanently.`;
  els.dialog.showModal();
}

els.dialog.addEventListener("close", () => {
  if (els.dialog.returnValue === "delete" && state.pendingDelete) {
    state.expenses = state.expenses.filter((e) => e.id !== state.pendingDelete.id);
    persist();
    render();
  }
  state.pendingDelete = null;
  els.dialog.returnValue = "";
});

/* ---------- BUDGET, FILTERS, EXPORT ---------- */
els.budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = Number(els.budget.value);
  if (!(value >= 0)) return;
  state.budget = value;
  store.saveBudget(state.user, value);
  render();
});

els.month.addEventListener("change", render);
els.search.addEventListener("input", render);
els.sort.addEventListener("change", render);

els.exportBtn.addEventListener("click", () => {
  const blob = new Blob([ui.toCsv(visibleExpenses())], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `expenses-${els.month.value}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
});

/* ---------- START ---------- */
ui.fillCategorySelect(els.category);
const existing = auth.currentUser();
if (existing) startApp(existing);
