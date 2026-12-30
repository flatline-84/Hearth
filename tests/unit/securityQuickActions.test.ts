import { describe, it, expect, vi } from 'vitest';

/** The sirens quick action of the Security view. Real Helper, registries served by a fake callWS. */
vi.mock('home-assistant-js-websocket', () => ({}));
vi.mock('../../src/services/PopupFactory', () => ({ PopupFactory: { createPopup: () => ({}) } }));

async function sirensAction(entityIds: string[]): Promise<any> {
  const hass: any = {
    states: Object.fromEntries(entityIds.map(id => [id, { entity_id: id, state: 'off', attributes: {} }])),
    localize: (key: string) => key.split('.').at(-1),
    callWS: async ({ type }: { type: string }) => {
      switch (type) {
        case 'config/entity_registry/list':
          return entityIds.map(entity_id => ({ entity_id, area_id: 'hall', device_id: null, labels: [], platform: 'mqtt' }));
        case 'config/area_registry/list':
          return [{ area_id: 'hall', name: 'Hall', floor_id: 'ground', labels: [] }];
        case 'config/floor_registry/list':
          return [{ floor_id: 'ground', name: 'Ground', level: 0 }];
        case 'frontend/get_icons':
          return { resources: {} };
        case 'hearth/get_config':
          return {};
        default:
          return [];
      }
    },
  };
  vi.resetModules();
  const { Helper: FreshHelper } = await import('../../src/Helper');
  await FreshHelper.initialize({ hass, config: { strategy: { options: {} } } } as any);
  const { SecurityView } = await import('../../src/views/SecurityView');
  const [section] = await new SecurityView().createSectionCards();
  const quickActions = section.cards.flatMap((card: any) => card.cards ?? [])
    .find((card: any) => card.primary === 'quick_actions');
  return quickActions?.tap_action.browser_mod.data.content.cards.find((card: any) => card.primary === 'sirens');
}

describe('sirens quick action', () => {
  it('turns every siren off or on from its popup', async () => {
    const sirens = ['siren.hall', 'siren.garden'];
    const card = await sirensAction([...sirens, 'light.hall']);
    const buttons = card.tap_action.browser_mod.data.content.cards;
    expect(buttons.map((b: any) => [b.tap_action.service, b.tap_action.target.entity_id])).toEqual([
      ['siren.turn_off', sirens],
      ['siren.turn_on', sirens],
    ]);
  });

  it('is left out of a house without sirens', async () => {
    expect(await sirensAction(['light.hall'])).toBeUndefined();
  });
});
