"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action}>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state && (
        <p role="alert" className="alert">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-light">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
