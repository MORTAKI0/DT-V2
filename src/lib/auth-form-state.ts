export type AuthField = "email" | "password" | "confirmPassword";

export type AuthFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Partial<Record<AuthField, string>>;
};

export const initialAuthFormState: AuthFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};
