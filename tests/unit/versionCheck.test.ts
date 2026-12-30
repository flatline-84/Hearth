import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * The version check reuses the config the dashboard has just loaded: asking the
 * backend for it again doubled the work of every dashboard load.
 */

vi.mock('../../src/Helper', () => ({ Helper: { localize: (key: string) => key } }));
vi.mock('../../src/hearth-strategy', () => ({ version: '1.0.0' }));

function fakeHass(backendVersion: string) {
  return {
    callWS: vi.fn(async () => ({ version: backendVersion })),
    callService: vi.fn(async () => undefined),
  };
}

describe('initVersionCheck', () => {
  let initVersionCheck: typeof import('../../src/version-check').initVersionCheck;

  beforeEach(async () => {
    vi.resetModules();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    ({ initVersionCheck } = await import('../../src/version-check'));
  });

  it('does not ask the backend for a version it was given', async () => {
    const hass = fakeHass('1.0.0');
    await initVersionCheck(hass, '1.0.0');
    expect(hass.callWS).not.toHaveBeenCalled();
    expect(hass.callService).not.toHaveBeenCalled();
  });

  it('notifies when the given version is not the frontend\'s', async () => {
    const hass = fakeHass('2.0.0');
    await initVersionCheck(hass, '2.0.0');
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });

  it('asks the backend when the page was already loaded, to notice an update', async () => {
    const hass = fakeHass('2.0.0');
    await initVersionCheck(hass);
    expect(hass.callWS).toHaveBeenCalledTimes(1);
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });
});
