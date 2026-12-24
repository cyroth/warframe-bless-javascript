import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeInput,
  generateBlessings,
  defaultForm,
} from "../src/blessings.js";

test("normalizeInput trims values and strips leading @ from usernames", () => {
  const result = normalizeInput({
    region: " eu ",
    relay_name: " strata ",
    relay_instance: " 2 ",
    affinity_bless: "  @Alice ",
    credit_bless: "Bob",
    resource_bless: "@@Carol",
    damage_bless: "   ",
    health_bless: "@",
    shield_bless: "Dave",
    backup_bless: " @Backup ",
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.form.affinity_bless, "Alice");
  assert.equal(result.form.resource_bless, "Carol");
  assert.equal(result.form.damage_bless, "");
  assert.equal(result.form.health_bless, "");
  assert.equal(result.form.backup_bless, "Backup");
  assert.deepEqual(result.values, {
    region: "eu",
    relayName: "strata",
    relayInstance: "2",
    blessers: {
      affinity: "Alice",
      credit: "Bob",
      resource: "Carol",
      damage: "",
      health: "",
      shield: "Dave",
    },
    backup: "Backup",
  });
});

test("normalizeInput reports errors for missing or invalid setup fields", () => {
  const result = normalizeInput({});

  assert.equal(result.valid, false);
  assert.deepEqual(result.errors, [
    "Please choose a valid region.",
    "Please choose a valid relay.",
    "Please choose a valid relay instance.",
  ]);
});

test("generateBlessings keeps the original output format for a full form", () => {
  const { values } = normalizeInput({
    region: "eu",
    relay_name: "strata",
    relay_instance: "2",
    affinity_bless: "Alice",
    credit_bless: "Bob",
    resource_bless: "Carol",
    damage_bless: "",
    health_bless: "",
    shield_bless: "",
    backup_bless: "Dave",
  });

  const now = new Date(2026, 0, 1, 12, 34, 0);
  assert.deepEqual(generateBlessings(values, now), [
    {
      label: "Bot Command",
      content: "!bless eu strata 2 26 min affinity credit resource",
    },
    {
      label: "Squad Message",
      content:
        "BLESSING ROLES: @Alice -> Affinity | @Bob -> Credit | @Carol -> Resource | @Dave -> Backup  | Blessing in 26 minutes",
    },
    {
      label: "Whisper Alice",
      content:
        "/w Alice Reminder for bless at Strata 2 in Europe region. You'll be on Affinity",
    },
    {
      label: "Whisper Bob",
      content:
        "/w Bob Reminder for bless at Strata 2 in Europe region. You'll be on Credit",
    },
    {
      label: "Whisper Carol",
      content:
        "/w Carol Reminder for bless at Strata 2 in Europe region. You'll be on Resource",
    },
    {
      label: "Roll Call",
      content: "Roll call. @Alice @Bob @Carol :clem:",
    },
    {
      label: "Thank You",
      content: "Thanks to Alice, Bob, Carol for blessing",
    },
  ]);
});

test("generateBlessings handles no active blessers and rounds wait time down", () => {
  const { values } = normalizeInput({
    region: "as",
    relay_name: "larunda",
    relay_instance: "1",
  });

  const now = new Date(2026, 0, 1, 12, 59, 0);
  assert.deepEqual(generateBlessings(values, now), [
    { label: "Bot Command", content: "!bless as larunda 1 1 min " },
    {
      label: "Squad Message",
      content: "BLESSING ROLES: Blessing in 1 minutes",
    },
  ]);
});

test("generateBlessings uses the full hour when called exactly on the hour", () => {
  const { values } = normalizeInput({
    region: "na",
    relay_name: "maroo",
    relay_instance: "69",
  });

  const now = new Date(2026, 0, 1, 12, 0, 0);
  assert.deepEqual(generateBlessings(values, now), [
    { label: "Bot Command", content: "!bless na maroo 69 60 min " },
    {
      label: "Squad Message",
      content: "BLESSING ROLES: Blessing in 60 minutes",
    },
  ]);
});

test("generateBlessings includes a backup without active blessers", () => {
  const { values } = normalizeInput({
    region: "na",
    relay_name: "orcus",
    relay_instance: "3",
    backup_bless: "Backup",
  });

  const now = new Date(2026, 0, 1, 12, 34, 0);
  assert.deepEqual(generateBlessings(values, now), [
    { label: "Bot Command", content: "!bless na orcus 3 26 min " },
    {
      label: "Squad Message",
      content: "BLESSING ROLES: @Backup -> Backup  | Blessing in 26 minutes",
    },
  ]);
});

test("defaultForm returns the default selection", () => {
  assert.deepEqual(defaultForm(), {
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
  });
});
