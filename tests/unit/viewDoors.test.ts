import { describe, it, expect, vi } from 'vitest';

/**
 * The "devices" view needs three doors that agree on the exact same string:
 * CUSTOM_VIEWS, configurationDefaults.views and VIEWS_ICONS.
 *
 * Helper is mocked: configurationDefaults imports chips and popups, which
 * import Helper.
 */

vi.mock('../../src/Helper', () => ({
  Helper: {
    isInitialized: () => true,
    localize: () => 'translation not found',
    strategyOptions: { areas: {}, domains: {}, views: {} },
  },
}));

vi.mock('home-assistant-js-websocket', () => ({}));

import { CUSTOM_VIEWS, VIEWS_ICONS } from '../../src/variables';
import { configurationDefaults } from '../../src/configurationDefaults';

describe('devices view doors', () => {
  it('lists "devices" in CUSTOM_VIEWS', () => {
    expect(CUSTOM_VIEWS.includes('devices')).toBe(true);
  });

  it('gives "devices" an icon in VIEWS_ICONS', () => {
    expect('devices' in VIEWS_ICONS).toBe(true);
    expect((VIEWS_ICONS as Record<string, string>).devices).toBe('mdi:devices');
  });

  it('exposes "devices" in configurationDefaults.views', () => {
    expect(configurationDefaults.views.devices.hidden).toBe(false);
  });

  it('declares every CUSTOM_VIEWS entry as a configurationDefaults.views key', () => {
    const viewKeys = Object.keys(configurationDefaults.views);
    const missing = CUSTOM_VIEWS.filter(viewId => !viewKeys.includes(viewId));
    expect(missing).toEqual([]);
  });
});
