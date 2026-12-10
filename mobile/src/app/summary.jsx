import React, { useState } from "react";
import { useRouter } from "expo-router";
import { View, Text } from "react-native";
import { usePlan } from "../store";
import {
  dateKey,
  shift,
  asDate,
  nextMonth,
  categoryTree,
  peso,
  paid,
  billsThrough,
  dashboard,
} from "../budget.mjs";
import { Page, Card, Label, Note, Action, Choices, ui } from "../ui";
export default function Summary() {
  const { state } = usePlan(),
    router = useRouter();
  const [period, setPeriod] = useState("Monthly"),
    [offset, setOffset] = useState(0),
    [expanded, setExpanded] = useState("");
  const today = dateKey(),
    d = asDate(today);
  let start, end;
  if (period === "Weekly") {
    start = shift(today, -((d.getDay() + 6) % 7) + offset * 7);
    end = shift(start, 7);
  } else {
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    start = dateKey(d);
    end = nextMonth(start);
  }
  const entries = state.entries.filter((e) => e.date >= start && e.date < end);
  const tree = categoryTree(entries);
  const upcoming = billsThrough(state, shift(end, -1)).filter(
    (b) => b.date >= start && !paid(state, b),
  );
  const plan = dashboard(state);
  return (
    <Page title="Summary">
      <Choices
        items={["Weekly", "Monthly"]}
        value={period}
        onChange={(p) => {
          setPeriod(p);
          setOffset(0);
        }}
      />
      <View style={ui.row}>
        <Action label="Previous" onPress={() => setOffset(offset - 1)} />
        <Action label="Current" onPress={() => setOffset(0)} />
        <Action label="Next" onPress={() => setOffset(offset + 1)} />
      </View>
      <Label>
        {start} – {shift(end, -1)}
      </Label>
      <Card>
        <Note>ACTUAL SPENDING</Note>
        <Text style={ui.title}>{peso(tree.amount)}</Text>
      </Card>
      <Label>Spending by category</Label>
      {!tree.children.length && <Note>No expenses in this period.</Note>}
      {tree.children.map((c) => (
        <Card key={c.name}>
          <Action
            label={c.name + "   " + peso(c.amount)}
            onPress={() => setExpanded(expanded === c.name ? "" : c.name)}
          />
          {expanded === c.name &&
            c.children.map((l) => (
              <Note key={l.name}>
                {l.name} {peso(l.amount)}
              </Note>
            ))}
        </Card>
      ))}
      <Label>Upcoming in this period</Label>
      {!upcoming.length && (
        <Note>No outstanding commitments in this period.</Note>
      )}
      {upcoming.map((b) => (
        <Note key={b.id}>
          {b.date} · {b.name} ·{" "}
          {b.kind === "Renewal" ? "Renewal reminder" : peso(b.amount)}
        </Note>
      ))}
      <Label>Current cycle · category balances</Label>
      {Object.entries(plan.available).map(([key, value]) => (
        <Note key={key}>
          {key} {peso(value)} remaining
        </Note>
      ))}
      <Action
        label="See transactions"
        onPress={() => router.push("/transactions")}
      />
    </Page>
  );
}
