"use strict";

const CACHE_MS = 15 * 60_000;
const MAX_AGE_MS = 60 * 60_000;
const MAX_BYTES = 512 * 1024;

function timestamp(value) {
  return typeof value === "string" && /^\d{4}-\d\d-\d\dT/.test(value) ? Date.parse(value) : NaN;
}

function estimate(percent, checkedAt, now) {
  const age = now - timestamp(checkedAt);
  if (!(age >= -5 * 60_000 && age <= MAX_AGE_MS) ||
      !Number.isFinite(percent) || percent < 0 || percent > 100) return null;
  return { percent: Math.round(percent), checkedAt: new Date(checkedAt).toISOString() };
}

function parseGptResets(body, now) {
  const { data } = JSON.parse(body);
  const forecast = data?.forecast;
  if (typeof forecast?.claim !== "number" || data.scheduled_reset) return null;
  const by = timestamp(forecast.by);
  if (!(by > now && by <= now + 8 * 86_400_000)) return null;
  const result = estimate(forecast.claim * 100, data.checked_at, now);
  return result && { ...result, by: new Date(by).toISOString() };
}

function parseResetWatch(html, now) {
  // The meter and reader poll are separate figures. Only accept the published 48h odds.
  const section = html.match(/<section\b[^>]*\bid="forecast"[^>]*>([\s\S]*?)<\/section>/i)?.[1];
  if (!section || !/\bNEXT 48 HOURS\b/i.test(section) || /id="forecastCall"[^>]*>\s*Announced/i.test(section)) return null;
  const odds = section.match(/\bid="forecastOdds"[^>]*>\s*<b>\s*(\d{1,3})%\s*<\/b>/i);
  const source = html.match(/<script\b[^>]*\bid="initialSource"[^>]*>([\s\S]*?)<\/script>/i);
  if (!odds || !source) return null;
  return estimate(Number(odds[1]), JSON.parse(source[1]).retrievedAt, now);
}

async function readSource(url, parse, fetchImpl, now) {
  try {
    const response = await fetchImpl(url, { redirect: "error", signal: AbortSignal.timeout(5000) });
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      return null;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.length;
      if (size > MAX_BYTES) return null;
      chunks.push(chunk);
    }
    return parse(Buffer.concat(chunks).toString("utf8"), now);
  } catch {
    return null;
  }
}

// One public snapshot for all devices and accounts. Coalesce concurrent readers,
// including failed attempts, without holding up local quota collection.
function createResetForecastReader(fetchImpl = fetch, clock = Date.now) {
  let snapshot;
  let refreshAt = 0;
  return async function readResetForecast() {
    const now = clock();
    if (!snapshot || now >= refreshAt) {
      refreshAt = now + CACHE_MS;
      snapshot = Promise.all([
        readSource("https://codexresetwatch.com/", parseResetWatch, fetchImpl, now),
        readSource("https://gpt-resets.com/api/v1/status", parseGptResets, fetchImpl, now)
      ]);
    }
    const [watch, gptResets] = await snapshot;
    const current = clock();
    const fresh = (value) => value && current - timestamp(value.checkedAt) <= MAX_AGE_MS &&
      (!value.by || timestamp(value.by) > current) ? value : null;
    return { watch: fresh(watch), gptResets: fresh(gptResets) };
  };
}

module.exports = { createResetForecastReader };
