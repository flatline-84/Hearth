import { describe, it, expect } from 'vitest';
import {
  createDomainTag,
  parseDomainTag,
} from '../../src/utils/domainTagHelper';

describe('domainTagHelper', () => {
  describe('createDomainTag', () => {
    it('should create tag without device_class', () => {
      expect(createDomainTag('light')).toBe('light');
      expect(createDomainTag('switch')).toBe('switch');
      expect(createDomainTag('climate')).toBe('climate');
    });

    it('should create tag with device_class', () => {
      expect(createDomainTag('cover', 'blind')).toBe('cover:blind');
      expect(createDomainTag('sensor', 'temperature')).toBe('sensor:temperature');
      expect(createDomainTag('binary_sensor', 'motion')).toBe('binary_sensor:motion');
    });

    it('should handle explicit null device_class', () => {
      expect(createDomainTag('cover', null)).toBe('cover');
      expect(createDomainTag('sensor', null)).toBe('sensor');
    });

    it('should handle undefined device_class', () => {
      expect(createDomainTag('cover', undefined)).toBe('cover');
      expect(createDomainTag('sensor', undefined)).toBe('sensor');
    });

    it('should handle empty string device_class', () => {
      expect(createDomainTag('cover', '')).toBe('cover');
      expect(createDomainTag('sensor', '')).toBe('sensor');
    });
  });

  describe('parseDomainTag', () => {
    it('should parse tag with device_class', () => {
      expect(parseDomainTag('cover:blind')).toEqual({
        domain: 'cover',
        device_class: 'blind',
      });
      expect(parseDomainTag('sensor:temperature')).toEqual({
        domain: 'sensor',
        device_class: 'temperature',
      });
    });

    it('should parse tag without device_class', () => {
      expect(parseDomainTag('light')).toEqual({
        domain: 'light',
        device_class: undefined,
      });
      expect(parseDomainTag('switch')).toEqual({
        domain: 'switch',
        device_class: undefined,
      });
    });

    it('should handle tag with multiple colons (edge case)', () => {
      // Should only split on first colon
      expect(parseDomainTag('sensor:temperature:extra')).toEqual({
        domain: 'sensor',
        device_class: 'temperature',
      });
    });
  });
});
