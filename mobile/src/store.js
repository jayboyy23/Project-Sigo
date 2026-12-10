import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Text } from "react-native";
import { dateKey, initial } from "./budget.mjs";

const Context = createContext(null);
const key = "sigo.plan.v1";
export const usePlan = () => useContext(Context);

export function PlanProvider({ children }) {
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [today, setToday] = useState(dateKey);
  const latest = useRef(null);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    const refreshDate = () => setToday(dateKey());
    const clock = setInterval(refreshDate, 30000);
    const subscription = AppState.addEventListener("change", refreshDate);
    return () => {
      clearInterval(clock);
      subscription.remove();
    };
  }, []);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!active) return;
        const saved = raw ? JSON.parse(raw) : initial();
        latest.current = saved;
        setState(saved);
      })
      .catch(() =>
        setError("Could not open saved data. Please reopen the app."),
      );
    return () => {
      active = false;
    };
  }, []);
  function change(transform) {
    const next = transform(latest.current);
    latest.current = next;
    setState(next);
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(key, JSON.stringify(next)))
      .then(() => setError(""))
      .catch(() =>
        setError("Saving failed. Check device storage before closing."),
      );
  }
  if (!state)
    return <Text style={{ padding: 32 }}>{error || "Opening Sigo…"}</Text>;
  return (
    <Context.Provider value={{ state, change, today }}>
      {error ? <Text accessibilityRole="alert">{error}</Text> : null}
      {children}
    </Context.Provider>
  );
}
