// ui.js - pure helpers that turn data into DOM. Text always goes in via textContent.
export const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Health", "Education", "Other"];

const formatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
export const money = (value) => formatter.format(value);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function fillCategorySelect(select) {
  CATEGORIES.forEach((name) => {
    const option = el("option", "", name);
    option.value = name;
    select.append(option);
  });
}

export function renderCategoryTabs(container, active, onSelect) {
  container.replaceChildren();
  ["All", ...CATEGORIES].forEach((name) => {
    const button = el("button", "tab", name);
    button.type = "button";
    button.setAttribute("aria-pressed", String(name === active));
    button.addEventListener("click", () => onSelect(name));
    container.append(button);
  });
}

export function renderList(list, items, handlers) {
  list.replaceChildren();
  items.forEach((item) => {
    const li = el("li", "expense");
    const info = el("div", "expense-info");
    info.append(el("strong", "", item.title), el("span", "hint", `${item.category} | ${item.date}`));

    const amount = el("span", "expense-amount", money(item.amount));

    const edit = el("button", "btn btn-light", "Edit");
    edit.type = "button";
    edit.setAttribute("aria-label", `Edit ${item.title}`);
    edit.addEventListener("click", () => handlers.onEdit(item));

    const del = el("button", "btn btn-light", "Delete");
    del.type = "button";
    del.setAttribute("aria-label", `Delete ${item.title}`);
    del.addEventListener("click", () => handlers.onDelete(item));

    const actions = el("div", "inline");
    actions.append(edit, del);
    li.append(info, amount, actions);
    list.append(li);
  });
}

export function renderBreakdown(list, expenses) {
  list.replaceChildren();
  const totals = {};
  expenses.forEach((e) => { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 0;

  if (entries.length === 0) {
    list.append(el("li", "hint", "No spending this month yet."));
    return;
  }
  entries.forEach(([name, total]) => {
    const li = el("li", "break-row");
    li.append(el("span", "break-name", name));
    const track = el("span", "break-track");
    const bar = el("span", "break-bar");
    bar.style.width = `${Math.round((total / max) * 100)}%`;
    track.append(bar);
    track.setAttribute("aria-hidden", "true");
    li.append(track, el("span", "break-amount", money(total)));
    list.append(li);
  });
}

export function toCsv(expenses) {
  const safe = (value) => {
    let text = String(value);
    if (/^[=+\-@]/.test(text)) text = `'${text}`; // block spreadsheet formula injection
    return `"${text.replace(/"/g, '""')}"`;
  };
  const rows = [["Title", "Amount", "Category", "Date"], ...expenses.map((e) => [e.title, e.amount, e.category, e.date])];
  return rows.map((row) => row.map(safe).join(",")).join("\n");
}
