"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signInWithGoogle() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const requestedNext = searchParams.get("next");
      const nextPath = requestedNext === "/stores/new" ? "/stores/new" : "/profile";
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
      }
    } catch {
      setError("Google OAuth ҳоло дастрас нест. Танзимоти Google дар Supabase-ро санҷед.");
      setLoading(false);
    }
  }

  return (
    <div className="auth-form">
      <button className="google-button" disabled={loading} onClick={signInWithGoogle} type="button">
        <span aria-hidden="true">G</span> {loading ? "Ба Google пайваст шуда истодааст..." : "Идома бо Google"}
      </button>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      <p className="auth-legal">Барои воридшавӣ танҳо Google истифода мешавад. Рақами телефон ва маълумоти шахсии шумо бе иҷозат оммавӣ намешавад.</p>
    </div>
  );
}
