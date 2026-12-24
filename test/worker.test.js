import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../src/index.js";
import { THEME_INIT_SCRIPT } from "../src/assets.js";
import { CONTENT_SECURITY_POLICY, THEME_SCRIPT_HASH } from "../src/template.js";

const BASE = "https://example.test";

async function get(pathname) {
  return worker.fetch(new Request(BASE + pathname));
}

async function postForm(fields) {
  return worker.fetch(
    new Request(BASE + "/", {
      method: "POST",
      body: new URLSearchParams(fields),
    }),
  );
}

test("CSP hash matches the inline theme script", () => {
  const hash =
    "sha256-" + createHash("sha256").update(THEME_INIT_SCRIPT).digest("base64");
  assert.equal(hash, THEME_SCRIPT_HASH);
  assert.ok(CONTENT_SECURITY_POLICY.includes(`'${hash}'`));
});

test("GET / renders the form with security headers and local assets", async () => {
  const response = await get("/");
  assert.equal(response.status, 200);
  assert.equal(
    response.headers.get("content-type"),
    "text/html; charset=utf-8",
  );
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.equal(
    response.headers.get("content-security-policy"),
    CONTENT_SECURITY_POLICY,
  );

  const html = await response.text();
  assert.match(html, /Warframe Bless Helper/);
  assert.match(html, /id="theme-select"/);
  assert.match(html, /id="affinity_bless"/);
  assert.match(html, /href="\/assets\/app\.css"/);
  assert.match(html, /src="\/assets\/app\.js"/);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net/);
  assert.doesNotMatch(html, /bootstrap/i);
});

test("asset routes serve CSS and JS", async () => {
  const css = await get("/assets/app.css");
  assert.equal(css.status, 200);
  assert.equal(css.headers.get("content-type"), "text/css; charset=utf-8");
  assert.match(await css.text(), /--bg:/);

  const js = await get("/assets/app.js");
  assert.equal(js.status, 200);
  assert.equal(
    js.headers.get("content-type"),
    "text/javascript; charset=utf-8",
  );
  assert.match(await js.text(), /navigator\.clipboard/);
});

test("unknown paths and unsupported methods return proper errors", async () => {
  const notFound = await get("/nope");
  assert.equal(notFound.status, 404);
  assert.equal(await notFound.text(), "Not Found");

  const assetPost = await worker.fetch(
    new Request(BASE + "/assets/app.css", { method: "POST" }),
  );
  assert.equal(assetPost.status, 405);
  assert.equal(assetPost.headers.get("allow"), "GET");

  const rootPut = await worker.fetch(
    new Request(BASE + "/", { method: "PUT" }),
  );
  assert.equal(rootPut.status, 405);
  assert.equal(rootPut.headers.get("allow"), "GET, POST");
});

test("POST valid form returns exact generated messages", async () => {
  const response = await postForm({
    region: "eu",
    relay_name: "strata",
    relay_instance: "2",
    affinity_bless: "Alice",
    credit_bless: "Bob",
    resource_bless: "",
    damage_bless: "",
    health_bless: "",
    shield_bless: "",
    backup_bless: "Dave",
  });
  assert.equal(response.status, 200);
  assert.equal(
    response.headers.get("content-type"),
    "text/html; charset=utf-8",
  );

  const html = await response.text();
  assert.match(html, /!bless eu strata 2 \d+ min affinity credit/);
  assert.match(
    html,
    /BLESSING ROLES: @Alice -&gt; Affinity \| @Bob -&gt; Credit \| @Dave -&gt; Backup {2}\| Blessing in \d+ minutes/,
  );
  assert.match(html, /Reminder for bless at Strata 2 in Europe region\./);
  assert.match(html, /Roll call\. @Alice @Bob :clem:/);
  assert.match(html, /Thanks to Alice, Bob for blessing/);
  // Form values are preserved after submitting.
  assert.match(html, /value="Alice"/);
  assert.match(html, /value="Dave"/);
});

test("POST escapes XSS payloads in output and form repopulation", async () => {
  const payload = "<img src=x onerror=alert(1)>";
  const response = await postForm({
    region: "as",
    relay_name: "larunda",
    relay_instance: "1",
    affinity_bless: payload,
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(!html.includes(payload));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(
    html.includes("@&lt;img src=x onerror=alert(1)&gt; -&gt; Affinity"),
  );
});

test("POST escapes attribute injection in form values on validation error", async () => {
  const response = await postForm({
    region: "invalid",
    relay_name: "larunda",
    relay_instance: "1",
    affinity_bless: '"><script>alert(1)</script>',
  });
  assert.equal(response.status, 400);
  const html = await response.text();
  assert.match(html, /Please choose a valid region\./);
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.ok(
    html.includes('value="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;"'),
  );
});

test("POST missing setup fields returns 400 instead of crashing", async () => {
  const response = await postForm({});
  assert.equal(response.status, 400);
  const html = await response.text();
  assert.match(html, /Please choose a valid region\./);
  assert.match(html, /Please choose a valid relay\./);
  assert.match(html, /Please choose a valid relay instance\./);
});

test("POST unparseable body returns 400", async () => {
  const response = await worker.fetch(
    new Request(BASE + "/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"not":"form data"}',
    }),
  );
  assert.equal(response.status, 400);
  assert.match(await response.text(), /Invalid form submission\./);
});
