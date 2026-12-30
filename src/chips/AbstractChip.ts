import { LovelaceChipConfig } from "../types/lovelace-mushroom/utils/lovelace/chip/types";
import { Helper } from "../Helper";

/**
 * Abstract Chip class.
 *
 * To create a new chip, extend this one.
 *
 * @class
 * @abstract
 */
abstract class AbstractChip {
  /**
   * Configuration of the chip.
   *
   * @type {LovelaceChipConfig}
   */
  config: LovelaceChipConfig = {
    type: "template"
  };

  /**
   * Class Constructor.
   */
  protected constructor() {
    if (!Helper.isInitialized()) {
      throw new Error("The Helper module must be initialized before using this one.");
    }
  }

  // noinspection JSUnusedGlobalSymbols Method is called on dymanically imported classes.
  /**
   * Get the chip.
   *
   * @returns  {LovelaceChipConfig} A chip.
   */
  getChip(): LovelaceChipConfig {
    return this.config;
  }

}

export { AbstractChip };
