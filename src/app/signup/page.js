"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Logo";
import supabase from "@/lib/supabaseClient";

const usernamePattern = /^[a-z0-9_]{3,20}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRules = [
  { label: "At least 8 characters", test: (password) => password.length >= 8 },
  { label: "One uppercase letter", test: (password) => /[A-Z]/.test(password) },
  { label: "One number", test: (password) => /\d/.test(password) },
  { label: "One special character", test: (password) => /[^A-Za-z0-9]/.test(password) },
];
const inputBase = "min-h-[46px] w-full rounded-[11px] border bg-[rgba(8,4,18,.38)] px-[13px] text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:ring-[3px]";
const inputNeutral = "border-[var(--line)] focus:border-[rgba(240,68,127,.72)] focus:ring-[rgba(240,68,127,.12)]";
const inputValid = "border-[#34d399] focus:border-[#34d399] focus:ring-[rgba(52,211,153,.18)]";
const inputInvalid = "border-[#fb7185] focus:border-[#fb7185] focus:ring-[rgba(251,113,133,.18)]";
const inputClass = `${inputBase} ${inputNeutral}`;
const labelClass = "grid gap-2 text-[13px] font-bold text-[#e8e2f5]";
const emptyValues = { username: "", email: "", password: "", confirm: "" };

// Asks the public.profiles table whether a username is taken.
// Logged-out visitors can read ONLY profiles.username (column-level grant),
// so always select that column by name, never "*" or "email".
async function isUsernameAvailable(username) {
  const { data, error } = await supabase
    .from("profiles")
    .select("username")
    .eq("username", username)
    .maybeSingle();
  if (error) throw error;
  return data === null;
}

function validateSignup(values) {
  const errors = {};
  const username = values.username.trim();
  const email = values.email.trim();

  if (!username) errors.username = "Username is required.";
  else if (!usernamePattern.test(username)) errors.username = "Use 3–20 lowercase letters, numbers, or underscores.";

  if (!email) errors.email = "Email address is required.";
  else if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Password is required.";
  else {
    const failedRule = passwordRules.find((rule) => !rule.test(values.password));
    if (failedRule) errors.password = `Password needs ${failedRule.label.toLowerCase()}.`;
  }

  if (!values.confirm) errors.confirm = "Please confirm your password.";
  else if (values.password !== values.confirm) errors.confirm = "Your passwords do not match.";

  return errors;
}

export default function SignupPage() {
  const { user, loading, signup } = useAuth();
  const router = useRouter();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [sentTo, setSentTo] = useState("");
  // Result of the last completed availability check, tagged with the username it was for
  const [checkResult, setCheckResult] = useState({ username: "", status: "idle" });

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  // Status shown to the user, DERIVED from the current input and the last completed check.
  // idle | invalid | checking | available | taken | error
  // Because a result only counts when it was for the username currently typed, a stale
  // result can never be shown, and no state has to be set synchronously inside an effect.
  const usernameStatus = !values.username
    ? "idle"
    : !usernamePattern.test(values.username)
      ? "invalid"
      : checkResult.username === values.username
        ? checkResult.status
        : "checking";

  // Debounced username availability check (runs 500ms after typing stops)
  useEffect(() => {
    const username = values.username;
    if (!username || !usernamePattern.test(username)) return;

    // The cleanup flips `cancelled` and clears the timer whenever the username
    // changes, so late responses for older input are discarded.
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const available = await isUsernameAvailable(username);
        if (!cancelled) setCheckResult({ username, status: available ? "available" : "taken" });
      } catch (error) {
        console.error("Username check failed.", error);
        if (!cancelled) setCheckResult({ username, status: "error" });
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [values.username]);

  function update(event) {
    const { name, value } = event.target;
    const nextValues = {
      ...values,
      [name]: name === "username" ? value.toLowerCase().replace(/[^a-z0-9_]/g, "") : value,
    };
    setValues(nextValues);
    setRequestError("");
    if (submitted || touched[name]) setErrors(validateSignup(nextValues));
  }

  function blurField(field) {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validateSignup(values));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    setRequestError("");

    const validationErrors = validateSignup(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    if (usernameStatus === "taken") return;

    setSubmitting(true);
    try {
      // Re-check on submit: the debounced check may be stale, still waiting, or have failed
      const available = await isUsernameAvailable(values.username);
      if (!available) {
        setCheckResult({ username: values.username, status: "taken" });
        return;
      }

      await signup({
        username: values.username,
        email: values.email,
        password: values.password,
      });
      setSentTo(values.email.trim().toLowerCase());
    } catch (submitError) {
      setRequestError(submitError.message || "We couldn't create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function closeConfirmation() {
    setSentTo("");
    setValues(emptyValues);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setCheckResult({ username: "", status: "idle" });
  }

  function fieldError(field) {
    return submitted || touched[field] ? errors[field] : "";
  }

  function getUsernameMessage() {
    const formError = fieldError("username");
    if (formError) return { text: formError, className: "text-[#ff9caf]", urgent: true };
    if (usernameStatus === "checking") return { text: "Checking availability…", className: "text-[var(--muted)]" };
    if (usernameStatus === "available") return { text: "✓ Username is available.", className: "text-[var(--green)]" };
    if (usernameStatus === "taken") return { text: "That username is already taken.", className: "text-[#ff9caf]", urgent: true };
    if (usernameStatus === "invalid") return { text: "At least 3 characters.", className: "text-[var(--muted)]" };
    if (usernameStatus === "error") return { text: "Couldn't check availability right now. We'll confirm when you submit.", className: "text-[#fbbf24]" };
    return null;
  }

  const usernameMessage = getUsernameMessage();

  // Green border = confirmed available. Red border = taken or badly formatted.
  const usernameInputState =
    usernameStatus === "available"
      ? inputValid
      : usernameStatus === "taken" || fieldError("username")
        ? inputInvalid
        : inputNeutral;

  return (
    <main className="grid min-h-screen grid-cols-1 min-[900px]:grid-cols-2">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,rgba(139,63,240,.13),rgba(18,10,36,.1))] px-[clamp(28px,6vw,90px)] py-[38px] max-[900px]:min-h-[280px] max-[900px]:p-6">
        <Logo />
        <div className="relative z-10 my-auto max-w-[500px] max-[900px]:mt-[45px] max-[900px]:mb-[10px]">
          <span className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad]">Trade with intention</span>
          <h1 className="my-5 text-[clamp(40px,5vw,64px)] leading-[.99] tracking-[-.06em] max-[900px]:text-[42px]">Your forex edge, <span className="font-serif font-normal italic text-[#ff85aa]">in focus.</span></h1>
          <p className="leading-[1.7] text-[var(--muted)]">Thoughtful signals and a connected journal to help you stay closer to your process.</p>
        </div>
        <Link href="/" className="text-xs text-[var(--muted)] max-[900px]:hidden">← Back to FIS Trader</Link>
      </section>

      <section className="grid place-items-center px-6 py-9 max-[900px]:px-[22px] max-[900px]:pt-10 max-[900px]:pb-[54px]">
        <form className="w-full max-w-[460px] rounded-[20px] border border-[var(--line)] bg-[rgba(26,16,51,.74)] p-6 shadow-[0_20px_70px_rgba(0,0,0,.22)] sm:p-8" onSubmit={submit} noValidate>
          <h2 className="mb-2 text-[32px] tracking-[-.05em]">Create your account</h2>
          <p className="mb-[26px] text-[13px] leading-6 text-[var(--muted)]">Create your FIS Trader account to get started.</p>
          {requestError && <div className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">{requestError}</div>}

          <div className="grid gap-x-4 gap-y-[18px] sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`} htmlFor="username">
              Username
              <span className="relative block">
                <span className="absolute inset-y-0 left-3.5 flex items-center text-[13px] text-[var(--muted)]" aria-hidden="true">@</span>
                <input
                  className={`${inputBase} ${usernameInputState} pl-8`}
                  id="username"
                  name="username"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck="false"
                  minLength={3}
                  maxLength={20}
                  pattern="[a-z0-9_]{3,20}"
                  placeholder="yourname"
                  value={values.username}
                  onChange={update}
                  onBlur={() => blurField("username")}
                  required
                  aria-invalid={Boolean(fieldError("username")) || usernameStatus === "taken"}
                  aria-describedby={usernameMessage ? "username-status" : undefined}
                />
              </span>
              {usernameMessage && <span className={`text-[11px] font-medium ${usernameMessage.className}`} id="username-status" role={usernameMessage.urgent ? "alert" : "status"}>{usernameMessage.text}</span>}
            </label>

            <label className={`${labelClass} sm:col-span-2`} htmlFor="email">
              Email address
              <input
                className={inputClass}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={update}
                onBlur={() => blurField("email")}
                required
                aria-invalid={Boolean(fieldError("email"))}
                aria-describedby={fieldError("email") ? "email-error" : undefined}
              />
              {fieldError("email") && <span className="text-[11px] font-medium text-[#ff9caf]" id="email-error" role="alert">{fieldError("email")}</span>}
            </label>

            <label className={labelClass} htmlFor="password">
              Password
              <span className="relative block">
                <input
                  className={`${inputClass} pr-[58px]`}
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={values.password}
                  onChange={update}
                  onBlur={() => blurField("password")}
                  required
                  aria-invalid={Boolean(fieldError("password"))}
                  aria-describedby={fieldError("password") ? "password-error" : "password-rules"}
                />
                <button className="absolute inset-y-0 right-3 my-auto h-8 rounded px-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={`${showPassword ? "Hide" : "Show"} password`}>{showPassword ? "Hide" : "Show"}</button>
              </span>
              {fieldError("password") && <span className="text-[11px] font-medium text-[#ff9caf]" id="password-error" role="alert">{fieldError("password")}</span>}
            </label>

            <label className={labelClass} htmlFor="confirm">
              Confirm password
              <span className="relative block">
                <input
                  className={`${inputClass} pr-[58px]`}
                  id="confirm"
                  name="confirm"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={values.confirm}
                  onChange={update}
                  onBlur={() => blurField("confirm")}
                  required
                  aria-invalid={Boolean(fieldError("confirm"))}
                  aria-describedby={fieldError("confirm") ? "confirm-error" : undefined}
                />
                <button className="absolute inset-y-0 right-3 my-auto h-8 rounded px-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]" type="button" onClick={() => setShowConfirm((visible) => !visible)} aria-label={`${showConfirm ? "Hide" : "Show"} confirm password`}>{showConfirm ? "Hide" : "Show"}</button>
              </span>
              {fieldError("confirm") && <span className="text-[11px] font-medium text-[#ff9caf]" id="confirm-error" role="alert">{fieldError("confirm")}</span>}
            </label>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[10px] text-[var(--muted)] sm:col-span-2" id="password-rules" aria-label="Password requirements">
              {passwordRules.map((rule) => {
                const passed = rule.test(values.password);
                return <span className={passed ? "text-[var(--green)]" : ""} key={rule.label}>{passed ? "✓" : "○"} {rule.label}</span>;
              })}
            </div>

            <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-[18px] font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2" type="submit" disabled={submitting}>
              {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />}
              {submitting ? "Please wait…" : "Create account"}
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[var(--muted)]" aria-hidden="true"><span className="h-px flex-1 bg-[var(--line)]" /> or continue with <span className="h-px flex-1 bg-[var(--line)]" /></div>
          <div className="grid grid-cols-2 gap-3">
            <button className="min-h-10 rounded-[11px] border border-[var(--line)] bg-white/[.025] text-[12px] font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-70" type="button" disabled aria-label="Google sign-in, coming soon">G&nbsp; Google</button>
            <button className="min-h-10 rounded-[11px] border border-[var(--line)] bg-white/[.025] text-[12px] font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-70" type="button" disabled aria-label="X sign-in, coming soon">X&nbsp; Continue with X</button>
          </div>
          <div className="mt-[23px] text-center text-[13px] text-[var(--muted)]">Already have an account? <Link className="font-extrabold text-[#ff8cad]" href="/login">Log in</Link></div>
        </form>
      </section>

      {sentTo && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#080412]/80 p-4 backdrop-blur-sm">
          <section className="w-full max-w-[420px] rounded-[20px] border border-[var(--line)] bg-[#1a1033] p-7 shadow-[0_24px_90px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="sent-title">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-[rgba(52,211,153,.13)] text-xl text-[var(--green)]" aria-hidden="true">✉</div>
            <h2 className="mb-2 text-[25px] tracking-[-.04em]" id="sent-title">Confirm your email address</h2>
            <p className="mb-6 text-[13px] leading-6 text-[var(--muted)]">A confirmation link has been sent to <strong className="break-all text-[var(--text)]">{sentTo}</strong>. Open your inbox and click the link to complete your sign-up.</p>
            <button className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--gradient)] px-4 font-bold hover:brightness-110" type="button" onClick={closeConfirmation}>OK</button>
          </section>
        </div>
      )}
    </main>
  );
}