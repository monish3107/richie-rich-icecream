// Session token is kept strictly in JS memory (never localStorage or sessionStorage).
let memoryToken: string | null = null;

export function setAdminToken(token: string | null): void {
  memoryToken = token;
}

export function getAdminToken(): string | null {
  return memoryToken;
}

/** Editors open above long lists, so bring them into view. */
export function revealEditor(el: HTMLElement | null): void {
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** YYYY-MM-DD in India, optionally some years ahead. */
export function todayIst(addYears = 0): string {
  const date = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return `${Number(date.slice(0, 4)) + addYears}${date.slice(4)}`;
}

export async function adminFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (res.status === 401 && memoryToken) {
    memoryToken = null;
    window.dispatchEvent(new Event('admin-session-expired'));
  }

  if (!res.ok) {
    const errMsg =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${res.status})`;
    const err = new Error(errMsg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return data as T;
}

export async function downloadAdminCsv(channel: 'whatsapp' | 'email' | 'all'): Promise<void> {
  const headers = new Headers();
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  const res = await fetch(`/api/admin/customers/export?channel=${encodeURIComponent(channel)}`, {
    headers,
  });
  if (!res.ok) {
    throw new Error('Could not export customer CSV');
  }
  const blob = await res.blob();
  const objUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objUrl;
  a.download = `richie-rich-customers-${channel}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objUrl);
}
