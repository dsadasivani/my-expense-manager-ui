import { HttpParams } from '@angular/common/http';

export type ParamValue = string | number | boolean | undefined | null;

export function buildParams(obj: Record<string, ParamValue | ParamValue[]>): HttpParams {
  let p = new HttpParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      v.forEach((item) => (p = p.append(k, String(item))));
    } else {
      p = p.set(k, String(v));
    }
  }
  return p;
}
