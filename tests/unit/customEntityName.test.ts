import { describe, it, expect, vi } from 'vitest';

const helperMock = vi.hoisted(() => ({
  isInitialized: () => true,
  entities: {
    'light.named': { entity_id: 'light.named', name: 'Chandelier', original_name: 'Switch 1' },
    'light.unnamed': { entity_id: 'light.unnamed', name: null, original_name: 'Switch 2' },
    'light.blank': { entity_id: 'light.blank', name: ' ', original_name: null },
  } as Record<string, any>,
  getEntityState: () => undefined,
  getEntityIds: () => [],
  localize: (key: string) => key,
}));

vi.mock('home-assistant-js-websocket', () => ({}));

vi.mock('../../src/Helper', () => ({ Helper: helperMock }));

import { AbstractCard } from '../../src/cards/AbstractCard';
import { SectionBuilder } from '../../src/builders/SectionBuilder';
import { AlarmBadge } from '../../src/badges/AlarmBadge';
import { SpotifyChip } from '../../src/chips/SpotifyChip';
import { AggregatePopup } from '../../src/popups/AggregatePopup';
import { CameraPopup } from '../../src/popups/CameraPopup';
import { PersonInformationsPopup } from '../../src/popups/PersonInformationsPopup';

class TestCard extends AbstractCard {
  constructor(entity_id: string, options: Record<string, unknown> = {}) {
    super(helperMock.entities[entity_id]);
    this.config = { ...this.config, type: 'tile', ...options } as any;
  }
}

const cardName = (entity_id: string, options = {}) => (new TestCard(entity_id, options).getCard() as any).name;

// Since Home Assistant 2026.11, a card without a name shows "<device> <entity>".
describe('names set by the user', () => {
  it('are the name of the entity card', () => {
    expect(cardName('light.named')).toBe('Chandelier');
  });

  it('are left to Home Assistant when the user set none', () => {
    expect(cardName('light.unnamed')).toBeUndefined();
    expect(cardName('light.blank')).toBeUndefined();
  });

  it('give way to a name set in the card options', () => {
    expect(cardName('light.named', { name: 'Other' })).toBe('Other');
  });

  it('are the name of the tiles built from entity ids', () => {
    const tiles = SectionBuilder.buildSection({ entity_ids: ['light.named', 'light.unnamed'] });

    expect(tiles.map(tile => tile.name)).toEqual(['Chandelier', undefined]);
  });

  it('are the name of the cameras in the camera popup', () => {
    const tile = (entity_id: string) => (CameraPopup.prototype as any).buildEntityTile(entity_id, {});

    expect(tile('light.named').name).toBe('Chandelier');
    expect(tile('light.unnamed').name).toBeUndefined();
  });

  it('are the name of the lines in the history graph of sensors', () => {
    const graph = (AggregatePopup.prototype as any).buildHistoryGraph({ entity_ids: ['light.named', 'light.unnamed'] });

    expect(graph.entities.map((line: any) => line.name)).toEqual(['Chandelier', undefined]);
  });

  it('are the name of the alarm badge', () => {
    expect(new AlarmBadge('light.named').getBadge().name).toBe('Chandelier');
  });

  it('are the name of the Spotify player', () => {
    const chip = new SpotifyChip('light.named').getChip() as any;

    expect(chip.tap_action.browser_mod.data.content.cards[0].cards[0].name).toBe('Chandelier');
  });

  it('are the title and graph name of the person popup', () => {
    const { data } = (new PersonInformationsPopup(helperMock.entities['light.named']).getPopup() as any).browser_mod;

    expect(data.title).toContain('Chandelier');
    expect(data.content.cards.find((card: any) => card.type === 'history-graph').entities[0].name).toBe('Chandelier');
  });
});
