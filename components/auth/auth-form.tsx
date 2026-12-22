"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { signIn, signUp } from "@/lib/auth/auth-client";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";

type AuthFormProps = {
  mode: "login" | "register";
  nextPath: string;
};

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const destination = safeRedirectPath(nextPath, "/");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (registering && password !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Use a password with at least 8 characters.");
      return;
    }

    setPending(true);
    try {
      const result = registering
        ? await signUp.email({ name: name.trim(), email: email.trim(), password, callbackURL: destination })
        : await signIn.email({ email: email.trim(), password, callbackURL: destination });

      if (result.error) {
        setErrorMessage(result.error.message || "We could not complete that request. Please try again.");
        return;
      }
      setSuccessMessage(registering ? "Account created. Taking you to the marketplace…" : "Signed in. Taking you back…");
      window.location.assign(destination);
    } catch {
      setErrorMessage("We could not connect right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <Link href="/" className="auth-brand" aria-label="EMAS home">
        <span className="brand__mark">E</span><strong>EMAS</strong>
      </Link>
      <p className="eyebrow">Uganda’s mobility marketplace</p>
      <h1 id="auth-title">{registering ? "Join EMAS" : "Welcome back"}</h1>
      <p className="auth-intro">{registering ? "Create an account to connect with the marketplace." : "Sign in to continue to the EMAS marketplace."}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {registering && <label>Full name<input autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password
          <span className="password-field">
            <input type={showPassword ? "text" : "password"} autoComplete={registering ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>
        {registering && <label>Confirm password<input type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>}
        {!registering && <Link className="forgot-link" href="/forgot-password">Forgot password?</Link>}
        {errorMessage && <p className="auth-message auth-message--error" role="alert">{errorMessage}</p>}
        {successMessage && <p className="auth-message auth-message--success" role="status">{successMessage}</p>}
        <button className="button button--primary auth-submit" type="submit" disabled={pending}>
          {pending && <LoaderCircle aria-hidden="true" size={17} className="spin" />}
          {pending ? "Please wait…" : registering ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        {registering ? "Already have an account? " : "New to EMAS? "}
        <Link href={registering ? `/login?next=${encodeURIComponent(destination)}` : `/register?next=${encodeURIComponent(destination)}`}>
          {registering ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
