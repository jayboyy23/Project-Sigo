import React, { useState } from "react";
import { useRouter } from "expo-router";
import { usePlan } from "../store";
import { dashboard, id, money, peso } from "../budget.mjs";
import {
  Page,
  Card,
  Label,
  Note,
  Field,
  Action,
  Choices,
  Message,
} from "../ui";
export default function Wallets() {
  const { state, change } = usePlan(),
    router = useRouter();
  const [name, setName] = useState(""),
    [amount, setAmount] = useState(""),
    [kind, setKind] = useState("Available"),
    [msg, setMsg] = useState("");
  const d = dashboard(state);
  function add() {
    try {
      if (
        !name.trim() ||
        state.wallets.some(
          (w) => w.name.toLowerCase() === name.trim().toLowerCase(),
        )
      )
        throw Error("Enter a unique wallet name.");
      const wallet = {
        id: id(),
        name: name.trim(),
        opening: money(amount || "0"),
        locked: kind === "Locked",
      };
      change((s) => ({ ...s, wallets: [...s.wallets, wallet] }));
      setName("");
      setAmount("");
      setMsg("Wallet added.");
    } catch (e) {
      setMsg(e.message);
    }
  }
  return (
    <Page title="Wallets">
      <Label>Total balance {peso(d.total)}</Label>
      <Note>Available wallets {peso(d.liquid)}</Note>
      {state.wallets.map((w) => (
        <Card key={w.id}>
          <Label>
            {w.name} {peso(d.bal[w.id])}
          </Label>
          <Note>{w.locked ? "Locked funds" : "Available for planning"}</Note>
          <Action
            label="View transactions"
            onPress={() =>
              router.push({
                pathname: "/transactions",
                params: { wallet: w.id },
              })
            }
          />
        </Card>
      ))}
      <Card>
        <Label>Add wallet</Label>
        <Field
          label="Wallet name"
          value={name}
          onChange={setName}
          placeholder="GCash"
        />
        <Field
          label="Opening balance (₱)"
          value={amount}
          onChange={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
        />
        <Choices
          items={["Available", "Locked"]}
          value={kind}
          onChange={setKind}
        />
        <Note>
          Opening funds count once. A time deposit can be marked locked.
        </Note>
        <Action label="Add wallet" onPress={add} />
        <Message text={msg} />
      </Card>
      {state.wallets.length > 1 && (
        <Action
          label="Transfer funds"
          onPress={() => router.push("/entry?kind=Transfer")}
        />
      )}
    </Page>
  );
}
