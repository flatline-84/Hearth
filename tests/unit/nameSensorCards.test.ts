import { describe, it, expect, vi } from 'vitest';

vi.mock('../../src/Helper', () => ({
  Helper: {
    devices: {
      study: { id: 'study', name: 'Multisensor', name_by_user: 'Study Sensor' },
      plug: { id: 'plug', name: 'Desk Plug', name_by_user: null },
    },
    entities: {
      'sensor.temperature': { device_id: 'study', original_name: 'Temperature' },
      'sensor.humidity': { device_id: 'study', original_name: 'Humidity' },
      'sensor.prefixed': { device_id: 'study', original_name: 'Study Sensor Illuminance' },
      'sensor.main': { device_id: 'study', original_name: null },
      'sensor.power': { device_id: 'plug', original_name: 'Power' },
      'sensor.helper': { device_id: null, original_name: 'Average' },
    },
  },
}));

import { nameSensorCards } from '../../src/utils/entityName';

const names = (...cards: { entity: string; name?: string }[]) => nameSensorCards(cards).map((card) => card.name);
const card = (id: string, name?: string) => ({ entity: `sensor.${id}`, name });

describe('names of the sensor cards of a room', () => {
  it('leave out the device when it is the only one', () => {
    expect(names(card('temperature'), card('humidity'))).toEqual(['Temperature', 'Humidity']);
  });

  it('put the device last when there are several', () => {
    expect(names(card('temperature'), card('power'))).toEqual(['Temperature · Study Sensor', 'Power · Desk Plug']);
  });

  it('do not repeat a device name already in the entity name', () => {
    expect(names(card('prefixed'))).toEqual(['Illuminance']);
  });

  it('keep a name that is already set', () => {
    expect(names(card('temperature', 'Desk temperature'), card('humidity'))).toEqual(['Desk temperature', 'Humidity']);
  });

  it('are left to Home Assistant without a device or an entity name', () => {
    expect(names(card('main'), card('helper'))).toEqual([undefined, undefined]);
  });
});
