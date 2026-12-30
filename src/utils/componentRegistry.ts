/**
 * Component Registry for Hearth
 *
 * Caches dynamically imported modules to avoid redundant imports.
 * Provides preloading for commonly used components to improve initial load performance.
 *
 * @example
 * // Get a card module (cached)
 * const LightCardModule = await ComponentRegistry.getCard('LightCard');
 * if (LightCardModule) {
 *   const card = new LightCardModule.LightCard(options, entity);
 * }
 *
 * // Preload common components during initialization
 * await ComponentRegistry.preloadCommon();
 */

import { Helper } from "../Helper";

import { PerformanceProfiler } from "./performanceProfiler";

/**
 * Component Registry singleton class
 * Manages caching of dynamically imported Card and Chip modules
 */
class ComponentRegistry {
  private static cardModules = new Map<string, any>();
  private static chipModules = new Map<string, any>();

  /**
   * Preload commonly used components
   * Called during Helper.initialize() to frontload imports
   *
   * This reduces latency when generating views by loading the most
   * frequently used cards and chips upfront during initialization.
   *
   * @returns Promise that resolves when all common components are loaded
   */
  static async preloadCommon(): Promise<void> {
    const perfKey = PerformanceProfiler.start('ComponentRegistry.preload');

    // Most common cards (based on typical Home Assistant usage patterns)
    const commonCards = [
      'LightCard',
      'SwitchCard',
      'SensorCard',
      'BinarySensorCard',
      'ClimateCard',
      'MediaPlayerCard',
      'CoverCard',
      'AggregateCard'
    ];

    // Most common chips
    const commonChips = [
      'AggregateChip',
      'RefreshChip',
      'SettingsChip',
      'WeatherChip',
      'UnavailableChip'
    ];

    try {
      // Parallel preload of all common components
      await Promise.all([
        ...commonCards.map(name => this.getCard(name)),
        ...commonChips.map(name => this.getChip(name))
      ]);

      PerformanceProfiler.end(perfKey, {
        cardsPreloaded: commonCards.length,
        chipsPreloaded: commonChips.length,
        totalPreloaded: commonCards.length + commonChips.length
      });
    } catch (error) {
      PerformanceProfiler.end(perfKey);
      if (Helper.debug) {
        Helper.logError('[ComponentRegistry] Preload failed (non-critical)', error);
      }
    }
  }

  /**
   * Get card module (cached)
   *
   * @param className - Card class name (e.g., 'LightCard')
   * @returns Promise resolving to module or null if not found
   */
  static async getCard(className: string): Promise<any> {
    // Return cached module if available
    if (this.cardModules.has(className)) {
      return this.cardModules.get(className);
    }

    try {
      const module = await import(`../cards/${className}`);
      this.cardModules.set(className, module);
      return module;
    } catch (_e) {
      // Module doesn't exist - return null for fallback logic
      // Don't cache null to allow retry if module is added later
      return null;
    }
  }

  /**
   * Get chip module (cached)
   *
   * @param className - Chip class name (e.g., 'LightChip')
   * @returns Promise resolving to module or null if not found
   */
  static async getChip(className: string): Promise<any> {
    // Return cached module if available
    if (this.chipModules.has(className)) {
      return this.chipModules.get(className);
    }

    try {
      const module = await import(`../chips/${className}`);
      this.chipModules.set(className, module);
      return module;
    } catch (_e) {
      // Module doesn't exist - return null for fallback logic
      return null;
    }
  }

}

export { ComponentRegistry };
