import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { createResetForecastReader } from "../lib/codex-reset-forecast.js";
import { readDashboardSource } from "./fixtures/dashboard-source.mjs";

let now = Date.now();
const at = (hours) => new Date(now + hours * 3600000).toISOString();
const watch = (percent, hours = 48) => `<section id="forecast"><span>NEXT ${hours} HOURS</span>
  <div id="forecastMeter" style="width:91%"></div><p id="forecastOdds"><b>${percent}%</b></p></section>
  <script type="application/json" id="initialSource">${JSON.stringify({ retrievedAt: at(0) })}</script>`;
const gpt = (claim, by = at(168)) => JSON.stringify({
  data: { checked_at: at(0), forecast: { claim, by }, extra: "discard" }
});
const calls = [];
let html = watch(0);
let json = gpt(0.794);
const read = createResetForecastReader(async (url, options) => {
  calls.push(url);
  assert.equal(options.redirect, "error");
  assert.ok(options.signal);
  if (url === "https://codexresetwatch.com/") return new Response(html);
  if (json === null) throw new Error("offline");
  return new Response(json);
}, () => now);
const [first, second] = await Promise.all([read(), read()]);
assert.deepEqual(first, {
  watch: { percent: 0, checkedAt: at(0) },
  gptResets: { percent: 79, checkedAt: at(0), by: at(168) }
});
assert.deepEqual(first, second);
assert.deepEqual(await read(), first);
assert.deepEqual(calls, ["https://codexresetwatch.com/", "https://gpt-resets.com/api/v1/status"]);
now += 16 * 60_000;
html = watch(42);
json = null;
assert.deepEqual(await read(), { watch: { percent: 42, checkedAt: at(0) }, gptResets: null });
now += 16 * 60_000;
html = watch(72, 24);
json = gpt(0);
assert.deepEqual(await read(), { watch: null, gptResets: { percent: 0, checkedAt: at(0), by: at(168) } });
for (const [page, payload] of [
  [watch(101), gpt(1.02)], [watch(50, 72), gpt(0.5, at(-1))],
  [watch(50).replace('id="forecastOdds"', 'id="poll"'), gpt(null)],
  [watch(50).replace(at(0), at(-2)), gpt(0.5).replace(at(0), at(-2))],
  [watch(50) + " ".repeat(512 * 1024), "not json"]
]) {
  now += 16 * 60_000;
  html = page;
  json = payload;
  assert.deepEqual(await read(), { watch: null, gptResets: null });
}

now += 16 * 60_000;
html = watch(38).replace(at(0), at(-0.9));
json = gpt(0.7, at(0.1));
assert.equal((await read()).watch.percent, 38);
const requestCount = calls.length;
now += 7 * 60_000;
assert.deepEqual(await read(), { watch: null, gptResets: null }, "cached forecasts expire independently of the network refresh");
assert.equal(calls.length, requestCount);

const element = () => ({ dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} }, closest() { return null; }, setAttribute() {}, querySelector() { return null; }, addEventListener() {}, querySelectorAll: () => [] });
const document = { getElementById: element, querySelector: element, querySelectorAll: () => [], documentElement: element(), addEventListener() {} };
const dictionary = JSON.parse(await readFile(new URL("../public/i18n/en.json", import.meta.url), "utf8"));
const context = vm.createContext({ document, window: {}, navigator: { language: "en", languages: ["en"] },
  localStorage: { getItem() { return null; } }, console, dictionary, first });
vm.runInContext((await readDashboardSource()).replace("\ninit();", ""), context);
vm.runInContext(`
  state.translations = dictionary;
  state.resetForecast = first;
  const weekly = { key: "weekly", label: "Week", windowMinutes: 10080, usedPercent: 12 };
  const bars = (id, providerId, row = weekly) => renderLimitBars({ id, providerId, limitRows: [row] });
`, context);
for (const provider of ['"codex"', '"gpt-fixture", "codex"']) {
  const card = vm.runInContext(`bars(${provider})`, context);
  assert.match(card, /reset-forecast/);
  assert.match(card, /Reset within 48 hours/);
  assert.match(card, /Announcement by/);
  assert.match(card, /<bdi>0%<\/bdi>/);
  assert.match(card, /<bdi>79%<\/bdi>/);
}
assert.doesNotMatch(vm.runInContext('bars("claudeCode")', context), /reset-forecast/);
assert.doesNotMatch(vm.runInContext('bars("codex", "codex", { key: "fiveHour", windowMinutes: 300, usedPercent: 10 })', context), /reset-forecast/);
const historyPanel = vm.runInContext(`
  state.nextForecastCheck = Infinity;
  state.codexResetHistory = { accounts: [{ label: "Account", history: null }] };
  renderCodexResetHistory();
  els.codexResetHistory.innerHTML;
`, context);
assert.match(historyPanel, /^<section class="reset-forecast">/);
assert.match(historyPanel, /Reset within 48 hours[\s\S]*0%[\s\S]*Announcement by[\s\S]*79%[\s\S]*Account/);
const partial = vm.runInContext("state.resetForecast = { watch: first.watch }; renderResetForecast()", context);
assert.match(partial, /Not available/);
assert.match(partial, /<bdi>0%<\/bdi>/);
console.log("Codex reset forecasts: sources, freshness, failures, caching and weekly cards passed.");
