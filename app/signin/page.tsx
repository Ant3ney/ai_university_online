import type { Metadata } from "next";
import { AuthForm } from "@/app/components/auth-form";
import { AuthShell } from "@/app/components/auth-shell";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your AI University classroom walkthrough.",
};

export default function SignInPage() {
  return (
    <AuthShell mode="signin">
      <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#4557f6]">
        Welcome back
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#172033] sm:text-[38px]">
        Return to your classroom.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[#747d8f]">
        Sign in to continue your current session and review upcoming work.
      </p>
      <AuthForm mode="signin" />
    </AuthShell>
  );
}
