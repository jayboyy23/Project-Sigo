import React, { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePlan } from "../store";
import {
  balances,
  categories,
  dateKey,
  id,
  money,
  peso,
  saveEntry,
  resolveBill,
} from "../budget.mjs";
import {
  Page,
  Card,
  Label,
  Field,
  Choices,
  Action,
  Note,
  Message,
} from "../ui";
export default function Entry() {
  const params = useLocalSearchParams(),
    router = useRouter(),
    { state, change } = usePlan();
  const old = state.entries.find((e) => e.id === params.edit);
  const bill = resolveBill(state, old?.bill || params.bill);
  const [kind, setKind] = useState(old?.kind || params.kind || "Expense");
  const [amount, setAmount] = useState(
    old ? String(old.amount / 100) : bill ? String(bill.amount / 100) : "",
  );
  const [label, setLabel] = useState(old?.label || bill?.name || "");
  const [wallet, setWallet] = useState(
    old?.wallet || state.wallets[0]?.id || "",
  );
  const [to, setTo] = useState(
    old?.to || state.wallets.find((w) => w.id !== wallet)?.id || "",
  );
  const [category, setCategory] = useState(old?.category || "Food"),
    [leaf, setLeaf] = useState(old?.leaf || "Meals");
  const [date, setDate] = useState(old?.date || dateKey()),
    [msg, setMsg] = useState(""),
    [confirm, setConfirm] = useState(false);
  function save() {
    try {
      const entry = {
        id: old?.id || id(),
        kind,
        amount: money(amount),
        date,
        wallet,
        to: kind === "Transfer" ? to : null,
        category: bill ? "Bills" : category,
        leaf: bill ? bill.name : leaf,
        bill: bill?.id || null,
        label: label.trim() || bill?.name || (kind === "Expense" ? leaf : kind),
      };
      if (bill && entry.amount !== bill.amount)
        throw Error("Pay the reserved amount of " + peso(bill.amount) + ".");
      change((s) => saveEntry(s, entry));
      router.replace("/transactions");
    } catch (e) {
      setMsg(e.message);
    }
  }
  function remove() {
    try {
      change((s) => {
        const updated = {
          ...s,
          entries: s.entries.filter((e) => e.id !== old.id),
        };
        if (Object.values(balances(updated)).some((n) => n < 0))
          throw Error("This deletion would overdraw a wallet.");
        return updated;
      });
      router.replace("/transactions");
    } catch (e) {
      setMsg(e.message);
    }
  }
  function linkPayment(entry) {
    try {
      change((s) =>
        saveEntry(s, {
          ...entry,
          bill: bill.id,
          category: "Bills",
          leaf: bill.name,
        }),
      );
      router.replace("/transactions");
    } catch (error) {
      setMsg(error.message);
    }
  }
  if (!state.wallets.length)
    return (
      <Page title="Log transaction">
        <Note>
          Add the wallet you use before logging your first transaction.
        </Note>
        <Action label="Add wallet" onPress={() => router.replace("/wallets")} />
      </Page>
    );
  return (
    <Page
      title={old ? "Edit transaction" : bill ? "Pay bill" : "Log transaction"}
    >
      <Card>
        {!old && !bill && (
          <Choices
            items={["Expense", "Income", "Transfer"]}
            value={kind}
            onChange={setKind}
          />
        )}
        {bill && (
          <Label>
            {bill.name} · {peso(bill.amount)}
          </Label>
        )}
        {bill &&
          !old &&
          state.entries
            .filter(
              (entry) =>
                entry.kind === "Expense" &&
                !entry.bill &&
                entry.amount === bill.amount &&
                entry.wallet === wallet,
            )
            .map((entry) => (
              <Action
                key={entry.id}
                label={
                  "Link existing payment: " + entry.label + " · " + entry.date
                }
                onPress={() => linkPayment(entry)}
              />
            ))}
        <Field
          label="Amount (₱)"
          value={amount}
          onChange={setAmount}
          keyboardType="decimal-pad"
          editable={!bill}
        />
        <Field
          label="Description"
          value={label}
          onChange={setLabel}
          placeholder="Jeepney to campus"
        />
        <Field label="Date (YYYY-MM-DD)" value={date} onChange={setDate} />
        <Label>{kind === "Transfer" ? "From wallet" : "Wallet"}</Label>
        <Choices items={state.wallets} value={wallet} onChange={setWallet} />
        {kind === "Transfer" && (
          <>
            <Label>To wallet</Label>
            <Choices
              items={state.wallets.filter((w) => w.id !== wallet)}
              value={to}
              onChange={setTo}
            />
          </>
        )}
        {kind === "Expense" && !bill && (
          <>
            <Label>Category</Label>
            <Choices
              items={Object.keys(categories).filter(
                (k) => categories[k].length,
              )}
              value={category}
              onChange={(k) => {
                setCategory(k);
                setLeaf(categories[k][0]);
              }}
            />
            <Choices
              items={categories[category] || []}
              value={leaf}
              onChange={setLeaf}
            />
          </>
        )}
        <Action
          label={old ? "Save changes" : "Save transaction"}
          onPress={save}
        />
        <Message text={msg} />
        {old && (
          <Action
            label={confirm ? "Confirm deletion" : "Delete transaction"}
            onPress={() => (confirm ? remove() : setConfirm(true))}
          />
        )}
        {confirm && (
          <Action label="Keep transaction" onPress={() => setConfirm(false)} />
        )}
      </Card>
    </Page>
  );
}
