import { NextResponse, type NextRequest } from "next/server";
import { getSupabase } from "../../../../lib/session";
import { applyFilters, parseFilters } from "../../../../lib/applications-query";
import { answerLabel, statusLabel } from "../../../../lib/labels";
import { dictFor } from "../../../../lib/i18n";
import { parseLocale } from "../../../../lib/i18n";
import { buildCsv } from "../../../../lib/csv";

export const dynamic = "force-dynamic";

const MAX_ROWS = 5000;

/** CSV export of the applications list, honouring the current filters. Opens directly in Excel. */
export async function GET(request: NextRequest) {
  const supabase = await getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const locale = parseLocale(sp.lang);
  const t = dictFor(locale).exportCols;
  const filters = parseFilters(sp);

  const query = applyFilters(
    supabase
      .from("applications")
      .select("reference, full_name, email, phone, status, score, created_at, answers, job:jobs(title)")
      .order("created_at", { ascending: false })
      .limit(MAX_ROWS),
    filters,
  );
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 403 });

  type Row = {
    reference: string | null;
    full_name: string;
    email: string | null;
    phone: string | null;
    status: string;
    score: number;
    created_at: string;
    answers: Record<string, unknown> | null;
    job: { title: string } | null;
  };
  const rows = (data ?? []) as unknown as Row[];
  const csv = buildCsv(
    [t.reference, t.name, t.email, t.phone, t.job, t.region, t.experience, t.status, t.score, t.date],
    rows.map((r) => {
      const a = r.answers ?? {};
      return [
        r.reference ?? "",
        r.full_name,
        r.email ?? "",
        r.phone ?? "",
        r.job?.title ?? "",
        typeof a.residence === "string" ? a.residence : "",
        typeof a.experience === "string" ? answerLabel(locale, "experience", a.experience) : "",
        statusLabel(locale, r.status),
        `${r.score}/5`,
        new Date(r.created_at).toISOString().slice(0, 10),
      ];
    }),
  );

  const stamp = new Date().toISOString().slice(0, 10);
  // BOM so Excel reads Arabic and French accents correctly.
  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="click26-candidatures-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
