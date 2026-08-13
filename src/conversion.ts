import type { Platform } from './download';

export const CONVERSION_ENDPOINT =
  'https://agentshive-production.up.railway.app/web/x-conversion';
export const ATTRIBUTION_ENDPOINT = 'https://app.zecruai.com/api/track';
export const TWCLID_STORAGE_KEY = 'zecruai.twclid.v1';
export const VISITOR_ID_STORAGE_KEY = 'zecruai.visitor_id.v1';
export const FIRST_TOUCH_STORAGE_KEY = 'zecruai.first_touch.v1';
export const VISIT_SESSION_KEY = 'zecruai.visit_tracked.v1';
export const GOOGLE_ADS_DOWNLOAD_SEND_TO = 'AW-16853281502/o2m1CPfAqKwaEN7VouQ-';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
type UtmKey = typeof UTM_KEYS[number];

function safeValue(value: string | null): string | undefined {
  const clean = String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return clean ? clean.slice(0, 100) : undefined;
}

function referrerHost(referrer: string): string | undefined {
  try {
    const parsed = new URL(referrer);
    return safeValue(parsed.hostname.toLowerCase());
  } catch {
    return undefined;
  }
}

function randomId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getOrCreateVisitorId(storage: Storage): string {
  const existing = storage.getItem(VISITOR_ID_STORAGE_KEY);
  if (existing && /^[A-Za-z0-9_.:-]{1,128}$/.test(existing)) return existing;
  const next = randomId();
  storage.setItem(VISITOR_ID_STORAGE_KEY, next);
  return next;
}

export function readTouch(locationLike: Pick<Location, 'search'>, referrer = ''): Record<string, string> {
  const params = new URLSearchParams(locationLike.search || '');
  const out: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = safeValue(params.get(key));
    if (value) out[key] = value;
  }
  const host = referrerHost(referrer);
  if (host) out.referrer = host;
  return out;
}

export function firstTouch(storage: Storage, latest: Record<string, string>): Record<string, string> {
  const raw = storage.getItem(FIRST_TOUCH_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      return Object.fromEntries(
        Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
      );
    } catch {
      // Replace corrupt attribution with the current safe touch.
    }
  }
  storage.setItem(FIRST_TOUCH_STORAGE_KEY, JSON.stringify(latest));
  return latest;
}

export function buildAttributionPayload(kind: 'visit' | 'signup_started' | 'signup_completed', locationLike: Pick<Location, 'search'>, referrer: string, storage: Storage) {
  const latest = readTouch(locationLike, referrer);
  const first = firstTouch(storage, latest);
  const payload: Record<string, string> = {
    kind,
    visitor_id: getOrCreateVisitorId(storage),
  };
  for (const key of UTM_KEYS) {
    if (latest[key]) payload[key] = latest[key];
    const firstValue = first[key];
    if (firstValue) payload[`ft_${key}`] = firstValue;
  }
  if (latest.referrer) payload.referrer = latest.referrer;
  if (first.referrer) payload.ft_referrer = first.referrer;
  return payload;
}

export function rememberTwclid(locationLike: Pick<Location, 'search'>, storage: Storage): string | null {
  const params = new URLSearchParams(locationLike.search || '');
  const twclid = params.get('twclid');
  if (twclid && /^[A-Za-z0-9_.:-]{1,256}$/.test(twclid)) {
    storage.setItem(TWCLID_STORAGE_KEY, twclid);
    return twclid;
  }
  return storage.getItem(TWCLID_STORAGE_KEY);
}

export function makeConversionId(platform: Platform): string {
  const suffix = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `download-${platform}-${suffix}`;
}

export function buildDownloadConversionPayload(platform: Platform, eventSourceUrl: string, twclid: string | null) {
  return {
    event: `download_${platform}`,
    event_source_url: eventSourceUrl,
    conversion_id: makeConversionId(platform),
    ...(twclid ? { twclid } : {}),
  };
}

export function trackDownload(platform: Platform): void {
  if (typeof window === 'undefined') return;
  if (platform !== 'windows' && platform !== 'macos') return;
  const twclid = rememberTwclid(window.location, window.localStorage);
  const payload = buildDownloadConversionPayload(platform, window.location.href, twclid);
  try {
    fetch(CONVERSION_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {
    // Never block the download for analytics.
  }
}

export function trackGoogleAdsDownloadConversion(destinationUrl: string): boolean {
  if (typeof window === 'undefined') return false;
  if (!destinationUrl) return false;
  if (typeof window.gtag !== 'function') return false;

  let navigated = false;
  const navigate = () => {
    if (navigated) return;
    navigated = true;
    window.location.assign(destinationUrl);
  };

  try {
    window.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_DOWNLOAD_SEND_TO,
      event_callback: navigate,
    });
    window.setTimeout(navigate, 1000);
    return true;
  } catch {
    return false;
  }
}

export function trackVisit(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY)) return;
    window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
    const payload = buildAttributionPayload('visit', window.location, document.referrer, window.localStorage);
    fetch(ATTRIBUTION_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {
    // Never block the landing page for analytics.
  }
}
