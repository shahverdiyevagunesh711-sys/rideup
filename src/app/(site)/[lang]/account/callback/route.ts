import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, href, routes } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

// Email-confirmation link lands here: exchange the one-time code for a session.
export async function GET(req: NextRequest, ctx: RouteContext<"/[lang]/account/callback">) {
  const { lang } = await ctx.params;
  const l = hasLocale(lang) ? lang : "az";
  const back = `${req.nextUrl.origin}${href(l, routes.account)}`;
  const code = req.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${back}?m=confirmed`);
  }
  return NextResponse.redirect(`${back}?e=failed`);
}
