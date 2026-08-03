import { describe, expect, it, vi } from 'vitest';
import {
  buildAttributionPayload,
  buildDownloadConversionPayload,
  getOrCreateVisitorId,
  makeConversionId,
  rememberTwclid,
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
});
