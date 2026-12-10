import test from "node:test";
import assert from "node:assert/strict";
import { check } from "./validate.mjs";

test("validator rejects bad presets", () => {
  assert.deepEqual(check("security", { captchaType: "TURNSTILE" }), []);
  assert.match(check("security", { captchaType: "HCAPTCHA" })[0], /captchaType/);
  assert.match(check("security", { vpnDetection: true })[0], /not a known field/);
  assert.match(check("verify-pages", { backgroundEffect: "snow" })[0], /backgroundEffect/);
  assert.match(check("widgets", { isEnabled: true })[0], /allowedOrigins is required/);
  assert.match(check("firewall", [{ type: "IP", value: "1.2.3.4", action: "DENY" }])[0], /action/);
});
