"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getPostAuthRedirect } from "../lib/auth";
import type { AuthField, AuthFormState } from "../lib/auth-form-state";
import { initialAuthFormState } from "../lib/auth-form-state";
import { createClient } from "../lib/supabase/server";

const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim(),
  password: z.string().trim().min(1, "Password is required."),
  next: z.string().optional(),
});

const signupSchema = z
  .object({
    email: z.email("Enter a valid email address.").trim(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    next: z.string().optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

function getFieldErrors(error: z.ZodError): Partial<Record<AuthField, string>> {
  const fieldErrors: Partial<Record<AuthField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (
      (field === "email" ||
        field === "password" ||
        field === "confirmPassword") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}

function mapAuthError(message: string | undefined) {
  if (!message) {
    return "Authentication failed. Please try again.";
  }

  const normalized = message.toLowerCase();

  if (
    normalized.includes("invalid login credentials") ||
    normalized.includes("invalid credentials")
  ) {
    return "Invalid email or password.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Check your email and confirm your address before signing in.";
  }

  if (normalized.includes("user already registered")) {
    return "An account with this email already exists. Sign in instead.";
  }

  return message;
}

export async function signInWithPassword(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter your email and password to continue.",
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const { email, password, next } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      status: "error",
      message: mapAuthError(error.message),
      fieldErrors: {},
    };
  }

  redirect(getPostAuthRedirect(next));
}

export async function signUpWithPassword(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    next: formData.get("next"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Fix the highlighted fields and try again.",
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  const { email, password, next } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return {
      status: "error",
      message: mapAuthError(error.message),
      fieldErrors: {},
    };
  }

  if (data.session) {
    redirect(getPostAuthRedirect(next));
  }

  return {
    status: "success",
    message:
      "Account created. Check your email for the confirmation link before signing in.",
    fieldErrors: {},
  };
}
