export const REGIONS = [
  { id: "as", name: "Asia" },
  { id: "eu", name: "Europe" },
  { id: "na", name: "NorthAmerica" },
];

export const RELAYS = [
  { id: "larunda", name: "Larunda" },
  { id: "strata", name: "Strata" },
  { id: "kronia", name: "Kronia" },
  { id: "maroo", name: "Maroo" },
  { id: "orcus", name: "Orcus" },
];

export const RELAY_INSTANCES = ["1", "2", "3", "69"];

export const BLESS_TYPES = [
  { id: "affinity", name: "Affinity", field: "affinity_bless" },
  { id: "credit", name: "Credit", field: "credit_bless" },
  { id: "resource", name: "Resource", field: "resource_bless" },
  { id: "damage", name: "Damage", field: "damage_bless" },
  { id: "health", name: "Health", field: "health_bless" },
  { id: "shield", name: "Shield", field: "shield_bless" },
];

export const BACKUP_FIELD = "backup_bless";

const REGION_NAMES = new Map(REGIONS.map((region) => [region.id, region.name]));
const RELAY_IDS = new Set(RELAYS.map((relay) => relay.id));

const FORM_FIELDS = [
  "region",
  "relay_name",
  "relay_instance",
  ...BLESS_TYPES.map((type) => type.field),
  BACKUP_FIELD,
];

export function defaultForm() {
  return {
    region: "as",
    relay_name: "larunda",
    relay_instance: "1",
    affinity_bless: "",
    credit_bless: "",
    resource_bless: "",
    damage_bless: "",
    health_bless: "",
    shield_bless: "",
    backup_bless: "",
  };
}

/**
 * Normalise and validate raw form input.
 *
 * @param {Record<string, unknown>} raw
 */
export function normalizeInput(raw = {}) {
  /** @type {Record<string, string>} */
  const form = {};

  for (const field of FORM_FIELDS) {
    let value = String(raw[field] ?? "").trim();
    if (field.endsWith("_bless")) {
      // Users sometimes type usernames with a leading @.
      value = value.replace(/^@+/, "").trim();
    }
    form[field] = value;
  }

  /** @type {string[]} */
  const errors = [];
  if (!REGION_NAMES.has(form.region)) {
    errors.push("Please choose a valid region.");
  }
  if (!RELAY_IDS.has(form.relay_name)) {
    errors.push("Please choose a valid relay.");
  }
  if (!RELAY_INSTANCES.includes(form.relay_instance)) {
    errors.push("Please choose a valid relay instance.");
  }

  const values = {
    region: form.region,
    relayName: form.relay_name,
    relayInstance: form.relay_instance,
    blessers: Object.fromEntries(
      BLESS_TYPES.map((type) => [type.id, form[type.field] ?? ""]),
    ),
    backup: form.backup_bless ?? "",
  };

  return { form, values, errors, valid: errors.length === 0 };
}

/**
 * Build the blessing messages. Output format is kept identical to the original app.
 *
 * @param {ReturnType<typeof normalizeInput>['values']} values
 * @param {Date} [now]
 * @returns {{ label: string, content: string }[]}
 */
export function generateBlessings(values, now = new Date()) {
  const nextHour = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours() + 1,
    0,
    0,
    0,
  );
  const waitMinutes = Math.floor((nextHour.getTime() - now.getTime()) / 60000);

  /** @type {{ label: string, content: string }[]} */
  const lines = [];

  const activeBlessers = BLESS_TYPES.map((type) => ({
    user: values.blessers[type.id],
    type,
  })).filter((blesser) => blesser.user);

  const activeIds = activeBlessers.map((blesser) => blesser.type.id).join(" ");
  const blessCommand =
    `!bless ${values.region} ${values.relayName} ${values.relayInstance} ${waitMinutes} min ` +
    activeIds;
  lines.push({ label: "Bot Command", content: blessCommand });

  let rolesMessage = "BLESSING ROLES: ";
  for (const blesser of activeBlessers) {
    rolesMessage += `@${blesser.user} -> ${blesser.type.name} | `;
  }
  if (values.backup) {
    rolesMessage += `@${values.backup} -> Backup  | `;
  }
  rolesMessage += `Blessing in ${waitMinutes} minutes`;
  lines.push({ label: "Squad Message", content: rolesMessage });

  const regionName = REGION_NAMES.get(values.region) ?? "Unknown";
  const relayName =
    values.relayName.charAt(0).toUpperCase() + values.relayName.slice(1);
  const nagMessage = `Reminder for bless at ${relayName} ${values.relayInstance} in ${regionName} region. You'll be on`;

  for (const blesser of activeBlessers) {
    lines.push({
      label: `Whisper ${blesser.user}`,
      content: `/w ${blesser.user} ${nagMessage} ${blesser.type.name}`,
    });
  }

  if (activeBlessers.length > 0) {
    const rollCallUsers = activeBlessers.map((blesser) => blesser.user);
    lines.push({
      label: "Roll Call",
      content: `Roll call. @${rollCallUsers.join(" @")} :clem:`,
    });
    lines.push({
      label: "Thank You",
      content: `Thanks to ${rollCallUsers.join(", ")} for blessing`,
    });
  }

  return lines;
}
