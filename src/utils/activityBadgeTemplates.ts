/**
 * Activity Badge Templates Utility
 *
 * Provides shared Jinja2 templates for activity detection badges and chips.
 * This ensures perfect synchronization between HomeAreaCard badge, ActivityDetectionChip,
 * and ActivityDetectionPopup chips.
 *
 * IMPORTANT: This is the single source of truth for activity logic.
 * Any changes to activity detection should be made here.
 */

import { Helper } from '../Helper';
import { MEDIA_SCREEN_CLASSES, MEDIA_SCREEN_INACTIVE_STATES } from '../variables';

// ─── Public interface ────────────────────────────────────────────────────────

/**
 * Split media player entities by category for per-device-class activity logic.
 *
 * - screenEntities: tv, receiver, soundbar — active when NOT off/standby
 * - audioEntities:  speaker + no device_class — active only when playing
 */
export interface MediaActivityConfig {
  screenEntities: string[];
  audioEntities: string[];
}

// ─── Central helper ──────────────────────────────────────────────────────────

/**
 * Build per-device-class Jinja2 conditions for media player activity.
 *
 * Screen devices (tv, receiver, soundbar): active when state is NOT in MEDIA_SCREEN_INACTIVE_STATES.
 * Audio devices (speaker + no device_class): active only when state is "playing".
 *
 * @param areaSlugs - Area slug or array of area slugs to fetch entities for
 * @returns Jinja2 condition strings + MediaActivityConfig for template callers
 */
export function buildMediaActiveConditions(areaSlugs: string | string[]): {
  isScreenActive: string;
  isAudioPlaying: string;
  isMediaActive: string;
  config: MediaActivityConfig;
} {
  const screenEntities: string[] = [];
  for (const dc of MEDIA_SCREEN_CLASSES) {
    screenEntities.push(
      ...Helper.getEntityIds({ domain: 'media_player', device_class: dc, area_slug: areaSlugs }),
    );
  }

  const allMedia = Helper.getEntityIds({ domain: 'media_player', area_slug: areaSlugs });
  const audioEntities = allMedia.filter(e => !screenEntities.includes(e));

  const inactiveList = MEDIA_SCREEN_INACTIVE_STATES.map(s => `"${s}"`).join(', ');

  const isScreenActive =
    screenEntities.length > 0
      ? `[${screenEntities.map(e => `states['${e}']`).join(', ')}] | rejectattr("state", "in", [${inactiveList}]) | list | count > 0`
      : 'false';

  const isAudioPlaying =
    audioEntities.length > 0
      ? `[${audioEntities.map(e => `states['${e}']`).join(', ')}] | selectattr("state", "eq", "playing") | list | count > 0`
      : 'false';

  const hasEntities = screenEntities.length > 0 || audioEntities.length > 0;
  const isMediaActive = hasEntities ? `(${isScreenActive}) or (${isAudioPlaying})` : 'false';

  return { isScreenActive, isAudioPlaying, isMediaActive, config: { screenEntities, audioEntities } };
}
