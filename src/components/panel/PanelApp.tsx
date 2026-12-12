"use client";

import { useAppState } from "../useAppState";
import { Dashboard } from "./Dashboard";
import { Onboarding } from "./Onboarding";
import { CorruptState, Loading } from "./States";

export function PanelApp() {
  const { result, update, reset } = useAppState();
  if (result.status === "loading") return <Loading />;
  if (result.status === "corrupt") return <CorruptState onReset={reset} />;
  if (result.status === "empty")
    return (
      <Onboarding
        onDone={(state) => {
          update(state);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  return <Dashboard state={result.state} update={update} />;
}
