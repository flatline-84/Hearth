import { describe, it, expect, vi } from 'vitest';

/** Where the "Other areas" section of the home view goes. Real Helper, registries served by a fake callWS. */
vi.mock('home-assistant-js-websocket', () => ({}));
vi.mock('../../src/services/PopupFactory', () => ({ PopupFactory: { createPopup: () => ({}) } }));

async function homeSections(floorAreas: number, otherAreas: number): Promise<any[]> {
  const area = (name: string, floor_id: string | null) => ({ area_id: name, name, floor_id, labels: [] });
  const areas = [
    ...Array.from({ length: floorAreas }, (_, i) => area(`room${i}`, 'ground')),
    ...Array.from({ length: otherAreas }, (_, i) => area(`other${i}`, null)),
  ];
  const lights = areas.map(({ area_id }) => ({
    entity_id: `light.${area_id}`, area_id, device_id: null, labels: [], platform: 'hue',
  }));
  const hass: any = {
    states: Object.fromEntries(lights.map(({ entity_id }) => [entity_id, { entity_id, state: 'off', attributes: {} }])),
    localize: (key: string) => key,
    callWS: async ({ type }: { type: string }) => {
      switch (type) {
        case 'config/entity_registry/list': return lights;
        case 'config/area_registry/list': return areas;
        case 'config/floor_registry/list': return floorAreas ? [{ floor_id: 'ground', name: 'Ground', level: 0 }] : [];
        case 'frontend/get_icons': return { resources: {} };
        case 'hearth/get_config': return {};
        default: return [];
      }
    },
  };
  vi.resetModules();
  const { Helper } = await import('../../src/Helper');
  await Helper.initialize({ hass, config: { strategy: { options: {} } } } as any);
  await Helper.awaitDeferredInit();
  const { HomeView } = await import('../../src/views/HomeView');
  return new HomeView().createSectionCards();
}

const moved = (section: any) => section.cards.filter((card: any) => card.visibility);

describe('"Other areas" on the home view', () => {
  it('goes under the clock on wide screens, and stays last on narrow ones', async () => {
    const [first, , other] = await homeSections(12, 2);
    expect(moved(first)).toHaveLength(other.cards.length);
    // One of the two always shows, never both.
    expect(moved(first)[0].visibility[0].media_query).toBe('(min-width: 1000px)');
    expect(other.visibility[0].media_query).toBe('(max-width: 999.98px)');
  });

  it('keeps its own column when it would make the first one the longest', async () => {
    const [first, , other] = await homeSections(3, 6);
    expect(moved(first)).toEqual([]);
    expect(other.visibility).toBeUndefined();
  });

  it('is left alone in a house without floors, where it holds every area', async () => {
    const [first, other] = await homeSections(0, 8);
    expect(moved(first)).toEqual([]);
    expect(other.visibility).toBeUndefined();
  });
});
