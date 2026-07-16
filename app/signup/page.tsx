import type { Metadata } from "next";
import { AuthForm } from "@/app/components/auth-form";
import { AuthShell } from "@/app/components/auth-shell";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create an account to explore the AI University classroom.",
};

export default function SignUpPage() {
  return (
    <AuthShell mode="signup">
      <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#4557f6]">
        Explore the walkthrough
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#172033] sm:text-[38px]">
        Enter your first classroom.
      </h1>
      <p className="mt-3 text-sm leading-6 text-[#747d8f]">
        Create a prototype account and see how a complete AIU course comes
        together.
      </p>
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
