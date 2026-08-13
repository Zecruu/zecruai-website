import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildAttributionPayload,
  buildDownloadConversionPayload,
  GOOGLE_ADS_DOWNLOAD_SEND_TO,
  getOrCreateVisitorId,
  makeConversionId,
  rememberTwclid,
  trackGoogleAdsDownloadConversion,
  VISITOR_ID_STORAGE_KEY,
  TWCLID_STORAGE_KEY,
} from './conversion';

function storage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); },
    clear: () => { map.clear(); },
    key: (i) => Array.from(map.keys())[i] ?? null,
    get length() { return map.size; },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('conversion helpers', () => {
  it('remembers a valid twclid from the URL', () => {
    const s = storage();
    expect(rememberTwclid({ search: '?twclid=abc-123_X' } as Location, s)).toBe('abc-123_X');
    expect(s.getItem(TWCLID_STORAGE_KEY)).toBe('abc-123_X');
  });

  it('falls back to stored twclid when the URL has none', () => {
    const s = storage();
    s.setItem(TWCLID_STORAGE_KEY, 'stored-1');
    expect(rememberTwclid({ search: '' } as Location, s)).toBe('stored-1');
  });

  it('ignores invalid twclid values', () => {
    const s = storage();
    expect(rememberTwclid({ search: '?twclid=<script>' } as Location, s)).toBeNull();
  });

  it('builds download conversion payloads with a dedupe id', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000001');
    expect(makeConversionId('windows')).toBe('download-windows-00000000-0000-4000-8000-000000000001');
    const payload = buildDownloadConversionPayload('macos', 'https://zecruai.com/', 'tw-1');
    expect(payload.event).toBe('download_macos');
    expect(payload.event_source_url).toBe('https://zecruai.com/');
    expect(payload.conversion_id).toBe('download-macos-00000000-0000-4000-8000-000000000001');
    expect(payload.twclid).toBe('tw-1');
  });

  it('creates and reuses an opaque visitor id', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('11111111-1111-4111-8111-111111111111');
    const s = storage();
    expect(getOrCreateVisitorId(s)).toBe('11111111-1111-4111-8111-111111111111');
    expect(s.getItem(VISITOR_ID_STORAGE_KEY)).toBe('11111111-1111-4111-8111-111111111111');
    expect(getOrCreateVisitorId(s)).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('builds privacy-limited attribution payloads with first-touch fields', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('22222222-2222-4222-8222-222222222222');
    const s = storage();
    const first = buildAttributionPayload(
      'visit',
      { search: '?utm_source=google&utm_campaign=launch&password=hunter2' } as Location,
      'https://news.ycombinator.com/item?id=secret',
      s,
    );
    expect(first).toMatchObject({
      kind: 'visit',
      visitor_id: '22222222-2222-4222-8222-222222222222',
      utm_source: 'google',
      utm_campaign: 'launch',
      ft_utm_source: 'google',
      ft_utm_campaign: 'launch',
      referrer: 'news.ycombinator.com',
      ft_referrer: 'news.ycombinator.com',
    });
    expect(JSON.stringify(first)).not.toContain('hunter2');
    expect(JSON.stringify(first)).not.toContain('id=secret');

    const latest = buildAttributionPayload(
      'visit',
      { search: '?utm_source=meta&utm_campaign=retarget' } as Location,
      '',
      s,
    );
    expect(latest.utm_source).toBe('meta');
    expect(latest.ft_utm_source).toBe('google');
  });

  it('does not take over navigation when gtag is unavailable', () => {
    const assign = vi.fn();
    vi.stubGlobal('window', {
      location: { assign },
      setTimeout: vi.fn(),
    });

    expect(trackGoogleAdsDownloadConversion('https://github.com/Zecruu/ZecruAI-Releases/releases/latest')).toBe(false);
    expect(assign).not.toHaveBeenCalled();
  });

  it('fires the Google Ads conversion event and navigates through the callback', () => {
    const assign = vi.fn();
    const setTimeout = vi.fn();
    const gtag = vi.fn((...args: unknown[]) => {
      const params = args[2] as { event_callback: () => void };
      params.event_callback();
    });
    vi.stubGlobal('window', {
      gtag,
      location: { assign },
      setTimeout,
    });

    const destination = 'https://github.com/Zecruu/ZecruAI-Releases/releases/latest';
    expect(trackGoogleAdsDownloadConversion(destination)).toBe(true);
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: GOOGLE_ADS_DOWNLOAD_SEND_TO,
      event_callback: expect.any(Function),
    });
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 1000);
    expect(assign).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledWith(destination);
  });

  it('uses a timeout fallback when the Google Ads callback does not run', () => {
    const assign = vi.fn();
    const setTimeout = vi.fn((callback: () => void) => {
      callback();
      return 1;
    });
    const gtag = vi.fn();
    vi.stubGlobal('window', {
      gtag,
      location: { assign },
      setTimeout,
    });

    const destination = 'https://github.com/Zecruu/ZecruAI-Releases/releases/latest';
    expect(trackGoogleAdsDownloadConversion(destination)).toBe(true);
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: GOOGLE_ADS_DOWNLOAD_SEND_TO,
      event_callback: expect.any(Function),
    });
    expect(assign).toHaveBeenCalledWith(destination);
  });
});
