"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Logo";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";
const labelClass = "grid gap-2 text-[13px] font-bold text-[#e8e2f5]";

export default function ForgotPasswordPage() {
  const { user, loading, requestPasswordReset } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!emailPattern.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSuccess("If an account exists for this email, a password reset link is on its way.");
    } catch (submitError) {
      setError(submitError.message || "We couldn't send the reset link. Please try again.");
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
          <h2 className="mb-2 text-[32px] tracking-[-.05em]">Reset your password</h2>
          <p className="mb-6.5 text-[13px] leading-6 text-[var(--muted)]">Enter your email and we’ll send you a reset link.</p>
          {error && <div className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">{error}</div>}
          {success && <div className="mb-4 rounded-[11px] border border-[rgba(52,211,153,.28)] bg-[rgba(52,211,153,.09)] px-3.5 py-3 text-[13px] leading-5 text-[#b8f5dc]" role="status">{success}</div>}
          <div className="grid gap-4.25">
            <label className={labelClass} htmlFor="email">Email address
              <input className={inputClass} id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); setSuccess(""); }} required />
            </label>
            <button className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
              {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />}
              {submitting ? "Please wait…" : "Send reset link"}
            </button>
          </div>
          <div className="mt-5.75 text-center text-[13px] text-[var(--muted)]"><Link className="font-extrabold text-[#ff8cad]" href="/login">Back to sign in</Link></div>
        </form>
      </section>
    </main>
  );
}
