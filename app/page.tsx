"use client";

import { useEffect, useState } from "react";
import Onboarding from "@/components/Onboarding";
import Workspace from "@/components/Workspace";
import { getCreds, clearCreds, setCreds } from "@/lib/storage";
import type { Creds } from "@/lib/types";

export default function Page() {
  const [creds, setCredsState] = useState<Creds | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCredsState(getCreds());
    setHydrated(true);
  }, []);

  function handleConnect(c: Creds) {
    setCreds(c);
    setCredsState(c);
  }

  function handleDisconnect() {
    clearCreds();
    setCredsState(null);
  }

  function handleChangeProvider() {
    clearCreds();
    setCredsState(null);
  }

  if (!hydrated) return null;

  if (!creds) {
    return <Onboarding onConnect={handleConnect} />;
  }

  return (
    <Workspace
      creds={creds}
      onDisconnect={handleDisconnect}
      onChangeProvider={handleChangeProvider}
    />
  );
}
