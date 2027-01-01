"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });

      if (authError) {
        setError(authError.message);
      } else {
        setStep("code");
        setMessage("Рамзи тасдиқ ба почтаи электронӣ фиристода шуд. Почтаро санҷед.");
      }
    } catch {
      setError("Пайвастшавӣ ба Supabase танзим нашудааст. Маълумоти муҳитро санҷед.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: code.trim(),
        type: "email",
      });

      if (authError) {
        setError(authError.message);
      } else {
        router.replace("/profile");
        router.refresh();
      }
    } catch {
      setError("Код тасдиқ нашуд. Танзимоти Supabase-ро санҷед.");
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
        },
      });

      if (authError) setError(authError.message);
    } catch {
      setError("Google OAuth ҳоло танзим нашудааст ё пайвастшавӣ дастрас нест.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-form">
      {step === "email" ? (
        <form onSubmit={sendCode} className="auth-form__fields">
          <label htmlFor="auth-email">Почтаи электронӣ</label>
          <input
            autoComplete="email"
            id="auth-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            required
            type="email"
            value={email}
          />
          <button className="button button--green" disabled={loading} type="submit">
            {loading ? "Интизор шавед..." : "Фиристодани рамз"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="auth-form__fields">
          <label htmlFor="auth-code">Рамзи тасдиқ</label>
          <input
            autoComplete="one-time-code"
            id="auth-code"
            inputMode="numeric"
            maxLength={8}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Рамзи аз почта гирифташуда"
            required
            value={code}
          />
          <button className="button button--green" disabled={loading} type="submit">
            {loading ? "Санҷида мешавад..." : "Тасдиқ ва воридшавӣ"}
          </button>
          <button className="auth-form__text-button" onClick={() => setStep("email")} type="button">
            Иваз кардани почта
          </button>
        </form>
      )}

      <div className="auth-form__separator"><span>ё</span></div>
      <button className="google-button" disabled={loading} onClick={signInWithGoogle} type="button">
        <span aria-hidden="true">G</span> Идома бо Google
      </button>
      {message ? <p className="auth-message" role="status">{message}</p> : null}
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <p className="auth-legal">Бо идома додан, шумо ба шартҳои истифода ва сиёсати махфият розӣ мешавед.</p>
    </div>
  );
}
