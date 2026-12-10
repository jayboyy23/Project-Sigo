import React, { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePlan } from "../store";
import { categories, peso, sortEntries } from "../budget.mjs";
import { Page, Card, Label, Note, Field, Action, Choices } from "../ui";
export default function Transactions() {
  const params = useLocalSearchParams(),
    router = useRouter(),
    { state } = usePlan();
  const [kind, setKind] = useState("All"),
    [category, setCategory] = useState("All"),
    [wallet, setWallet] = useState(params.wallet || "All");
  const [query, setQuery] = useState(""),
    [month, setMonth] = useState(""),
    [sort, setSort] = useState("Newest");
  const records = state.entries.filter(
    (e) =>
      (kind === "All" || e.kind === kind) &&
      (category === "All" ||
        (e.kind === "Expense" && e.category === category)) &&
      (wallet === "All" || [e.wallet, e.to].includes(wallet)) &&
      e.date.startsWith(month.trim()) &&
      e.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const comparisons = {
    Newest: (a, b) => b.date.localeCompare(a.date),
    Oldest: (a, b) => a.date.localeCompare(b.date),
    Highest: (a, b) => b.amount - a.amount,
    Lowest: (a, b) => a.amount - b.amount,
  };
  const name = (k) => state.wallets.find((w) => w.id === k)?.name;
  return (
    <Page title="Transactions">
      <Action label="+ Log transaction" onPress={() => router.push("/entry")} />
      <Card>
        <Field
          label="Search description"
          value={query}
          onChange={setQuery}
          placeholder="Jeepney"
        />
        <Field
          label="Period"
          value={month}
          onChange={setMonth}
          placeholder="YYYY-MM or leave blank"
        />
        <Label>Type</Label>
        <Choices
          items={["All", "Expense", "Income", "Transfer"]}
          value={kind}
          onChange={setKind}
        />
        <Label>Category</Label>
        <Choices
          items={[
            "All",
            ...Object.keys(categories).filter((k) => categories[k].length),
            "Bills",
          ]}
          value={category}
          onChange={setCategory}
        />
        <Label>Wallet</Label>
        <Choices
          items={["All", ...state.wallets]}
          value={wallet}
          onChange={setWallet}
        />
        <Label>Sort by</Label>
        <Choices
          items={Object.keys(comparisons)}
          value={sort}
          onChange={setSort}
        />
      </Card>
      {!records.length && <Note>No transactions match this view.</Note>}
      {sortEntries(records.slice().reverse(), comparisons[sort]).map((e) => (
        <Card key={e.id}>
          <Label>
            {e.label} · {peso(e.amount)}
          </Label>
          <Note>
            {e.date} · {e.kind} · {name(e.wallet)}
            {e.to ? " → " + name(e.to) : ""}
            {e.kind === "Expense" ? " · " + e.category : ""}
          </Note>
          <Action
            label="Edit transaction"
            onPress={() =>
              router.push({ pathname: "/entry", params: { edit: e.id } })
            }
          />
        </Card>
      ))}
    </Page>
  );
}
