import React, { useRef, useState } from "react";
import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Slider from "@react-native-community/slider";
import Svg, { Circle } from "react-native-svg";
import { usePlan } from "../store";
import {
  dashboard,
  peso,
  adjustSplit,
  days,
  dateKey,
  validDate,
  shift,
  divide,
} from "../budget.mjs";
import {
  Page,
  Card,
  Label,
  Note,
  Field,
  Action,
  Choices,
  Message,
  colors,
} from "../ui";
const shades = [colors.teal, colors.coral, colors.sand, colors.ink, "#82B8AC"];
function SplitChart({ split }) {
  let offset = 0;
  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={144} height={144} viewBox="0 0 120 120">
        {Object.entries(split).map(([key, value], i) => {
          const length = 2 * Math.PI * 47,
            start = offset;
          offset += value;
          return value > 0 ? (
            <Circle
              key={key}
              cx="60"
              cy="60"
              r="47"
              fill="none"
              stroke={shades[i]}
              strokeWidth={16}
              transform="rotate(-90 60 60)"
              strokeDasharray={[(length * value) / 100, length]}
              strokeDashoffset={(-length * start) / 100}
            />
          ) : null;
        })}
      </Svg>
    </View>
  );
}
export default function Budget() {
  const { state, change } = usePlan(),
    router = useRouter(),
    params = useLocalSearchParams();
  const [tab, setTab] = useState(params.tab || "General"),
    [date, setDate] = useState(state.due || shift(dateKey(), 7)),
    [msg, setMsg] = useState("");
  const [split, setSplit] = useState(state.split),
    [weights, setWeights] = useState(state.weights);
  const beforeDrag = useRef(state.split);
  const d = dashboard(state);
  function savePlan() {
    if (!validDate(date) || date <= dateKey() || date > shift(dateKey(), 366))
      return setMsg("Choose a next allowance date within the coming year.");
    if (!state.wallets.some((w) => !w.locked))
      return setMsg("Add an available wallet first.");
    change((s) => ({
      ...s,
      due: date,
      carriedSavings:
        s.due && s.due <= dateKey()
          ? dashboard(s).available.Savings
          : s.carriedSavings || 0,
      start: !s.start || s.due <= dateKey() ? dateKey() : s.start,
    }));
    setMsg("Allowance plan saved.");
  }
  return (
    <Page title="Budget Split">
      <Choices
        items={["General", "Weekly Schedule", "Allowance Plan"]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          setMsg("");
        }}
      />
      {tab === "Allowance Plan" && (
        <Card>
          <Label>Allowance plan</Label>
          <Note>
            Balances already recorded in available wallets fund this plan.
          </Note>
          <Label>Available wallet funds {peso(d.liquid)}</Label>
          <Note>Reserved bills {peso(d.reserved)}</Note>
          <Action
            label="Manage wallets"
            onPress={() => router.push("/wallets")}
          />
          <Field
            label="Next allowance (YYYY-MM-DD)"
            value={date}
            onChange={setDate}
          />
          <Action label="Save allowance date" onPress={savePlan} />
        </Card>
      )}
      {tab === "General" && (
        <Card>
          <Label>Category allocation · {peso(d.pool)}</Label>
          <SplitChart split={split} />
          <Note>
            Food, Transport and Personal fund daily spending. School and Savings
            have separate portions.
          </Note>
          {Object.keys(split).map((k, i) => (
            <View key={k}>
              <Text>
                {k} {split[k]}% ·{" "}
                {peso(divide(d.pool, Object.values(split))[i])}
              </Text>
              <Slider
                accessibilityLabel={k + " share"}
                minimumValue={0}
                maximumValue={100}
                step={1}
                value={split[k]}
                minimumTrackTintColor={shades[i]}
                onSlidingStart={() => {
                  beforeDrag.current = split;
                }}
                onValueChange={(v) =>
                  setSplit(adjustSplit(beforeDrag.current, k, Math.round(v)))
                }
              />
            </View>
          ))}
          <Note>
            Saving recalculates the current cycle’s category targets. Recorded
            purchases stay in their original categories.
          </Note>
          <Action
            label="Save category split"
            onPress={() => {
              change((s) => ({ ...s, split }));
              setMsg("Category split saved.");
            }}
          />
        </Card>
      )}
      {tab === "Weekly Schedule" && (
        <Card>
          <Label>Daily spending weights</Label>
          <Note>
            A day with two shares gets twice as much as a day with one.
          </Note>
          {days.map((day, i) => (
            <View key={day}>
              <Text>
                {day} {weights[i]} shares
              </Text>
              <Slider
                accessibilityLabel={day + " shares"}
                minimumValue={1}
                maximumValue={5}
                step={1}
                value={weights[i]}
                minimumTrackTintColor={colors.teal}
                onValueChange={(v) =>
                  setWeights((old) =>
                    old.map((n, j) => (j === i ? Math.round(v) : n)),
                  )
                }
              />
            </View>
          ))}
          <Action
            label="Save weekly schedule"
            onPress={() => {
              change((s) => ({ ...s, weights }));
              setMsg("Weekly schedule saved.");
            }}
          />
        </Card>
      )}
      <Message text={msg} />
    </Page>
  );
}
