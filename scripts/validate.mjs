#!/usr/bin/env node
// Checks every preset against the field rules of the Restore Hub v1 API (mirrors the server's zod schemas).
import { readdirSync, readFileSync } from "node:fs";

const hex = (v) => /^#[0-9A-Fa-f]{6}$/.test(v);
const snow = (v) => /^\d{17,20}$/.test(v);
const bool = (v) => typeof v === "boolean";
const str = (v) => typeof v === "string";
const url = (v) => v === null || v === "" || (str(v) && /^https?:\/\//.test(v));
const arr = (f, max = 100) => (v) => Array.isArray(v) && v.length <= max && v.every(f);
const oneOf = (...xs) => (v) => xs.includes(v);
const events = ["member.verified", "member.unverified", "member.token_revoked", "member.joined_guild", "member.left_guild", "member.role_changed", "pull.completed", "pull.failed"];

const rules = {
  widgets: {
    required: ["isEnabled", "allowedOrigins", "buttonText", "buttonColor", "buttonTextColor"],
    fields: {
      isEnabled: bool, allowedOrigins: arr((o) => /^https?:\/\/[^/]+$/.test(o), 20),
      buttonText: (v) => str(v) && v.length >= 1 && v.length <= 60, buttonColor: hex, buttonTextColor: hex,
      autoPullEnabled: bool, autoPullTargetGuildId: (v) => v === null || snow(v), autoPullRoleId: (v) => v === null || snow(v),
      buttonPosition: oneOf("bottom-right", "bottom-left", "inline"), buttonStyle: oneOf("floating", "inline"),
      showBranding: bool, successRedirectUrl: url, webhookUrl: url, webhookEvents: arr(oneOf(...events), 8),
      watchRoleIds: arr(snow, 50), scopeConnections: bool, scopeRoleConnections: bool, scopeGuildMembers: bool,
      scopeAccessTokenShare: bool, nativeVerifyEnabled: bool, verifyAction: oneOf("GIVE_ROLE", "REMOVE_ROLE", "BOTH"),
      giveRoleIds: (v) => v === null || arr(snow)(v), removeRoleIds: (v) => v === null || arr(snow)(v),
    },
  },
  security: {
    required: [],
    fields: {
      vpnBlockEnabled: bool, altDetectEnabled: bool, firewallEnabled: bool, antiNukeEnabled: bool, antiRaidEnabled: bool,
      minAccountAgeDays: (v) => Number.isInteger(v) && v >= 0 && v <= 3650, blockTor: bool, blockDatacenters: bool,
      blockWireless: bool, blockScammers: bool, captchaType: oneOf("NONE", "TURNSTILE"),
    },
  },
  "verify-pages": {
    required: [],
    fields: Object.fromEntries(["title", "welcomeMessage", "buttonText", "backgroundImage", "iconUrl"].map((k) => [k, str])
      .concat([["backgroundEffect", oneOf("NONE", "PARTICLES", "GRADIENT_WAVE", "FIREWORKS", "BOUNCING_LOGO", "MATRIX_RAIN")], ["buttonColor", hex], ["backgroundColor", hex], ["customDomain", (v) => v === null || str(v)]])),
  },
  firewall: {
    array: true, required: ["type", "value", "action"],
    fields: { type: oneOf("IP", "ASN", "COUNTRY", "USER_AGENT"), value: (v) => str(v) && v.length > 0, action: oneOf("BLOCK", "ALLOW"), note: str },
  },
};

export function check(kind, data) {
  const r = rules[kind];
  const items = r.array ? (Array.isArray(data) ? data : [null]) : [data];
  const errs = [];
  items.forEach((o, i) => {
    const at = r.array ? `[${i}].` : "";
    if (!o || typeof o !== "object" || Array.isArray(o)) return errs.push(`${at}must be an object`);
    for (const k of r.required) if (!(k in o)) errs.push(`${at}${k} is required`);
    for (const [k, v] of Object.entries(o)) {
      if (!r.fields[k]) errs.push(`${at}${k} is not a known field`);
      else if (!r.fields[k](v)) errs.push(`${at}${k} has an invalid value: ${JSON.stringify(v)}`);
    }
  });
  return errs;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let n = 0, bad = 0;
  for (const kind of Object.keys(rules)) {
    for (const f of readdirSync(kind).filter((f) => f.endsWith(".json"))) {
      n++;
      const errs = check(kind, JSON.parse(readFileSync(`${kind}/${f}`, "utf8")));
      if (errs.length) { bad++; console.error(`${kind}/${f}:\n  ${errs.join("\n  ")}`); }
    }
  }
  if (bad) { console.error(`\n✗ ${bad} of ${n} presets invalid`); process.exit(1); }
  console.log(`✓ ${n} presets valid`);
}
