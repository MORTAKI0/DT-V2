"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { AuthFormState } from "../../lib/auth-form-state";
import { initialAuthFormState } from "../../lib/auth-form-state";
import {
  signInWithPassword,
  signUpWithPassword,
} from "../../actions/auth";

type AuthMode = "login" | "signup";

type AuthFormProps = Readonly<{
  mode: AuthMode;
  nextPath: string | null;
}>;

function normalizeAuthFormState(state: AuthFormState | null | undefined): AuthFormState {
  return {
    status: state?.status ?? initialAuthFormState.status,
    message: state?.message ?? initialAuthFormState.message,
    fieldErrors: state?.fieldErrors ?? initialAuthFormState.fieldErrors,
  };
}

function buildAuthHref(pathname: "/auth/login" | "/auth/signup", nextPath: string | null) {
  if (!nextPath) {
    return pathname;
  }

  return `${pathname}?next=${encodeURIComponent(nextPath)}`;
}

function FieldError({
  error,
  id,
}: Readonly<{
  error: string | undefined;
  id: string;
}>) {
  if (!error) {
    return null;
  }

  return (
    <p id={id} className="mt-2 text-sm text-danger">
      {error}
    </p>
  );
}

function MessageBanner({ state }: Readonly<{ state: AuthFormState }>) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  const toneClass =
    state.status === "success"
      ? "border-accent/30 bg-accent/10 text-text-primary"
      : "border-danger/40 bg-danger/10 text-danger";

  return (
    <div
      aria-live="polite"
      className={`rounded-control border px-4 py-3 text-sm leading-6 ${toneClass}`}
    >
      {state.message}
    </div>
  );
}

export default function AuthForm({ mode, nextPath }: AuthFormProps) {
  const action = mode === "login" ? signInWithPassword : signUpWithPassword;
  const [state, formAction, pending] = useActionState(action, initialAuthFormState);
  const formState = normalizeAuthFormState(state);
  const fieldErrors = formState?.fieldErrors ?? {};
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={nextPath ?? ""} />

      <div>
        <label
          htmlFor={`${mode}-email`}
          className="text-xs font-mono uppercase tracking-[0.22em] text-text-muted"
        >
          Email
        </label>
        <input
          id={`${mode}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={fieldErrors.email ? "true" : "false"}
          aria-describedby={fieldErrors.email ? `${mode}-email-error` : undefined}
          className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
        />
        <FieldError error={fieldErrors.email} id={`${mode}-email-error`} />
      </div>

      <div>
        <label
          htmlFor={`${mode}-password`}
          className="text-xs font-mono uppercase tracking-[0.22em] text-text-muted"
        >
          Password
        </label>
        <input
          id={`${mode}-password`}
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "At least 8 characters" : "Enter your password"}
          aria-invalid={fieldErrors.password ? "true" : "false"}
          aria-describedby={fieldErrors.password ? `${mode}-password-error` : undefined}
          className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
        />
        <FieldError error={fieldErrors.password} id={`${mode}-password-error`} />
      </div>

      {isSignup ? (
        <div>
          <label
            htmlFor="signup-confirm-password"
            className="text-xs font-mono uppercase tracking-[0.22em] text-text-muted"
          >
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            aria-invalid={fieldErrors.confirmPassword ? "true" : "false"}
            aria-describedby={
              fieldErrors.confirmPassword ? "signup-confirm-password-error" : undefined
            }
            className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
          />
          <FieldError error={fieldErrors.confirmPassword} id="signup-confirm-password-error" />
        </div>
      ) : null}

      <MessageBanner state={formState} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-pill bg-accent px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending
          ? isSignup
            ? "Creating account..."
            : "Signing in..."
          : isSignup
            ? "Create account"
            : "Sign in"}
      </button>

      <p className="text-sm leading-6 text-text-secondary">
        {isSignup ? "Already have an account? " : "Need an account? "}
        <Link
          href={buildAuthHref(isSignup ? "/auth/login" : "/auth/signup", nextPath)}
          className="font-medium text-text-primary underline decoration-border underline-offset-4 transition-colors hover:text-accent"
        >
          {isSignup ? "Sign in" : "Create one"}
        </Link>
      </p>
    </form>
  );
}
