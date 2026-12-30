import { Helper } from "../Helper";
import { LovelaceChipConfig } from "../types/lovelace-mushroom/utils/lovelace/chip/types";
import { ComponentRegistry } from "../utils/componentRegistry";

/**
 * Chip Factory
 *
 * Centralizes the logic for dynamically loading and creating chips.
 * Provides consistent error handling and optional caching.
 *
 * Benefits:
 * - Single place for chip creation logic
 * - Consistent error handling
 * - Easy to extend with caching
 * - Cleaner code in view files
 *
 * @example
 * ```typescript
 * // Create a specific chip
 * const spotifyChip = await ChipFactory.createChip("SpotifyChip", { entity_id: "media_player.spotify" });
 *
 * // Create with auto-detection
 * const chip = await ChipFactory.createChipByType("alarm", options);
 * ```
 */
export class ChipFactory {
  /**
   * Create a chip by explicit class name.
   *
   * @param chipClassName - The chip class name (e.g., "SpotifyChip", "AlarmChip")
   * @param options - Chip configuration options
   * @param basePath - Base import path (default: "../chips")
   * @returns Promise<LovelaceChipConfig | null> - The chip config, or null if creation failed
   *
   * @example
   * ```typescript
   * const chip = await ChipFactory.createChip("SpotifyChip", { entity_id: "media_player.spotify" });
   * if (chip) chips.push(chip);
   * ```
   */
  static async createChip(
    chipClassName: string,
    options: any = {}
  ): Promise<LovelaceChipConfig | null> {
    try {
      const sanitizedClassName = Helper.sanitizeClassName(chipClassName);
      const chipModule = await ComponentRegistry.getChip(sanitizedClassName);

      if (!chipModule || !chipModule[sanitizedClassName]) {
        return null;
      }

      const chipInstance = new chipModule[sanitizedClassName](options);
      return chipInstance.getChip();

    } catch (error) {
      if (Helper.debug) {
        Helper.logError(`Failed to create chip ${chipClassName}`, error);
      }
      return null;
    }
  }

}
