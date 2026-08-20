"use client";

import { useRouter } from "next/navigation";
import Nav from "@/components/Nav";
import WizardShell from "@/components/wizard/WizardShell";

export default function CreatePage() {
  const router = useRouter();
  return (
    <>
      <Nav mode="wizard" onExit={() => router.push("/")} />
      <WizardShell />
    </>
  );
}
