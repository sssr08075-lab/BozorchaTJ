import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null, origin: string) {
  if (!value) return "/profile";

  try {
    const target = new URL(value, origin);
    if (target.origin !== origin || !value.startsWith("/") || value.startsWith("//")) {
      return "/profile";
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/profile";
  }
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextPath = safeNextPath(url.searchParams.get("next"), url.origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(nextPath, url.origin));
    }
  }

  return NextResponse.redirect(new URL("/auth?error=oauth", url.origin));
}
