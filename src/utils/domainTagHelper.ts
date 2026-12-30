/**
 * Domain Tag Helper Module
 *
 * Provides centralized utilities for creating and parsing domain tags.
 * Domain tags uniquely identify entity types by combining domain and device_class.
 *
 * Format:
 * - Without device_class: "light", "switch", "climate"
 * - With device_class: "cover:blind", "sensor:temperature"
 *
 * @module domainTagHelper
 */

/**
 * Create a domain tag from domain and optional device_class
 *
 * This is the single source of truth for domain tag construction across the codebase.
 * It handles null, undefined, and empty string values consistently.
 *
 * @param domain - The domain (e.g., "cover", "sensor", "light")
 * @param device_class - Optional device class (e.g., "blind", "temperature")
 * @returns Domain tag string (e.g., "cover:blind", "light")
 *
 * @example
 * createDomainTag('light') // "light"
 * createDomainTag('cover', 'blind') // "cover:blind"
 * createDomainTag('sensor', null) // "sensor" (explicit no device_class)
 * createDomainTag('sensor', undefined) // "sensor"
 * createDomainTag('sensor', '') // "sensor" (empty string treated as no device_class)
 */
export function createDomainTag(domain: string, device_class?: string | null): string {
  // Handle null, undefined, and empty string as "no device_class"
  if (!device_class) {
    return domain;
  }
  return `${domain}:${device_class}`;
}

/**
 * Parse a domain tag string into components
 *
 * Splits a domain tag into its domain and device_class parts.
 * If no colon is present, device_class will be undefined.
 *
 * @param domainTag - The domain tag to parse (e.g., "cover:blind", "light")
 * @returns Object with domain and optional device_class
 *
 * @example
 * parseDomainTag('light') // { domain: 'light', device_class: undefined }
 * parseDomainTag('cover:blind') // { domain: 'cover', device_class: 'blind' }
 * parseDomainTag('sensor:temperature:extra') // { domain: 'sensor', device_class: 'temperature' }
 */
export function parseDomainTag(domainTag: string): {
  domain: string;
  device_class?: string
} {
  const [domain, device_class] = domainTag.split(':', 2);
  return {
    domain,
    device_class: device_class || undefined
  };
}


