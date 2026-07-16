"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/app/components/icons";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const isSignup = mode === "signup";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    window.setTimeout(() => router.push("/get-started"), 450);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {isSignup && (
        <div>
          <label className="auth-label" htmlFor="full-name">
            Full name
          </label>
          <div className="auth-input-wrap">
            <Icon name="user" className="auth-input-icon" />
            <input
              className="auth-input"
              id="full-name"
              name="full-name"
              autoComplete="name"
              placeholder="Alex Morgan"
              required
            />
          </div>
        </div>
      )}

      <div>
        <label className="auth-label" htmlFor="email">
          Email address
        </label>
        <div className="auth-input-wrap">
          <Icon name="mail" className="auth-input-icon" />
          <input
            className="auth-input"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            required
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="auth-label" htmlFor="password">
            Password
          </label>
          {!isSignup && (
            <button
              type="button"
              onClick={() =>
                setAuthNotice(
                  "Password recovery will be connected with the authentication service in the next build phase.",
                )
              }
              className="mb-2 text-[12px] font-semibold text-[#4557f6] hover:text-[#2f42dc]"
            >
              Forgot password?
            </button>
          )}
        </div>
        <div className="auth-input-wrap">
          <Icon name="lock" className="auth-input-icon" />
          <input
            className="auth-input pr-12"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder="At least 8 characters"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-0 grid h-full w-11 place-items-center text-[#667084] transition hover:text-[#4557f6]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <Icon name="eye" className="size-[18px]" />
          </button>
        </div>
        {isSignup && (
          <p className="mt-2 text-[12px] leading-5 text-[#667084]">
            Use 8 or more characters. This walkthrough does not store your
            credentials.
          </p>
        )}
      </div>

      <p
        className={`rounded-xl bg-[#f3f4ff] px-3 py-2.5 text-[11px] leading-5 text-[#5964a6] ${
          authNotice ? "block" : "hidden"
        }`}
        role="status"
        aria-live="polite"
      >
        {authNotice}
      </p>

      {isSignup && (
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-[#6d7688]">
          <input
            type="checkbox"
            required
            className="mt-0.5 size-4 rounded border-[#cdd2dd] accent-[#4557f6]"
          />
          <span>
            I agree to the prototype terms and understand this is a classroom
            walkthrough.
          </span>
        </label>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#4557f6] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(69,87,246,0.22)] transition hover:-translate-y-0.5 hover:bg-[#3548ed] disabled:pointer-events-none disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Loading test profile…
          </>
        ) : (
          <>
            {isSignup ? "Create walkthrough account" : "Sign in to classroom"}
            <Icon
              name="arrow-right"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </>
        )}
      </button>

      <div className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-[#e6e8ee]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#a1a7b3]">
          or
        </span>
        <span className="h-px flex-1 bg-[#e6e8ee]" />
      </div>

      <Link
        href="/get-started"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#dfe2e9] bg-white text-sm font-semibold text-[#354057] transition hover:border-[#c7ccd7] hover:bg-[#fafafa]"
      >
        <span className="grid size-6 place-items-center rounded-md bg-[#172033] text-[10px] font-bold text-white">
          AI
        </span>
        Continue with demo access
      </Link>
    </form>
  );
}
