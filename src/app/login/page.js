"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Logo";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";
const labelClass = "text-[13px] font-bold text-[#e8e2f5]";

function getEmailError(email) {
  if (!email.trim()) return "Email address is required.";
  if (!emailPattern.test(email.trim())) return "Enter a valid email address.";
  return "";
}

function getPasswordError(password) {
  return password ? "" : "Password is required.";
}

function LoginForm() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmedEmail = searchParams.get("confirmed") || "";
  const [email, setEmail] = useState(confirmedEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && !confirmedEmail) router.replace("/dashboard");
  }, [loading, user, confirmedEmail, router]);

  function updateEmail(value) {
    setEmail(value);
    setRequestError("");
    if (touched.email || submitted) {
      setErrors((current) => ({ ...current, email: getEmailError(value) }));
    }
  }

  function updatePassword(value) {
    setPassword(value);
    setRequestError("");
    if (touched.password || submitted) {
      setErrors((current) => ({ ...current, password: getPasswordError(value) }));
    }
  }

  function blurField(field) {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({
      ...current,
      [field]: field === "email" ? getEmailError(email) : getPasswordError(password),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    setRequestError("");
    const loginEmail = email;
    const nextErrors = {
      email: getEmailError(loginEmail),
      password: getPasswordError(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      await login(loginEmail, password);
      router.replace("/dashboard");
    } catch (submitError) {
      setRequestError(submitError.message || "We couldn't sign you in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-1 min-[900px]:grid-cols-2">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,rgba(139,63,240,.13),rgba(18,10,36,.1))] px-[clamp(28px,6vw,90px)] py-9.5 max-[900px]:min-h-70 max-[900px]:p-6">
        <Logo />
        <div className="relative z-10 my-auto max-w-125 max-[900px]:mt-11.25 max-[900px]:mb-2.5">
          <span className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad]">Trade with intention</span>
          <h1 className="my-5 text-[clamp(40px,5vw,64px)] leading-[.99] tracking-[-.06em] max-[900px]:text-[42px]">Your forex edge, <span className="font-serif font-normal italic text-[#ff85aa]">in focus.</span></h1>
          <p className="leading-[1.7] text-[var(--muted)]">Thoughtful signals and a connected journal to help you stay closer to your process.</p>
        </div>
        <Link href="/" className="text-xs text-[var(--muted)] max-[900px]:hidden">← Back to FIS Trader</Link>
      </section>

      <section className="grid place-items-center px-6 py-9 max-[900px]:px-5.5 max-[900px]:pt-10 max-[900px]:pb-13.5">
        <form className="w-full max-w-115 rounded-[20px] border border-[var(--line)] bg-[rgba(26,16,51,.74)] p-6 shadow-[0_20px_70px_rgba(0,0,0,.22)] sm:p-8" onSubmit={submit} noValidate>
          <h2 className="mb-2 text-[32px] tracking-[-.05em]">Welcome back</h2>
          <p className="mb-6.5 text-[13px] leading-6 text-[var(--muted)]">Sign in to continue to your trading space.</p>
          {requestError && <div className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">{requestError}</div>}

          <div className="grid gap-4.5">
            <div className="grid w-full gap-2">
              <label className={labelClass} htmlFor="email">Email address</label>
              <input
                className={inputClass}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => updateEmail(event.target.value)}
                onBlur={() => blurField("email")}
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && <span className="text-[11px] font-medium text-[#ff9caf]" id="email-error" role="alert">{errors.email}</span>}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <label className={labelClass} htmlFor="password">Password</label>
                <Link className="text-[12px] font-semibold text-[#ff8cad] hover:text-[#ffb0c6]" href="/forgot-password">Forgot password?</Link>
              </div>
              <span className="relative block">
                <input
                  className={`${inputClass} pr-14.5`}
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  onChange={(event) => updatePassword(event.target.value)}
                  onBlur={() => blurField("password")}
                  required
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                <button className="absolute inset-y-0 right-3 my-auto h-8 rounded px-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={`${showPassword ? "Hide" : "Show"} password`}>{showPassword ? "Hide" : "Show"}</button>
              </span>
              {errors.password && <span className="text-[11px] font-medium text-[#ff9caf]" id="password-error" role="alert">{errors.password}</span>}
            </div>

            <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
              {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />}
              {submitting ? "Please wait…" : "Log in"}
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[var(--muted)]" aria-hidden="true"><span className="h-px flex-1 bg-[var(--line)]" /> or continue with <span className="h-px flex-1 bg-[var(--line)]" /></div>
          <div className="grid grid-cols-2 gap-3">
            <button className="min-h-10 rounded-[11px] border border-[var(--line)] bg-white/[.025] text-[12px] font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-70" type="button" disabled aria-label="Google sign-in, coming soon">G&nbsp; Google</button>
            <button className="min-h-10 rounded-[11px] border border-[var(--line)] bg-white/[.025] text-[12px] font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-70" type="button" disabled aria-label="X sign-in, coming soon">X&nbsp; Continue with X</button>
          </div>
          <div className="mt-5.75 text-center text-[13px] text-[var(--muted)]">New to FIS Trader? <Link className="font-extrabold text-[#ff8cad]" href="/signup">Get started</Link></div>
        </form>
      </section>

      {confirmedEmail && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#080412]/80 p-4 backdrop-blur-sm">
          <section className="w-full max-w-105 rounded-[20px] border border-[var(--line)] bg-[#1a1033] p-7 shadow-[0_24px_90px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="confirmed-title">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-[rgba(52,211,153,.13)] text-xl text-[var(--green)]" aria-hidden="true">✓</div>
            <h2 className="mb-2 text-[25px] tracking-[-.04em]" id="confirmed-title">Email confirmed</h2>
            <p className="mb-6 text-[13px] leading-6 text-[var(--muted)]">Your email <strong className="break-all text-[var(--text)]">{confirmedEmail}</strong> has been confirmed. Continue to sign in.</p>
            <button className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--gradient)] px-4 font-bold hover:brightness-110" type="button" onClick={() => router.replace("/login")}>Continue to sign in</button>
          </section>
        </div>
      )}
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" aria-busy="true" />}><LoginForm /></Suspense>;
}
