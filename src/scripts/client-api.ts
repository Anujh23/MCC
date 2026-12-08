// Browser side of client login. The API is a separate FastAPI service (repo: manka-client-api) on
// Render. Dev talks to a local API; production to api.<domain>. PUBLIC_CLIENT_API_URL overrides both.
import { apiBase } from '../data/api-content';

export const API = import.meta.env.PUBLIC_CLIENT_API_URL ?? (import.meta.env.DEV ? 'http://localhost:8000' : apiBase);

export type Result = { ok: boolean; status: number; data: any };

// The free API host sleeps when idle and takes up to a minute to wake, so calls get a minute and a half; uploads
// (BSA, Payslip Checker) can queue and run for minutes. Past that a call fails as status 0 instead of hanging.
const TIMEOUT_MS = 90_000;
const UPLOAD_TIMEOUT_MS = 300_000;

// <html data-busy> while any call is in flight: AppShell shows its loading strip.
let inFlight = 0;
const busy = (change: number) => document.documentElement.toggleAttribute('data-busy', (inFlight += change) > 0);

/** GET without a body, POST with one (JSON, or multipart when given FormData). An Excel answer comes back as a Blob in
 *  `data`. Never throws: a network failure or a timeout is status 0. */
export async function api(path: string, body?: object | FormData): Promise<Result> {
  const upload = body instanceof FormData;
  busy(1);
  try {
    const res = await fetch(API + path, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body && !upload ? { 'Content-Type': 'application/json' } : undefined,
      body: upload ? body : body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(upload ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS),
    });
    const excel = res.headers.get('Content-Type')?.includes('spreadsheetml');
    return { ok: res.ok, status: res.status, data: excel ? await res.blob() : res.status === 204 ? null : await res.json().catch(() => null) };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    busy(-1);
  }
}

/** Saves a file the API returned, or one built in the page. */
export function saveFile(blob: Blob, name: string) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const message = (r: Result) =>
  r.status === 0
    ? 'Can’t reach the server. Check your connection and try again.'
    : r.data?.error?.message ?? (typeof r.data?.detail === 'string' ? r.data.detail : 'Something went wrong. Please try again.');

/** Wires an AuthForm: native validation, one request at a time, API errors in [data-error]. */
export function handleForm(
  form: HTMLFormElement,
  submit: (values: Record<string, string>) => Promise<Result>,
  done: (r: Result) => void,
) {
  const error = form.querySelector<HTMLElement>('[data-error]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    error.textContent = '';
    button.disabled = true;
    const r = await submit(Object.fromEntries(new FormData(form)) as Record<string, string>);
    button.disabled = false;
    if (r.ok) done(r);
    else error.textContent = message(r);
  });
}
