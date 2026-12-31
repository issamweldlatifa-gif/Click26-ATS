import { APPLICATION_STATUSES } from "@click26/shared";
import { GOVERNORATES } from "./labels";
import { stagesFilter } from "./stages";
import { cleanSearch } from "./ui";

export type ApplicationFilters = {
  q: string;
  job: string;
  status: string;
  wilaya: string;
  stage: string;
};

/** Reads and validates list filters from URL search params. Unknown values are dropped. */
export function parseFilters(sp: Record<string, string | undefined>): ApplicationFilters {
  return {
    q: cleanSearch(sp.q ?? ""),
    job: /^[0-9a-f-]{36}$/i.test(sp.job ?? "") ? (sp.job as string) : "",
    status: (APPLICATION_STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as string) : "",
    wilaya: (GOVERNORATES as readonly string[]).includes(sp.wilaya ?? "") ? (sp.wilaya as string) : "",
    stage: /^[0-4]$/.test(sp.stage ?? "") ? (sp.stage as string) : "",
  };
}

/** Applies the filters to a Supabase query on `applications`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function applyFilters<Q extends { eq: any; ilike: any; or: any; in: any }>(query: Q, f: ApplicationFilters): Q {
  let out = query;
  if (f.status) out = out.eq("status", f.status);
  const statuses = f.stage ? stagesFilter(Number(f.stage)) : null;
  if (statuses) out = out.in("status", statuses);
  if (f.job) out = out.eq("job_id", f.job);
  if (f.wilaya) out = out.ilike("answers->>residence", `%${f.wilaya}%`);
  if (f.q) out = out.or(`full_name.ilike.%${f.q}%,email.ilike.%${f.q}%,reference.ilike.%${f.q}%,phone.ilike.%${f.q}%`);
  return out;
}
