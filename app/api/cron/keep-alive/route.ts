import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { verifySecretValue } from "@/lib/auth/admin-session";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.replace(/^['"]|['"]$/g, "").trim();
  if (cronSecret) {
    const authHeader = request.headers.get("authorization") || "";
    const provided = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const authorized = await verifySecretValue(provided, cronSecret);
    if (!authorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase client not initialized" },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("galleries")
    .select("id")
    .limit(1);

  if (error) {
    return NextResponse.json({ error: "Database ping failed" }, { status: 500 });
  }

  return NextResponse.json({
    status: "ok",
    message: "supabase pinged successfully! Project remains active.",
    timestamp: new Date().toISOString(),
    dataCount: data?.length ?? 0,
  });
}
