// @ts-check
// Money is stored in integer centavos. Dates are local YYYY-MM-DD strings.
export const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const categories = {
  Food: ["Meals", "Snacks"],
  Transport: ["Jeepney", "Other fare"],
  School: ["Supplies", "Printing"],
  Personal: ["Other"],
  Savings: [],
};
export const startingSplit = {
  Food: 40,
  Transport: 20,
  School: 20,
  Personal: 10,
  Savings: 10,
};
export const peso = (cents) =>
  "₱" +
  (cents / 100).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export function money(input) {
  if (!/^\d+(\.\d{1,2})?$/.test(String(input).trim()))
    throw Error("Enter a peso amount with up to two decimal places.");
  const cents = Math.round(Number(input) * 100);
  if (!Number.isSafeInteger(cents) || cents > 99999999999)
    throw Error("Amount is too large.");
  return cents;
}
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const asDate = (key) => new Date(key + "T12:00:00");
export function validDate(key) {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(asDate(key)) === key;
}
export function shift(key, count) {
  const d = asDate(key);
  d.setDate(d.getDate() + count);
  return dateKey(d);
}
export function nextMonth(key, anchor = Number(key.slice(-2))) {
  const d = asDate(key);
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(anchor, last));
  return dateKey(d);
}
export function initial() {
  return {
    name: "",
    wallets: [],
    entries: [],
    bills: [],
    due: "",
    weights: [1, 1, 1, 1, 1, 1, 1],
    split: { ...startingSplit },
  };
}
export const id = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
export function balances(s) {
  const result = Object.fromEntries(s.wallets.map((w) => [w.id, w.opening]));
  for (const e of s.entries) {
    result[e.wallet] += e.kind === "Income" ? e.amount : -e.amount;
    if (e.kind === "Transfer") result[e.to] += e.amount;
  }
  return result;
}
// Largest-remainder rounding preserves the total, including the last centavo.
export function divide(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const parts = exact.map(Math.floor);
  const order = exact
    .map((n, i) => ({ i, fraction: n - parts[i] }))
    .sort((a, b) => b.fraction - a.fraction);
  const extra = total - parts.reduce((a, b) => a + b, 0);
  for (let j = 0; j < extra; j++) parts[order[j].i]++;
  return parts;
}
export function adjustSplit(split, key, value) {
  const others = Object.keys(split).filter((k) => k !== key);
  const weights = others.map((k) => split[k]);
  const shares = divide(
    100 - value,
    weights.some(Boolean) ? weights : others.map(() => 1),
  );
  return {
    ...split,
    [key]: value,
    ...Object.fromEntries(others.map((k, i) => [k, shares[i]])),
  };
}
export const paid = (s, bill) => s.entries.some((e) => e.bill === bill.id);
// Recurring bills have a stable ID per due date. Opening a summary never creates a payment.
export function billsThrough(s, end) {
  const list = [];
  for (const original of s.bills) {
    if (original.date <= end) list.push(original);
    if (original.frequency !== "Monthly") continue;
    for (
      let date = nextMonth(original.date, original.anchor);
      date <= end;
      date = nextMonth(date, original.anchor)
    ) {
      list.push({
        ...original,
        id: original.id + "@" + date,
        date,
        series: original.id,
      });
    }
  }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}
export function resolveBill(s, key) {
  if (!key) return null;
  const direct = s.bills.find((b) => b.id === key);
  if (direct) return direct;
  const [series, date] = key.split("@");
  const original = s.bills.find((b) => b.id === series);
  return original && validDate(date)
    ? { ...original, date, id: key, series }
    : null;
}
export function dashboard(s, today = dateKey()) {
  const bal = balances(s);
  const total = Object.values(bal).reduce((a, b) => a + b, 0);
  const liquid = s.wallets.reduce((a, w) => a + (w.locked ? 0 : bal[w.id]), 0);
  const reserved = billsThrough(s, s.due ? shift(s.due, -1) : today)
    .filter((b) => b.kind !== "Renewal" && !paid(s, b))
    .reduce((a, b) => a + b.amount, 0);
  // Restore cycle purchases to reconstruct the original category allocation.
  const cycle = s.entries.filter(
    (e) => e.kind === "Expense" && !e.bill && e.date >= (s.start || today),
  );
  const spent = cycle.reduce((a, e) => a + e.amount, 0);
  const pool = Math.max(0, liquid - reserved + spent - (s.carriedSavings || 0));
  const keys = Object.keys(s.split);
  const shares = divide(
    pool,
    keys.map((k) => s.split[k]),
  );
  const available = Object.fromEntries(keys.map((k, i) => [k, shares[i]]));
  for (const e of cycle) available[e.category] -= e.amount;
  available.Savings += s.carriedSavings || 0;
  const dailyKeys = ["Food", "Transport", "Personal"];
  const availableDaily = Math.min(
    liquid - reserved - available.Savings,
    dailyKeys.reduce((a, k) => a + available[k], 0),
  );
  const todaysSpend = cycle
    .filter((e) => e.date === today && dailyKeys.includes(e.category))
    .reduce((a, e) => a + e.amount, 0);
  const schedule = [];
  for (let day = today; day < s.due; day = shift(day, 1))
    schedule.push(s.weights[asDate(day).getDay()]);
  const allocation =
    divide(Math.max(0, availableDaily + todaysSpend), schedule)[0] || 0;
  const left = Math.max(0, Math.min(availableDaily, allocation - todaysSpend));
  // Project the following days assuming the remaining allowance for today is spent.
  const dailyPool = Math.max(0, availableDaily);
  const trail = schedule.length
    ? [left, ...divide(dailyPool - left, schedule.slice(1))].slice(0, 5)
    : [];
  return {
    dailyPool,
    trail,
    bal,
    total,
    liquid,
    reserved,
    pool,
    available,
    left,
    over: Math.max(0, todaysSpend - allocation),
    shortfall: Math.max(0, reserved - liquid),
  };
}
export function saveEntry(s, e) {
  if (!e.amount || !Number.isSafeInteger(e.amount) || e.amount < 0)
    throw Error("Amount must be positive.");
  if (!validDate(e.date) || e.date > dateKey())
    throw Error("Choose today or an earlier date.");
  if (!s.wallets.some((w) => w.id === e.wallet))
    throw Error("Add or select a wallet first.");
  if (e.kind === "Expense" && s.wallets.find((w) => w.id === e.wallet).locked)
    throw Error("Transfer the released funds into an available wallet first.");
  if (
    e.kind === "Transfer" &&
    (e.wallet === e.to || !s.wallets.some((w) => w.id === e.to))
  )
    throw Error("Choose two different wallets.");
  if (
    e.kind === "Expense" &&
    !e.bill &&
    !categories[e.category]?.includes(e.leaf)
  )
    throw Error("Choose an expense category.");
  if (e.bill && s.entries.some((x) => x.bill === e.bill && x.id !== e.id))
    throw Error("This bill is already paid.");
  const updated = {
    ...s,
    entries: [...s.entries.filter((x) => x.id !== e.id), e],
  };
  if (Object.values(balances(updated)).some((n) => n < 0))
    throw Error("Insufficient funds in the selected wallet.");
  return updated;
}
// Stable merge sort for the Transactions screen (O(n log n)).
export function sortEntries(items, compare) {
  if (items.length < 2) return items.slice();
  const middle = Math.floor(items.length / 2);
  const a = sortEntries(items.slice(0, middle), compare),
    b = sortEntries(items.slice(middle), compare);
  const result = [];
  let i = 0,
    j = 0;
  while (i < a.length && j < b.length)
    result.push(compare(a[i], b[j]) <= 0 ? a[i++] : b[j++]);
  return result.concat(a.slice(i), b.slice(j));
}
// Category tree totals are computed after their children (postorder traversal).
export function categoryTree(entries) {
  const root = { name: "All expenses", amount: 0, children: [] };
  for (const e of entries.filter((x) => x.kind === "Expense")) {
    let node = root;
    for (const name of [e.category, e.leaf]) {
      let child = node.children.find((c) => c.name === name);
      if (!child) {
        child = { name, amount: 0, children: [] };
        node.children.push(child);
      }
      node = child;
    }
    node.amount += e.amount;
  }
  function visit(node) {
    for (const child of node.children) node.amount += visit(child);
    return node.amount;
  }
  visit(root);
  return root;
}
