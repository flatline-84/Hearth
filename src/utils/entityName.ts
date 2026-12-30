import { Helper } from "../Helper";

/**
 * The name the user gave an entity in Home Assistant, if any.
 *
 * Since 2026.11, cards without a `name` show the device name followed by the
 * entity name, which buries the user's own name. Cards take this one as their
 * `name`. An entity the user didn't name returns undefined, so its card keeps
 * Home Assistant's default: names such as "Temperature" need their device name.
 *
 * @param {string} entity_id - The entity.
 * @returns {string | undefined} The name set by the user.
 */
export function getCustomEntityName(entity_id: string): string | undefined {
  return Helper.entities?.[entity_id]?.name?.trim() || undefined;
}

/**
 * Name the sensor cards of a room by what they measure.
 *
 * Home Assistant puts the device name first, so on a small card every sensor
 * of a device reads "Study Sensor…". When the cards all belong to one device
 * they get the entity's own name ("Temperature"); otherwise the device follows
 * it ("Power · Desk Plug"). Cards that already have a name keep it, and so do
 * entities without a device or without a name of their own.
 *
 * @param {T[]} cards - The sensor cards of one room.
 * @returns {T[]} The cards, named.
 */
export function nameSensorCards<T extends { entity?: string; name?: string }>(cards: T[]): T[] {
  const deviceIds = new Set(cards.map(card => Helper.entities?.[card.entity ?? ""]?.device_id));

  return cards.map(card => {
    const entity = Helper.entities?.[card.entity ?? ""];
    const device = Helper.devices?.[entity?.device_id ?? ""];
    const deviceName = (device?.name_by_user || device?.name || "").trim();
    let name = (entity?.original_name ?? "").trim();
    if (card.name || !deviceName || !name) return card;

    // Home Assistant versions before 2026.4 may repeat the device name here.
    if (name.toLowerCase().startsWith(`${deviceName.toLowerCase()} `)) name = name.slice(deviceName.length).trim();

    return { ...card, name: deviceIds.size === 1 ? name : `${name} · ${deviceName}` };
  });
}
