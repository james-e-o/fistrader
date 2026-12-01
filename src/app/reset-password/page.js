"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Logo";

const passwordRules = [
  { label: "At least 8 characters", test: (password) => password.length >= 8 },
  { label: "One uppercase letter", test: (password) => /[A-Z]/.test(password) },
  { label: "One number", test: (password) => /\d/.test(password) },
  { label: "One special character", test: (password) => /[^A-Za-z0-9]/.test(password) },
];
const inputClass = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";
const labelClass = "grid gap-2 text-[13px] font-bold text-[#e8e2f5]";

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!passwordRules.every((rule) => rule.test(password))) {
      setError("Your password must meet all four requirements.");
      return;
    }
    if (password !== confirm) {
      setError("Your passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      router.replace("/dashboard");
    } catch (submitError) {
      setError(submitError.message || "We couldn't update your password. Open the reset link again and try once more.");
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
          <h2 className="mb-2 text-[32px] tracking-[-.05em]">Choose a new password</h2>
          <p className="mb-6.5 text-[13px] leading-6 text-[var(--muted)]">Use a new password you haven’t used before.</p>
          {error && <div className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">{error}</div>}

          <div className="grid gap-4.25 sm:grid-cols-2">
            <label className={labelClass} htmlFor="password">Password
              <span className="relative block">
                <input className={`${inputClass} pr-14.5`} id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                <button className="absolute inset-y-0 right-3 my-auto h-8 rounded px-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={`${showPassword ? "Hide" : "Show"} password`}>{showPassword ? "Hide" : "Show"}</button>
              </span>
            </label>
            <label className={labelClass} htmlFor="confirm">Confirm password
              <span className="relative block">
                <input className={`${inputClass} pr-14.5`} id="confirm" name="confirm" type={showConfirm ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required />
                <button className="absolute inset-y-0 right-3 my-auto h-8 rounded px-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]" type="button" onClick={() => setShowConfirm((visible) => !visible)} aria-label={`${showConfirm ? "Hide" : "Show"} confirm password`}>{showConfirm ? "Hide" : "Show"}</button>
              </span>
            </label>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[10px] text-[var(--muted)] sm:col-span-2">
              {passwordRules.map((rule) => {
                const passed = rule.test(password);
                return <span className={passed ? "text-[var(--green)]" : ""} key={rule.label}>{passed ? "✓" : "○"} {rule.label}</span>;
              })}
            </div>
            <button className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2" type="submit" disabled={submitting}>
              {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />}
              {submitting ? "Please wait…" : "Update password"}
            </button>
          </div>
          <div className="mt-5.75 text-center text-[13px] text-[var(--muted)]"><Link className="font-extrabold text-[#ff8cad]" href="/login">Back to sign in</Link></div>
        </form>
      </section>
    </main>
  );
}
