import { Helper } from "../Helper";

import { LovelaceBadgeConfig } from "../types/homeassistant/data/lovelace";

/**
 * Abstract Badge class.
 *
 * To create a new badge, extend this one.
 *
 * @class
 * @abstract
 */
abstract class AbstractBadge {
  /**
   * Configuration of the badge.
   *
   * @type {LovelaceBadgeConfig}
   */
  config: LovelaceBadgeConfig = {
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
   * Get the badge.
   *
   * @returns  {LovelaceBadgeConfig} A badge.
   */
  getBadge(): LovelaceBadgeConfig {
    return this.config;
  }

}

export { AbstractBadge };
