import React, { useState } from "react";
import { usePlan } from "../store";
import { Page, Field, Action, Message, Card } from "../ui";
export default function Profile() {
  const { state, change } = usePlan();
  const [name, setName] = useState(state.name),
    [msg, setMsg] = useState("");
  return (
    <Page title="Profile">
      <Card>
        <Field
          label="Display name"
          value={name}
          onChange={setName}
          placeholder="Your first name"
          maxLength={40}
        />
        <Action
          label="Save profile"
          onPress={() => {
            change((s) => ({ ...s, name: name.trim() }));
            setMsg("Profile saved.");
          }}
        />
        <Message text={msg} />
      </Card>
    </Page>
  );
}
