import React, { useState } from "react";
import { useRouter } from "expo-router";
import { usePlan } from "../store";
import {
  money,
  peso,
  dateKey,
  validDate,
  id,
  paid,
  billsThrough,
  shift,
} from "../budget.mjs";
import {
  Page,
  Card,
  Label,
  Note,
  Action,
  Field,
  Choices,
  Message,
} from "../ui";
export default function Bills() {
  const { state, change } = usePlan(),
    router = useRouter();
  const [edit, setEdit] = useState(null),
    [name, setName] = useState(""),
    [amount, setAmount] = useState(""),
    [date, setDate] = useState(dateKey());
  const [kind, setKind] = useState("Bill"),
    [frequency, setFrequency] = useState("Once"),
    [msg, setMsg] = useState("");
  function load(b) {
    setEdit(b.id);
    setName(b.name);
    setAmount(String(b.amount / 100));
    setDate(b.date);
    setKind(b.kind);
    setFrequency(b.frequency);
  }
  function clear() {
    setEdit(null);
    setName("");
    setAmount("");
    setMsg("");
  }
  function save() {
    try {
      if (!name.trim() || !validDate(date))
        throw Error("Enter a name and valid date.");
      const value = kind === "Renewal" ? 0 : money(amount);
      if (kind !== "Renewal" && !value) throw Error("Amount must be positive.");
      const b = {
        id: edit || id(),
        name: name.trim(),
        amount: value,
        date,
        kind,
        frequency,
        anchor: Number(date.slice(-2)),
      };
      change((s) => ({
        ...s,
        bills: [...s.bills.filter((x) => x.id !== edit), b],
      }));
      clear();
      setMsg("Commitment saved.");
    } catch (e) {
      setMsg(e.message);
    }
  }
  return (
    <Page title="Bills & subscriptions">
      <Card>
        <Label>{edit ? "Edit commitment" : "New commitment"}</Label>
        <Field
          label="Name"
          value={name}
          onChange={setName}
          placeholder="Electricity"
        />
        <Choices
          items={["Bill", "Subscription", "Renewal"]}
          value={kind}
          onChange={setKind}
        />
        {kind === "Renewal" ? (
          <Note>
            Track a maturity date. Existing principal stays in its wallet.
          </Note>
        ) : (
          <Field
            label="Amount (₱)"
            value={amount}
            onChange={setAmount}
            keyboardType="decimal-pad"
          />
        )}
        <Field label="Due date (YYYY-MM-DD)" value={date} onChange={setDate} />
        <Choices
          items={["Once", "Monthly"]}
          value={frequency}
          onChange={setFrequency}
        />
        <Action label="Save commitment" onPress={save} />
        {edit && <Action label="Cancel edit" onPress={clear} />}
        <Message text={msg} />
      </Card>
      {billsThrough(
        state,
        state.bills.reduce(
          (last, b) => (b.date > last ? b.date : last),
          shift(dateKey(), 31),
        ),
      ).map((b) => (
        <Card key={b.id}>
          <Label>
            {b.name}
            {b.kind !== "Renewal" ? " · " + peso(b.amount) : ""}
          </Label>
          <Note>
            {b.date} · {b.frequency} ·{" "}
            {paid(state, b)
              ? "Paid"
              : b.kind === "Renewal"
                ? "Reminder"
                : "Unpaid"}
          </Note>
          {!paid(state, b) && (
            <>
              {!b.series && <Action label="Edit" onPress={() => load(b)} />}
              {b.kind !== "Renewal" && (
                <Action
                  label="Record payment"
                  onPress={() =>
                    router.push({ pathname: "/entry", params: { bill: b.id } })
                  }
                />
              )}
            </>
          )}
        </Card>
      ))}
    </Page>
  );
}
