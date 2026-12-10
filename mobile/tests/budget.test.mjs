import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  dashboard,
  balances,
  saveEntry,
  divide,
  adjustSplit,
  categoryTree,
  sortEntries,
  billsThrough,
  shift,
  dateKey,
} from "../src/budget.mjs";
const today = dateKey();
function example() {
  return {
    ...initial(),
    start: today,
    due: shift(today, 4),
    wallets: [
      { id: "cash", opening: 100000 },
      { id: "bank", opening: 0 },
    ],
    bills: [{ id: "rent", date: today, amount: 40000, kind: "Bill" }],
    split: { Food: 80, Transport: 0, School: 0, Personal: 0, Savings: 20 },
  };
}
const fare = {
  id: "fare",
  date: today,
  amount: 2000,
  wallet: "cash",
  kind: "Expense",
  category: "Food",
  leaf: "Meals",
};
test("reserved bills, daily allocation, purchase and bill payment", () => {
  let s = example();
  assert.equal(dashboard(s).left, 12000);
  s = saveEntry(s, fare);
  s = saveEntry(s, {
    ...fare,
    id: "paid",
    amount: 40000,
    category: "Bills",
    leaf: "Rent",
    bill: "rent",
  });
  assert.equal(dashboard(s).left, 10000);
  assert.equal(balances(s).cash, 58000);
  assert.equal(dashboard(s).reserved, 0);
  assert.throws(() => saveEntry(s, { ...s.entries[1], id: "duplicate" }));
});
test("a transfer moves funds without changing today’s target", () => {
  const s = saveEntry(example(), { ...fare, kind: "Transfer", to: "bank" });
  assert.equal(balances(s).bank, 2000);
  assert.equal(dashboard(s).left, 12000);
  assert.equal(categoryTree(s.entries).amount, 0);
});
test("edit, deletion and insufficient wallet balance", () => {
  const s = saveEntry(example(), fare);
  assert.equal(balances(saveEntry(s, { ...fare, amount: 500 })).cash, 99500);
  assert.equal(dashboard({ ...s, entries: [] }).left, 12000);
  assert.throws(() => saveEntry(s, { ...fare, amount: 110000 }));
});
test("unspent money rolls over; reserved school spending leaves daily budget intact", () => {
  const s = saveEntry(example(), fare);
  assert.equal(dashboard(s, shift(today, 1)).left, 15334);
  const schoolPlan = {
    ...example(),
    split: { Food: 60, Transport: 0, Personal: 0, School: 20, Savings: 20 },
  };
  const purchase = saveEntry(schoolPlan, {
    ...fare,
    category: "School",
    leaf: "Printing",
  });
  assert.equal(dashboard(purchase).left, dashboard(schoolPlan).left);
});
test("rounding and proportional sliders preserve total", () => {
  assert.deepEqual(
    adjustSplit({ Food: 50, Savings: 10, School: 40 }, "Food", 60),
    { Food: 60, Savings: 8, School: 32 },
  );
  assert.deepEqual(divide(100, [1, 1, 1]), [34, 33, 33]);
});
test("renewal reminders, locked accounts and month-end recurrence", () => {
  const s = {
    ...example(),
    wallets: [
      ...example().wallets,
      { id: "td", locked: true, opening: 500000 },
    ],
    bills: [
      {
        id: "sub",
        date: "2026-01-31",
        anchor: 31,
        frequency: "Monthly",
        amount: 1000,
      },
    ],
  };
  assert.equal(dashboard(s).liquid, 100000);
  assert.deepEqual(
    billsThrough(s, "2026-03-31").map((b) => b.date),
    ["2026-01-31", "2026-02-28", "2026-03-31"],
  );
});
test("merge sort and postorder totals", () => {
  const items = [fare, { ...fare, amount: 1000, leaf: "Snacks" }];
  assert.deepEqual(
    sortEntries(items, (a, b) => a.amount - b.amount).map((e) => e.amount),
    [1000, 2000],
  );
  assert.equal(categoryTree(items).children[0].amount, 3000);
});
