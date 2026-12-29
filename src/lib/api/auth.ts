export type AuthResponse = { accessToken: string; expiresAt: string | number };
export type MeResponse = { id?: string; email?: string; displayName?: string };

const API_BASE = '/api';
const TOO_MANY_ATTEMPTS = 'För många försök. Vänta en minut och försök igen.';

async function handleJson(res: Response) {
    const text = await res.text();
    try { return JSON.parse(text); } catch { return text; }
}

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    if (res.status === 429) throw TOO_MANY_ATTEMPTS;
    if (!res.ok) throw (await handleJson(res)) || new Error('Login failed');
    return res.json() as Promise<AuthResponse>;
}

export async function registerApi(email: string, password: string, displayName?: string) {
    const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
    });
    if (res.status === 429) throw [TOO_MANY_ATTEMPTS];
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}

// Each refresh replaces the session cookie, so two at once would sign the visitor out:
// the slower one arrives with a cookie that was just used up. Share one request within
// the tab, and take turns between tabs.
let refreshing: Promise<AuthResponse> | null = null;

export function refreshApi(): Promise<AuthResponse> {
    refreshing ??= (navigator.locks
        ? navigator.locks.request('aktiekoll-refresh', requestRefresh)
        : requestRefresh()
    ).finally(() => { refreshing = null; });
    return refreshing;
}

async function requestRefresh(): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
    });
    if (!res.ok) throw new Error('Refresh failed');
    return res.json();
}

export async function logoutApi() {
    await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
    });
}

export async function verifyEmailApi(code: string) {
    const res = await fetch(
        `${API_BASE}/auth/verify-email?code=${encodeURIComponent(code)}`,
        { credentials: 'include' }
    );
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}

export async function resendVerificationApi(accessToken: string) {
    const res = await fetch(`${API_BASE}/auth/resend-verification`, {
        method: 'POST',
        credentials: 'include',
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}

export async function forgotPasswordApi(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Request failed');
    return res.json();
}

export async function resetPasswordApi(code: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, newPassword }),
    });
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}

export async function requestAccountDeletionApi(accessToken: string) {
    const res = await fetch(`${API_BASE}/auth/account/delete/request`, {
        method: 'POST',
        credentials: 'include',
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}

export async function confirmAccountDeletionApi(accessToken: string, token: string, password?: string) {
    const res = await fetch(`${API_BASE}/auth/account/delete/confirm`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ token, password }),
    });
    const data = await handleJson(res);
    if (!res.ok) throw data;
    return data;
}
