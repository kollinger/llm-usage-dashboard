#!/usr/bin/env node

import { readdir, readFile, writeFile } from "node:fs/promises";

const APP_JS = new URL("../public/app.js", import.meta.url);
const I18N_DIR = new URL("../public/i18n/", import.meta.url);
const ECB_DAILY_XML_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
const PRICING_CATALOG_VERSION = "2026.12.08.1";
const PRICING_REVIEW_DATE = "2026-12-08";
const BASELINE_SOURCE_REVIEW_DATE = "2026-09-25";
const BENCHMARK_REVIEW_DATE = "2026-11-22";
const PRICING_MAX_AGE_DAYS = 45;

const REQUIRED_PROVIDER_COVERAGE = [
  "Alibaba",
  "Anthropic",
  "DeepSeek",
  "Google",
  "Kimi",
  "MiniMax",
  "Mistral",
  "OpenAI",
  "StepFun",
  "xAI",
  "Z.AI"
];

const REQUIRED_MODEL_COVERAGE = [
  "Claude Fable 5.2",
  "Claude Haiku 5.5",
  "Claude Opus 5.5",
  "Claude Sonnet 5.5",
  "Claude Fable 5",
  "Claude Haiku 4.5",
  "Claude Mythos 5",
  "Claude Opus 4.8",
  "Claude Sonnet 5",
  "Claude Sonnet 4.6",
  "GPT-6.2 Astra",
  "GPT-6.2 Sol",
  "GPT-6.1 Terra",
  "GPT-6 Astra",
  "GPT-6 Sol",
  "GPT-6.1 Sol",
  "GPT-6 Luna",
  "GPT-5.6 Sol",
  "GPT-5.6 Terra",
  "GPT-5.6 Luna",
  "GPT-5.5 Pro",
  "GPT-5.4 Pro",
  "GPT-5.4 Nano",
  "GLM-5.4",
  "GLM-5.3",
  "GLM-5.2",
  "GLM-4.7-FlashX",
  "Gemini 3.1 Pro Preview",
  "Gemini 4 Carbon",
  "Gemini 4 Hydrogen",
  "Gemini 4 Neon",
  "Gemini 3.8 Flash",
  "Grok 4.7",
  "Grok 4.6",
  "Grok 4.3",
  "Grok Build 0.1",
  "Kimi K3",
  "Kimi K3.1 Pro",
  "MiniMax M4",
  "MiniMax M3",
  "Mistral Large 2",
  "Mistral Large 4",
  "Mistral Large 3",
  "Mistral Medium 3.5",
  "Qwen3.7-Max",
  "Qwen4-Max",
  "Qwen3.8-Max",
  "Qwen3-Max",
  "step-5",
  "step-3.7-flash"
];

// Pricing reviewed from official provider pricing/model pages. Unknown values are
// kept as null so the UI can expose gaps instead of treating them as zero-cost.
const rawPricingModels = [
  {
    provider: "OpenAI",
    model: "GPT-6.2 Astra",
    aliases: ["gpt-6.2-astra"],
    region: "API/Codex",
    inputUsd: 8,
    cacheWriteUsd: 10,
    cachedInputUsd: 0.4,
    outputUsd: 40,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Short-context Standard API rates with 30-minute cache writes. 12-hour writes cost $20/1M. Above 272K input tokens, input/cache rates double and output is 1.5x for the full request."
  },
  {
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    aliases: ["gpt-6.2-sol"],
    region: "API/Codex",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.1,
    outputUsd: 10,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Short-context Standard API rates with 30-minute cache writes. 12-hour writes cost $5/1M. Above 272K input tokens, input/cache rates double and output is 1.5x for the full request."
  },
  {
    provider: "OpenAI",
    model: "GPT-6 Astra",
    aliases: ["gpt-6-astra"],
    region: "API/Codex",
    inputUsd: 10,
    cacheWriteUsd: 12.5,
    cachedInputUsd: 1,
    outputUsd: 50,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6-astra",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Over 272K input tokens: 2x input/cache rates and 1.5x output for the full request."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.6 Sol",
    aliases: ["gpt-5.6-sol", "gpt-5-6-sol", "gpt-5.6", "gpt-5-6"],
    region: "API/Codex",
    inputUsd: 5,
    cacheWriteUsd: 6.25,
    cachedInputUsd: 0.5,
    outputUsd: 30,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.6-sol",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Current Standard rates after the promotion ended November 30, 2026. Above 272K input tokens, input is 2x and output is 1.5x. The cache write rate is for 30 minutes."
  },
  {
    provider: "OpenAI",
    model: "GPT-6 Sol",
    aliases: ["gpt-6-sol", "gpt-6.0-sol", "gpt-6-0-sol"],
    region: "API/Codex",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.2,
    outputUsd: 10,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6-sol",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Over 272K input tokens: 2x input/cache rates and 1.5x output for the full request. Batch and Flex are 50% of Standard rates."
  },
  {
    provider: "OpenAI",
    model: "GPT-6.1 Sol",
    aliases: ["gpt-6.1-sol", "gpt-6-1-sol"],
    region: "API/Codex",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.1,
    outputUsd: 10,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Over 272K input tokens: 2x input/cache rates and 1.5x output for the full request. Fast is 2x Standard; Batch and Flex are 50% of Standard rates."
  },
  {
    provider: "OpenAI",
    model: "GPT-6.1 Terra",
    aliases: ["gpt-6.1-terra"],
    region: "API/Codex",
    inputUsd: 1,
    cacheWriteUsd: 1.25,
    cachedInputUsd: 0.05,
    outputUsd: 5,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Short-context Standard API rates with 30-minute cache writes. 12-hour writes cost $2.50/1M. Above 272K input tokens, input/cache rates double and output is 1.5x for the full request."
  },
  {
    provider: "OpenAI",
    model: "GPT-6 Luna",
    aliases: ["gpt-6-luna", "gpt-6.0-luna", "gpt-6-0-luna"],
    region: "API/Codex",
    inputUsd: 0.1,
    cacheWriteUsd: 0.125,
    cachedInputUsd: 0.01,
    outputUsd: 0.5,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6-luna",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Over 272K input tokens: 2x input/cache rates and 1.5x output for the full request. Batch and Flex are 50% of Standard rates."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.6 Terra",
    aliases: ["gpt-5.6-terra", "gpt-5-6-terra"],
    region: "API/Codex",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.2,
    outputUsd: 12,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.6-terra",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "OpenAI",
    model: "GPT-5.6 Luna",
    aliases: ["gpt-5.6-luna", "gpt-5-6-luna"],
    region: "API/Codex",
    inputUsd: 0.2,
    cacheWriteUsd: 0.25,
    cachedInputUsd: 0.02,
    outputUsd: 1.2,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.6-luna",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "OpenAI",
    model: "GPT-5.5",
    aliases: ["gpt-5.5", "gpt-5.5-2026-04-23", "gpt-5-5"],
    region: "API/Codex",
    inputUsd: 5,
    cachedInputUsd: 0.5,
    outputUsd: 30,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.5",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "OpenAI",
    model: "GPT-5.5 Pro",
    aliases: ["gpt-5.5-pro", "gpt-5.5-pro-2026-04-23", "gpt-5-5-pro"],
    region: "API/Codex",
    inputUsd: 30,
    cachedInputUsd: 30,
    outputUsd: 180,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.5-pro",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Cached inputs receive no discount and use the normal input rate."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.4",
    aliases: ["gpt-5.4", "gpt-5.4-2026-03-05", "gpt-5-4"],
    region: "API/Codex",
    inputUsd: 2.5,
    cachedInputUsd: 0.25,
    outputUsd: 15,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "OpenAI",
    model: "GPT-5.4 Pro",
    aliases: ["gpt-5.4-pro", "gpt-5.4-pro-2026-03-05", "gpt-5-4-pro"],
    region: "API/Codex",
    inputUsd: 30,
    cachedInputUsd: 30,
    outputUsd: 180,
    contextTokens: 1_050_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4-pro",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Cached inputs receive no discount and use the normal input rate."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.4 Mini",
    aliases: ["gpt-5.4-mini", "gpt-5.4-mini-2026-03-17", "gpt-5-4-mini"],
    region: "Codex",
    inputUsd: 0.75,
    cachedInputUsd: 0.075,
    outputUsd: 4.5,
    contextTokens: 400_000,
    maxOutputTokens: 128_000,
    source: "OpenAI Codex",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4-mini",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "OpenAI",
    model: "GPT-5.4 Nano",
    aliases: ["gpt-5.4-nano", "gpt-5.4-nano-2026-03-17", "gpt-5-4-nano"],
    region: "API/Codex",
    inputUsd: 0.2,
    cachedInputUsd: 0.02,
    outputUsd: 1.25,
    availability: "deprecated",
    contextTokens: 400_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4-nano",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "API shutdown is scheduled for April 1, 2027."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.3-Codex",
    aliases: ["gpt-5.3-codex", "gpt-5-3-codex", "gpt-5.3"],
    region: "Codex",
    inputUsd: 1.75,
    cachedInputUsd: 0.175,
    outputUsd: 14,
    availability: "deprecated",
    contextTokens: 400_000,
    maxOutputTokens: 128_000,
    source: "OpenAI Codex",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.3-codex",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "API shutdown is scheduled for April 1, 2027."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.3-Codex-Spark",
    aliases: ["gpt-5.3-codex-spark", "gpt-5-3-codex-spark", "codex-spark"],
    region: "Codex Spark",
    inputUsd: null,
    cachedInputUsd: null,
    outputUsd: null,
    priceStatus: "unknown",
    availability: "deprecated",
    contextTokens: 128_000,
    maxOutputTokens: null,
    source: "OpenAI Codex",
    sourceUrl: "https://learn.chatgpt.com/docs/models#deprecated-codex-models",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Research preview retired on September 14, 2026. OpenAI documented a 128K context window and did not publish a Standard API token tariff."
  },
  {
    provider: "OpenAI",
    model: "GPT-5.2",
    aliases: ["gpt-5.2", "gpt-5.2-2025-12-11", "gpt-5-2"],
    region: "Legacy",
    inputUsd: 1.75,
    cachedInputUsd: 0.175,
    outputUsd: 14,
    contextTokens: 400_000,
    maxOutputTokens: 128_000,
    source: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.2",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Anthropic",
    model: "Claude Fable 5.2",
    aliases: ["claude-fable-5-2", "global.anthropic.claude-fable-5-2"],
    region: "Global",
    inputUsd: 8,
    cacheWriteUsd: 10,
    cachedInputUsd: 0.2,
    outputUsd: 40,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $16/MTok. Fast mode is 2x Standard."
  },
  {
    provider: "Anthropic",
    model: "Claude Fable 5.1",
    aliases: ["claude-fable-5-1", "anthropic.claude-fable-5-1", "global.anthropic.claude-fable-5-1"],
    region: "Global",
    inputUsd: 10,
    cacheWriteUsd: 12.5,
    cachedInputUsd: 0.25,
    outputUsd: 50,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $20/MTok."
  },
  {
    provider: "Anthropic",
    model: "Claude Fable 5",
    aliases: ["claude-fable-5", "anthropic.claude-fable-5"],
    region: "Global",
    inputUsd: 10,
    cacheWriteUsd: 12.5,
    cachedInputUsd: 1,
    outputUsd: 50,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Anthropic",
    model: "Claude Mythos 5.2",
    aliases: ["claude-mythos-5-2", "global.anthropic.claude-mythos-5-2"],
    region: "Limited availability",
    inputUsd: 8,
    cacheWriteUsd: 10,
    cachedInputUsd: 0.2,
    outputUsd: 40,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    availability: "preview",
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Restricted access. 1h cache writes: $16/MTok. Fast mode is 2x Standard."
  },
  {
    provider: "Anthropic",
    model: "Claude Mythos 5.1",
    aliases: ["claude-mythos-5-1", "anthropic.claude-mythos-5-1", "global.anthropic.claude-mythos-5-1"],
    region: "Limited availability",
    inputUsd: 10,
    cacheWriteUsd: 12.5,
    cachedInputUsd: 0.25,
    outputUsd: 50,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    availability: "preview",
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Restricted access. 1h cache writes: $20/MTok."
  },
  {
    provider: "Anthropic",
    model: "Claude Mythos 5",
    aliases: ["claude-mythos-5", "anthropic.claude-mythos-5"],
    region: "Limited availability",
    inputUsd: 10,
    cacheWriteUsd: 12.5,
    cachedInputUsd: 1,
    outputUsd: 50,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    availability: "preview",
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Invitation-only Project Glasswing model with Fable 5 specs and pricing."
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 5.5",
    aliases: ["claude-opus-5-5", "anthropic.claude-opus-5-5"],
    region: "Global",
    inputUsd: 4,
    cacheWriteUsd: 5,
    cachedInputUsd: 0.2,
    outputUsd: 20,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $8/MTok. Fast mode is 2x Standard."
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 5",
    aliases: ["claude-opus-5", "anthropic.claude-opus-5", "global.anthropic.claude-opus-5"],
    region: "Global",
    inputUsd: 5,
    cacheWriteUsd: 6.25,
    cachedInputUsd: 0.5,
    outputUsd: 25,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $10/MTok. Preview Fast mode is 2x Standard."
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 4.8",
    aliases: [
      "claude-opus-4-8",
      "anthropic.claude-opus-4-8",
      "claude-opus-4.8",
      "claude-opus-4-7",
      "claude-opus-4-6"
    ],
    region: "Global",
    inputUsd: 5,
    cacheWriteUsd: 6.25,
    cachedInputUsd: 0.5,
    outputUsd: 25,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 4.5",
    aliases: ["claude-opus-4-5", "claude-opus-4-5-20251101", "global.anthropic.claude-opus-4-5-20251101-v1:0", "claude-opus-4-5@20251101"],
    region: "Global",
    inputUsd: 5,
    cacheWriteUsd: 6.25,
    cachedInputUsd: 0.5,
    outputUsd: 25,
    contextTokens: 200_000,
    maxOutputTokens: 64_000,
    availability: "deprecated",
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $10/MTok. Claude API retirement is scheduled for January 22, 2027."
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    aliases: ["claude-sonnet-5-5", "anthropic.claude-sonnet-5-5"],
    region: "Global",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.1,
    outputUsd: 10,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "First-party global standard rates. 1h cache writes: $4/MTok."
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5",
    aliases: [
      "claude-sonnet-5",
      "anthropic.claude-sonnet-5",
      "claude-sonnet-5-0"
    ],
    region: "Global",
    inputUsd: 2,
    cacheWriteUsd: 2.5,
    cachedInputUsd: 0.2,
    outputUsd: 10,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Current first-party global API rates. US-only inference carries a 1.1x multiplier."
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 4.6",
    aliases: [
      "claude-sonnet-4-6",
      "anthropic.claude-sonnet-4-6",
      "claude-sonnet-4.6",
      "claude-sonnet-4-5",
      "claude-sonnet-4"
    ],
    region: "Global",
    inputUsd: 3,
    cacheWriteUsd: 3.75,
    cachedInputUsd: 0.3,
    outputUsd: 15,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    aliases: ["claude-haiku-5-5", "anthropic.claude-haiku-5-5"],
    region: "Global <=100k",
    inputUsd: 0.1,
    cacheWriteUsd: 0.125,
    cachedInputUsd: 0.01,
    outputUsd: 0.5,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard rates for prompts up to 100K input tokens. Above 100K, per MTok: $0.50 input, $0.05 cache read, $0.625 5m cache write and $2.50 output. 1h cache writes are $0.20/MTok up to 100K and $1.00/MTok above 100K."
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 4.5",
    aliases: [
      "claude-haiku-4-5",
      "claude-haiku-4-5-20251001",
      "anthropic.claude-haiku-4-5-20251001-v1:0"
    ],
    region: "Global",
    inputUsd: 1,
    cacheWriteUsd: 1.25,
    cachedInputUsd: 0.1,
    outputUsd: 5,
    contextTokens: 200_000,
    maxOutputTokens: 64_000,
    source: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing#model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Kimi",
    model: "Kimi K3.1 Pro",
    aliases: ["kimi-k3.1-pro"],
    region: "International API",
    inputUsd: 2,
    cacheWriteUsd: 2,
    cachedInputUsd: 0.2,
    outputUsd: 10,
    contextTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The listed cache-write rate is for 5 minutes, with a 4 USD/1M rate for 1 hour. Default output limit is 131,072 tokens within the shared context window."
  },
  {
    provider: "Kimi",
    model: "Kimi K3.1 Pro Highspeed",
    aliases: ["kimi-k3.1-pro-highspeed"],
    region: "International API",
    inputUsd: 4,
    cacheWriteUsd: 4,
    cachedInputUsd: 0.2,
    outputUsd: 20,
    contextTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The listed cache-write rate is for 5 minutes, with a 8 USD/1M rate for 1 hour. Default output limit is 131,072 tokens within the shared context window."
  },
  {
    provider: "Kimi",
    model: "Kimi K3",
    aliases: ["kimi-k3"],
    region: "International API",
    inputUsd: 3,
    cacheWriteUsd: 3,
    cachedInputUsd: 0.3,
    outputUsd: 15,
    contextTokens: 1_048_576,
    maxOutputTokens: 1_048_576,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The listed cache-write rate is for 5 minutes, with a 6 USD/1M rate for 1 hour. Default output limit is 131,072 tokens within the shared context window."
  },
  {
    provider: "Kimi",
    model: "Kimi K2.7 Code",
    aliases: ["kimi-k2.7-code"],
    region: "International API",
    inputUsd: 0.95,
    cachedInputUsd: 0.19,
    outputUsd: 4,
    availability: "deprecated",
    contextTokens: 262_144,
    maxOutputTokens: null,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Closed to new users since October 31, 2026. The provider plans to retire the K2 series at the end of December 2026."
  },
  {
    provider: "Kimi",
    model: "Kimi K2.7 Code Highspeed",
    aliases: ["kimi-k2.7-code-highspeed"],
    region: "International API",
    inputUsd: 1.9,
    cachedInputUsd: 0.38,
    outputUsd: 8,
    availability: "deprecated",
    contextTokens: 262_144,
    maxOutputTokens: null,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Closed to new users since October 31, 2026. The provider plans to retire the K2 series at the end of December 2026."
  },
  {
    provider: "Kimi",
    model: "Kimi K2.6",
    aliases: ["kimi-k2.6"],
    region: "International API",
    inputUsd: 0.95,
    cachedInputUsd: 0.16,
    outputUsd: 4,
    availability: "deprecated",
    contextTokens: 262_144,
    maxOutputTokens: null,
    source: "Moonshot AI",
    sourceUrl: "https://platform.kimi.ai/docs/pricing/chat",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Closed to new users since October 31, 2026. The provider plans to retire the K2 series at the end of December 2026."
  },
  {
    provider: "MiniMax",
    model: "MiniMax M4",
    aliases: ["minimax-m4"],
    region: "Standard",
    inputUsd: 0.8,
    cachedInputUsd: 0.05,
    outputUsd: 3.1,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    source: "MiniMax",
    sourceUrl: "https://platform.minimax.io/docs/pricing/overview",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "MiniMax",
    model: "MiniMax M3.1 Flash",
    aliases: ["minimax-m3.1-flash", "minimax-m3-1-flash"],
    region: "Standard",
    inputUsd: 0.15,
    cachedInputUsd: 0.015,
    outputUsd: 0.6,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    source: "MiniMax",
    sourceUrl: "https://platform.minimax.io/docs/pricing/overview",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "MiniMax",
    model: "MiniMax M3",
    aliases: ["minimax-m3"],
    region: "Standard, ≤512k input",
    inputUsd: 0.3,
    cachedInputUsd: 0.06,
    outputUsd: 1.2,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "MiniMax",
    sourceUrl: "https://platform.minimax.io/docs/pricing/overview",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Legacy model. Above 512k input tokens: $0.60 input, $0.12 cached input, and $2.40 output per 1M tokens.",
    china: true
  },
  {
    provider: "Google",
    model: "Gemini 4 Carbon",
    aliases: ["gemini-4-carbon", "models/gemini-4-carbon"],
    region: "Standard",
    inputUsd: 4,
    cachedInputUsd: 0.2,
    outputUsd: 20,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-carbon",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard rates effective December 1, 2026. Implicit cache only. Max output is 65,536 tokens synchronously, with up to 1,048,576 tokens using long decode."
  },
  {
    provider: "Google",
    model: "Gemini 4 Neon",
    aliases: ["gemini-4-neon", "models/gemini-4-neon"],
    region: "Standard",
    inputUsd: 3,
    cachedInputUsd: 0.15,
    outputUsd: 15,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-neon",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Implicit cache only. Max output is 65,536 tokens synchronously, with up to 1,048,576 tokens using long decode."
  },
  {
    provider: "Google",
    model: "Gemini 4 Hydrogen",
    aliases: ["gemini-4-hydrogen", "models/gemini-4-hydrogen"],
    region: "Standard",
    inputUsd: 1.5,
    cachedInputUsd: 0.075,
    outputUsd: 7.5,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-hydrogen",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Implicit cache only. Max output is 65,536 tokens synchronously, with up to 1,048,576 tokens using long decode."
  },
  {
    provider: "Google",
    model: "Gemini 4 Argon",
    aliases: ["gemini-4-argon", "models/gemini-4-argon"],
    region: "Standard",
    inputUsd: 4,
    cachedInputUsd: 0.2,
    outputUsd: 20,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    availability: "deprecated",
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-4-argon",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard rates effective December 1, 2026. Calls route to Gemini 4 Carbon at the same rates from December 15, 2026. Implicit cache only. Max output is 65,536 tokens synchronously, with up to 1,048,576 tokens using long decode."
  },
  {
    provider: "Google",
    model: "Gemini 3.8 Flash",
    aliases: ["gemini-3.8-flash", "models/gemini-3.8-flash"],
    region: "Standard through 2026-12-31",
    inputUsd: 0.75,
    cachedInputUsd: 0.075,
    outputUsd: 3.75,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.8-flash",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Paid-tier rates through December 31, 2026. Starting January 1, 2027: $1.50 input, $0.15 cached input and $7.50 output per MTok."
  },
  {
    provider: "Google",
    model: "Gemini 3.7 Flash",
    aliases: ["gemini-3.7-flash", "models/gemini-3.7-flash"],
    region: "Standard through 2026-12-31",
    inputUsd: 0.75,
    cachedInputUsd: 0.075,
    outputUsd: 3.75,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    availability: "deprecated",
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.8-flash",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "API calls now route to Gemini 3.8 Flash. Paid-tier rates through December 31, 2026. Starting January 1, 2027: $1.50 input, $0.15 cached input and $7.50 output per MTok."
  },
  {
    provider: "Google",
    model: "Gemini 3.6 Flash",
    aliases: ["gemini-3.6-flash", "models/gemini-3.6-flash"],
    region: "Standard through 2026-12-31",
    inputUsd: 0.75,
    cachedInputUsd: 0.075,
    outputUsd: 3.75,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.6-flash",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Paid-tier rates through December 31, 2026. Starting January 1, 2027: $1.50 input, $0.15 cached input and $7.50 output per MTok."
  },
  {
    provider: "Google",
    model: "Gemini 3.5 Flash-Lite",
    aliases: ["gemini-3.5-flash-lite", "models/gemini-3.5-flash-lite"],
    region: "Standard",
    inputUsd: 0.3,
    cachedInputUsd: 0.03,
    outputUsd: 2.5,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard paid-tier token rates. Explicit cache storage is priced separately."
  },
  {
    provider: "Google",
    model: "Gemini 3.1 Pro Preview",
    aliases: ["gemini-3.1-pro-preview", "models/gemini-3.1-pro-preview", "gemini-3.1-pro-preview-customtools", "models/gemini-3.1-pro-preview-customtools"],
    region: "<=200k",
    inputUsd: 2,
    cachedInputUsd: 0.2,
    outputUsd: 12,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    availability: "preview",
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.1-pro-preview",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard rates for prompts up to 200K tokens. Above 200K, per MTok: $4 input, $0.40 cached input and $18 output. Explicit cache storage is priced separately."
  },
  {
    provider: "Google",
    model: "Gemini 3.5 Flash",
    aliases: ["gemini-3.5-flash", "models/gemini-3.5-flash"],
    region: "Historical",
    inputUsd: 1.5,
    cachedInputUsd: 0.15,
    outputUsd: 9,
    contextTokens: 1_000_000,
    maxOutputTokens: 65_536,
    availability: "deprecated",
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/deprecations#gemini-3-models",
    sourceNotes: "Historical standard rates. New API calls to this endpoint route to Gemini 3.6 Flash."
  },
  {
    provider: "Google",
    model: "Gemini 3.1 Flash-Lite",
    aliases: ["gemini-3.1-flash-lite", "models/gemini-3.1-flash-lite"],
    region: "Standard",
    inputUsd: 0.25,
    cachedInputUsd: 0.025,
    outputUsd: 1.5,
    contextTokens: 1_048_576,
    maxOutputTokens: 65_536,
    source: "Google",
    sourceUrl: "https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Standard text, image and video input rates. Audio input is $0.50/MTok and cached audio input is $0.05/MTok. Google lists shutdown for May 7, 2027."
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    aliases: ["deepseek-v4-pro", "deepseek-v4-pro-0813"],
    region: "API",
    inputUsd: 1.32,
    cachedInputUsd: 0.044,
    outputUsd: 3.96,
    contextTokens: 1_000_000,
    maxOutputTokens: 384_000,
    source: "DeepSeek",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Peak rates for V4-Pro-0813. Off-peak rates are half price outside 01:00–04:00 and 06:00–10:00 UTC on weekdays. Chinese public holidays are off-peak.",
    china: true
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    aliases: ["deepseek-flash", "deepseek-v4.1-flash", "deepseek-v4-1-flash", "deepseek-v4.1-flash-1017", "deepseek-v4-flash", "deepseek-v4-flash-vision-exp"],
    region: "API",
    inputUsd: 0.3,
    cachedInputUsd: 0.006,
    outputUsd: 1.2,
    contextTokens: 1_000_000,
    maxOutputTokens: 384_000,
    source: "DeepSeek",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Peak rates for V4.1-Flash-1017. Legacy V4 Flash IDs route to this version. Off-peak rates are half price, including all day on Chinese public holidays.",
    china: true
  },
  {
    provider: "Alibaba",
    model: "Qwen4-Max",
    aliases: ["qwen4-max"],
    region: "Global (Frankfurt)",
    inputUsd: 1.413,
    cacheWriteUsd: null,
    cachedInputUsd: null,
    outputUsd: 4.24,
    contextTokens: 1_000_000,
    maxOutputTokens: 262_144,
    source: "Alibaba",
    sourceUrl: "https://www.alibabacloud.com/help/en/model-studio/qwen4-max",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Maximum output is 131,072 tokens without thinking and 262,144 tokens including thinking. Exact cache rates depend on cache mode and TTL.",
    china: true
  },
  {
    provider: "Alibaba",
    model: "Qwen3.8-Max",
    aliases: ["qwen3.8-max", "qwen3-8-max", "qwen3.8-max-0902"],
    region: "Global (Frankfurt), explicit cache",
    inputUsd: 1.65,
    cacheWriteUsd: 2.063,
    cachedInputUsd: 0.137,
    outputUsd: 4.951,
    contextTokens: 1_000_000,
    maxOutputTokens: 131_072,
    limitStatus: "official",
    source: "Alibaba",
    sourceUrl: "https://www.alibabacloud.com/help/en/model-studio/qwen3-8-max",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The displayed cache rates use explicit caching. Implicit cache reads cost $0.206 per 1M tokens in Frankfurt.",
    china: true
  },
  {
    provider: "Alibaba",
    model: "Qwen3.7-Max",
    aliases: ["qwen3.7-max", "qwen3-7-max", "qwen3.7-max-2026-06-08", "qwen3.7-max-2026-05-20"],
    region: "Global (Frankfurt), explicit cache",
    inputUsd: 1.65,
    cacheWriteUsd: 2.063,
    cachedInputUsd: 0.165,
    outputUsd: 4.951,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "Alibaba",
    sourceUrl: "https://www.alibabacloud.com/help/en/model-studio/model-pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "Uses explicit cache pricing under Alibaba’s standard 125% creation and 10% read rules.",
    china: true
  },
  {
    provider: "Alibaba",
    model: "Qwen3-Max",
    aliases: ["qwen3-max", "qwen-max"],
    region: "Global <=32k",
    inputUsd: 0.359,
    cachedInputUsd: 0.0718,
    outputUsd: 1.434,
    contextTokens: 32_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "Alibaba",
    sourceUrl: "https://www.alibabacloud.com/help/en/model-studio/model-pricing",
    china: true
  },
  {
    provider: "Alibaba",
    model: "Qwen3.5-Plus",
    aliases: ["qwen3.5-plus", "qwen3-5-plus", "qwen-plus"],
    region: "Global <=128k",
    inputUsd: 0.115,
    cachedInputUsd: 0.023,
    outputUsd: 0.688,
    contextTokens: 128_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "Alibaba",
    sourceUrl: "https://www.alibabacloud.com/help/en/model-studio/model-pricing",
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.4",
    aliases: ["glm-5.4", "glm-5-4"],
    region: "Global",
    inputUsd: 1.4,
    cachedInputUsd: 0.26,
    outputUsd: 4.4,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.3",
    aliases: ["glm-5.3", "glm-5-3"],
    region: "Global",
    inputUsd: 1.4,
    cachedInputUsd: 0.26,
    outputUsd: 4.4,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.3-Flash",
    aliases: ["glm-5.3-flash", "glm-5-3-flash"],
    region: "Global",
    inputUsd: 0.15,
    cachedInputUsd: 0.03,
    outputUsd: 0.5,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.3-FlashX",
    aliases: ["glm-5.3-flashx", "glm-5-3-flashx"],
    region: "Global",
    inputUsd: 0.37,
    cachedInputUsd: 0.075,
    outputUsd: 1.25,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.2",
    aliases: ["glm-5.2", "glm-5-2"],
    region: "Global",
    inputUsd: 1.4,
    cachedInputUsd: 0.26,
    outputUsd: 4.4,
    contextTokens: 1_000_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5.1",
    aliases: ["glm-5.1", "glm-5-1"],
    region: "Global",
    inputUsd: 1.4,
    cachedInputUsd: 0.26,
    outputUsd: 4.4,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5",
    aliases: ["glm-5"],
    region: "Global",
    inputUsd: 1,
    cachedInputUsd: 0.2,
    outputUsd: 3.2,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-5-Turbo",
    aliases: ["glm-5-turbo"],
    region: "Global",
    inputUsd: 1.2,
    cachedInputUsd: 0.24,
    outputUsd: 4,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.7",
    aliases: ["glm-4.7", "glm-4-7"],
    region: "Global",
    inputUsd: 0.6,
    cachedInputUsd: 0.11,
    outputUsd: 2.2,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.7-FlashX",
    aliases: ["glm-4.7-flashx", "glm-4-7-flashx"],
    region: "Global",
    inputUsd: 0.07,
    cachedInputUsd: 0.01,
    outputUsd: 0.4,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.7-Flash",
    aliases: ["glm-4.7-flash", "glm-4-7-flash"],
    region: "Global free tier",
    inputUsd: 0,
    cachedInputUsd: 0,
    outputUsd: 0,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.6",
    aliases: ["glm-4.6", "glm-4-6"],
    region: "Global",
    inputUsd: 0.6,
    cachedInputUsd: 0.11,
    outputUsd: 2.2,
    contextTokens: 200_000,
    maxOutputTokens: 128_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.5",
    aliases: ["glm-4.5", "glm-4-5"],
    region: "Global",
    inputUsd: 0.6,
    cachedInputUsd: 0.11,
    outputUsd: 2.2,
    contextTokens: 128_000,
    maxOutputTokens: 96_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.5-X",
    aliases: ["glm-4.5-x", "glm-4-5-x"],
    region: "Global",
    inputUsd: 2.2,
    cachedInputUsd: 0.45,
    outputUsd: 8.9,
    contextTokens: 128_000,
    maxOutputTokens: 96_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.5-Air",
    aliases: ["glm-4.5-air", "glm-4-5-air"],
    region: "Global",
    inputUsd: 0.2,
    cachedInputUsd: 0.03,
    outputUsd: 1.1,
    contextTokens: 128_000,
    maxOutputTokens: 96_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.5-AirX",
    aliases: ["glm-4.5-airx", "glm-4-5-airx"],
    region: "Global",
    inputUsd: 1.1,
    cachedInputUsd: 0.22,
    outputUsd: 4.5,
    contextTokens: 128_000,
    maxOutputTokens: 96_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4.5-Flash",
    aliases: ["glm-4.5-flash", "glm-4-5-flash"],
    region: "Global free tier",
    inputUsd: 0,
    cachedInputUsd: 0,
    outputUsd: 0,
    contextTokens: 128_000,
    maxOutputTokens: 96_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "Z.AI",
    model: "GLM-4-32B-0414-128K",
    aliases: ["glm-4-32b-0414-128k"],
    region: "Global",
    inputUsd: 0.1,
    cachedInputUsd: null,
    outputUsd: 0.1,
    contextTokens: 128_000,
    maxOutputTokens: 16_000,
    source: "Z.AI",
    sourceUrl: "https://docs.z.ai/guides/overview/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "StepFun",
    model: "step-5",
    aliases: ["step-5"],
    region: "API",
    inputUsd: 1,
    cachedInputUsd: 0.1,
    outputUsd: 2.7,
    contextTokens: 1_000_000,
    maxOutputTokens: 64_000,
    source: "StepFun",
    sourceUrl: "https://platform.stepfun.ai/docs/en/guides/pricing/details",
    cacheWriteUsd: 1,
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The uncached input rate includes cache writes. The output rate includes reasoning tokens.",
    china: true
  },
  {
    provider: "StepFun",
    model: "step-5-preview",
    aliases: ["step-5-preview"],
    region: "API",
    inputUsd: 1,
    cachedInputUsd: 0.1,
    outputUsd: 2.7,
    contextTokens: 1_000_000,
    maxOutputTokens: 64_000,
    source: "StepFun",
    sourceUrl: "https://platform.stepfun.ai/docs/en/guides/pricing/details",
    cacheWriteUsd: 1,
    availability: "preview",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "The uncached input rate includes cache writes. The output rate includes reasoning tokens.",
    china: true
  },
  {
    provider: "StepFun",
    model: "step-3.7-flash",
    aliases: ["step-3.7-flash", "step-3-7-flash"],
    region: "API",
    inputUsd: 0.2,
    cachedInputUsd: 0.04,
    outputUsd: 1.15,
    contextTokens: 256_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "StepFun",
    sourceUrl: "https://platform.stepfun.ai/docs/en/guides/models/step-3.7-flash",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "StepFun",
    model: "step-3.5-flash",
    aliases: ["step-3.5-flash", "step-3-5-flash"],
    region: "API",
    inputUsd: 0.1,
    cachedInputUsd: 0.02,
    outputUsd: 0.3,
    contextTokens: 256_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "StepFun",
    sourceUrl: "https://platform.stepfun.ai/docs/en/guides/models/step-3.5-flash",
    sourceReviewDate: PRICING_REVIEW_DATE,
    china: true
  },
  {
    provider: "xAI",
    model: "Grok 4.7",
    aliases: ["grok-4.7", "grok-4-7", "grok-4.7-latest"],
    region: "Text API, <200k prompt",
    inputUsd: 2,
    cachedInputUsd: 0.5,
    outputUsd: 6,
    contextTokens: 500_000,
    maxOutputTokens: null,
    source: "xAI",
    sourceUrl: "https://docs.grok.com/developers/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "At 200k prompt tokens or more, the full request is billed at $4 input, $1 cached input, and $12 output per 1M tokens."
  },
  {
    provider: "xAI",
    model: "Grok 4.6",
    aliases: ["grok-4.6", "grok-4-6"],
    region: "Text API, <200k prompt",
    inputUsd: 2,
    cachedInputUsd: 0.5,
    outputUsd: 6,
    contextTokens: 500_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "xAI",
    sourceUrl: "https://docs.grok.com/developers/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "For prompts of 200k tokens or more, xAI bills the full request at $4 input, $1 cached input, and $12 output per 1M tokens."
  },
  {
    provider: "xAI",
    model: "Grok 4.5",
    aliases: ["grok-4.5", "grok-4-5"],
    region: "Text API, <200k prompt",
    inputUsd: 2,
    cachedInputUsd: 0.3,
    outputUsd: 6,
    contextTokens: 500_000,
    maxOutputTokens: null,
    source: "xAI",
    sourceUrl: "https://docs.grok.com/developers/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "At 200k prompt tokens or more, the full request is billed at $4 input, $0.60 cached input, and $12 output per 1M tokens."
  },
  {
    provider: "xAI",
    model: "Grok 4.3",
    aliases: ["grok-4.3", "grok-4-3"],
    region: "Text API, <200k prompt",
    inputUsd: 1.25,
    cachedInputUsd: 0.2,
    outputUsd: 2.5,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "xAI",
    sourceUrl: "https://docs.grok.com/developers/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE,
    sourceNotes: "At 200k prompt tokens or more, the full request is billed at $2.50 input, $0.40 cached input, and $5 output per 1M tokens."
  },
  {
    provider: "xAI",
    model: "Grok Build 0.1",
    aliases: ["grok-build-0.1", "grok-build-0-1"],
    region: "Historical API rates, <200k prompt",
    inputUsd: 1,
    cachedInputUsd: 0.2,
    outputUsd: 2,
    contextTokens: 256_000,
    maxOutputTokens: null,
    availability: "deprecated",
    limitStatus: "official",
    source: "xAI",
    sourceUrl: "https://docs.grok.com/developers/release-notes",
    sourceNotes: "Retired on November 19, 2026. Historical longer prompts (≥200k) used $2 input, $0.40 cached input, and $4 output per 1M tokens."
  },
  {
    provider: "Mistral",
    model: "Mistral Large 4",
    aliases: ["mistral-large-4", "mistral-large-4-0", "mistral-large"],
    region: "API",
    inputUsd: 0.7,
    cachedInputUsd: 0.07,
    outputUsd: 2.1,
    contextTokens: 1_000_000,
    maxOutputTokens: null,
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/models/mistral-large-4-0",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Mistral",
    model: "Mistral Large 3",
    aliases: ["mistral-large-3", "mistral-large-2512", "mistral-large-3-25-12"],
    region: "Last listed API rates",
    inputUsd: 0.5,
    cachedInputUsd: 0.05,
    outputUsd: 1.5,
    availability: "deprecated",
    contextTokens: 256_000,
    maxOutputTokens: null,
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/models/model-cards/mistral-large-3-25-12",
    sourceNotes: "Deprecated October 31, 2026. API retirement scheduled for April 30, 2027."
  },
  {
    provider: "Mistral",
    model: "Mistral Medium 3.5",
    aliases: ["mistral-medium-3.5", "mistral-medium-3-5-26-04", "mistral-medium-latest"],
    region: "Last listed API rates",
    inputUsd: 1.5,
    cachedInputUsd: 0.15,
    outputUsd: 7.5,
    availability: "deprecated",
    contextTokens: 256_000,
    maxOutputTokens: null,
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04",
    sourceNotes: "Deprecated October 31, 2026. API retirement scheduled for April 30, 2027."
  },
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    aliases: ["mistral-small-4", "mistral-small-4-0-26-03", "mistral-small-2603", "mistral-small-latest"],
    region: "API",
    inputUsd: 0.15,
    cachedInputUsd: 0.015,
    outputUsd: 0.6,
    contextTokens: 256_000,
    maxOutputTokens: null,
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    sourceReviewDate: PRICING_REVIEW_DATE
  },
  {
    provider: "Mistral",
    model: "Mistral Large 2",
    aliases: ["mistral-large-2"],
    region: "API",
    inputUsd: null,
    cachedInputUsd: null,
    outputUsd: null,
    priceStatus: "unknown",
    availability: "deprecated",
    contextTokens: 128_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/getting-started/models/"
  },
  {
    provider: "Mistral",
    model: "Mistral Small 3.2",
    aliases: ["mistral-small-3.2"],
    region: "API",
    inputUsd: null,
    cachedInputUsd: null,
    outputUsd: null,
    priceStatus: "unknown",
    availability: "deprecated",
    contextTokens: 128_000,
    maxOutputTokens: null,
    limitStatus: "official",
    source: "Mistral",
    sourceUrl: "https://docs.mistral.ai/getting-started/models/"
  }
];

// Arena Text is an independent, human-preference benchmark. Keep the exact
// tested deployment instead of projecting a nearby model's result onto a
// catalog row. Scores from other benchmarks are intentionally not mixed into
// this Elo scale.
const ARENA_TEXT_SOURCE = "Arena Text";
const ARENA_TEXT_SOURCE_URL = "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset/blob/64c90b10290ee75663109b4d4e5cecea5b1c0fed/text/latest-00000-of-00001.parquet";
const arenaTextSnapshot = {
  "GPT-6.2 Astra": { score: 1413, rank: 142, votes: 5268, testedModel: "GPT-6.2 Astra (Max)" },
  "GPT-6.2 Sol": { score: 1414, rank: 141, votes: 5526, testedModel: "GPT-6.2 Sol (Max)" },
  "GPT-6 Astra": { score: 1441, rank: 79, votes: 21568, testedModel: "GPT-6 Astra (Max)" },
  "GPT-6.1 Sol": { score: 1446, rank: 65, votes: 16525, testedModel: "GPT-6.1 Sol (Max)" },
  "GPT-6.1 Terra": { score: 1426, rank: 106, votes: 9100, testedModel: "GPT-6.1 Terra (Max)" },
  "GPT-6 Sol": { score: 1398, rank: 165, votes: 23792, testedModel: "GPT-6 Sol (Max)" },
  "GPT-6 Luna": { score: 1391, rank: 176, votes: 120692, testedModel: "GPT-6 Luna (Max)" },
  "GPT-5.6 Sol": { score: 1457, rank: 48, votes: 43730, testedModel: "GPT-5.6 Sol (xHigh)" },
  "GPT-5.6 Terra": { score: 1449, rank: 58, votes: 48549, testedModel: "GPT-5.6 Terra (xHigh)" },
  "GPT-5.6 Luna": { score: 1431, rank: 96, votes: 40411, testedModel: "GPT-5.6 Luna (xHigh)" },
  "GPT-5.5": { score: 1466, rank: 39, votes: 69649, testedModel: "GPT-5.5" },
  "GPT-5.4": { score: 1452, rank: 52, votes: 66878, testedModel: "GPT-5.4" },
  "GPT-5.4 Mini": { score: 1412, rank: 145, votes: 62577, testedModel: "GPT-5.4 mini (High)" },
  "GPT-5.4 Nano": { score: 1372, rank: 192, votes: 61458, testedModel: "GPT-5.4 nano (High)" },
  "GPT-5.2": { score: 1412, rank: 144, votes: 82705, testedModel: "GPT-5.2" },
  "Claude Fable 5.2": { score: 1477, rank: 27, votes: 5842, testedModel: "Claude Fable 5.2 (Max)" },
  "Claude Fable 5.1": { score: 1512, rank: 5, votes: 22920, testedModel: "Claude Fable 5.1 (Max)" },
  "Claude Fable 5": { score: 1492, rank: 15, votes: 45277, testedModel: "Claude Fable 5 (High)" },
  "Claude Opus 5.5": { score: 1514, rank: 4, votes: 18959, testedModel: "Claude Opus 5.5 (High)" },
  "Claude Opus 5": { score: 1506, rank: 6, votes: 35495, testedModel: "Claude Opus 5 (Max)" },
  "Claude Opus 4.8": { score: 1454, rank: 51, votes: 63891, testedModel: "Claude Opus 4.8" },
  "Claude Sonnet 5.5": { score: 1469, rank: 36, votes: 17616, testedModel: "Claude Sonnet 5.5 (xHigh)" },
  "Claude Sonnet 5": { score: 1442, rank: 78, votes: 52744, testedModel: "Claude Sonnet 5 (High)" },
  "Claude Sonnet 4.6": { score: 1458, rank: 47, votes: 69770, testedModel: "Claude Sonnet 4.6" },
  "Claude Haiku 4.5": { score: 1397, rank: 169, votes: 153535, testedModel: "Claude Haiku 4.5 (20251001)" },
  "MiniMax M3": { score: 1426, rank: 104, votes: 77768, testedModel: "MiniMax-M3" },
  "Gemini 4 Carbon": { score: 1539, rank: 1, votes: 4255, testedModel: "Gemini 4 Carbon (High)" },
  "Gemini 4 Argon": { score: 1528, rank: 2, votes: 28856, testedModel: "Gemini 4 Argon (High)" },
  "Gemini 4 Neon": { score: 1523, rank: 3, votes: 5611, testedModel: "Gemini 4 Neon (High)" },
  "Gemini 4 Hydrogen": { score: 1502, rank: 9, votes: 4737, testedModel: "Gemini 4 Hydrogen (High)" },
  "Gemini 3.8 Flash": { score: 1501, rank: 11, votes: 76031, testedModel: "Gemini 3.8 Flash (High)" },
  "Gemini 3.7 Flash": { score: 1489, rank: 17, votes: 33059, testedModel: "Gemini 3.7 Flash (High)" },
  "Gemini 3.5 Flash": { score: 1483, rank: 21, votes: 47406, testedModel: "Gemini 3.5 Flash (High)" },
  "Gemini 3.1 Pro Preview": { score: 1480, rank: 22, votes: 131773, testedModel: "Gemini 3.1 Pro Preview" },
  "DeepSeek V4 Pro": { score: 1451, rank: 53, votes: 56644, testedModel: "DeepSeek-V4-Pro" },
  "DeepSeek V4.1 Flash": { score: 1463, rank: 42, votes: 13471, testedModel: "DeepSeek-V4.1-Flash-20260910 (Max)" },
  "Qwen3.8-Max": { score: 1485, rank: 18, votes: 41147, testedModel: "Qwen3.8-Max" },
  "Qwen3-Max": { score: 1413, rank: 143, votes: 8999, testedModel: "Qwen3-Max (2025-09-23)" },
  "GLM-5.3": { score: 1475, rank: 30, votes: 35486, testedModel: "GLM-5.3 (Max)" },
  "GLM-5.3-Flash": { score: 1472, rank: 32, votes: 57426, testedModel: "GLM-5.3-Flash" },
  "GLM-5.2": { score: 1470, rank: 35, votes: 53923, testedModel: "GLM-5.2 (Max)" },
  "GLM-5.1": { score: 1462, rank: 43, votes: 66739, testedModel: "GLM-5.1" },
  "GLM-5": { score: 1446, rank: 64, votes: 28916, testedModel: "GLM-5" },
  "GLM-4.7": { score: 1435, rank: 91, votes: 12151, testedModel: "GLM-4.7" },
  "GLM-4.7-Flash": { score: 1351, rank: 217, votes: 11916, testedModel: "GLM-4.7-Flash" },
  "GLM-4.6": { score: 1440, rank: 81, votes: 35630, testedModel: "GLM-4.6" },
  "GLM-4.5": { score: 1430, rank: 97, votes: 23738, testedModel: "GLM-4.5" },
  "GLM-4.5-Air": { score: 1384, rank: 181, votes: 30590, testedModel: "GLM-4.5-Air" },
  "step-3.5-flash": { score: 1403, rank: 159, votes: 59599, testedModel: "Step-3.5-Flash" },
  "Grok 4.7": { score: 1401, rank: 163, votes: 26362, testedModel: "Grok 4.7 (xHigh)" },
  "Grok 4.6": { score: 1430, rank: 98, votes: 34413, testedModel: "Grok 4.6 (High)" },
  "Grok 4.3": { score: 1397, rank: 168, votes: 69922, testedModel: "Grok 4.3" },
  "Mistral Large 4": { score: 1414, rank: 140, votes: 10705, testedModel: "Mistral Large 4" },
  "Mistral Large 3": { score: 1429, rank: 100, votes: 88330, testedModel: "Mistral Large 3" },
  "Mistral Large 2": { score: 1266, rank: 294, votes: 45459, testedModel: "Mistral Large 2 (2407)" },
  "Mistral Medium 3.5": { score: 1421, rank: 117, votes: 11621, testedModel: "Mistral Medium 3.5" },
  "Mistral Small 3.2": { score: 1338, rank: 228, votes: 17427, testedModel: "Mistral Small 3.2 (2506)" },
  "Kimi K3.1 Pro": { score: 1459, rank: 45, votes: 7378, testedModel: "Kimi K3.1 Pro (Max)" },
  "Kimi K3": { score: 1475, rank: 28, votes: 45111, testedModel: "Kimi K3 (Max)" }
};

const modelBenchmarkScores = Object.fromEntries(
  rawPricingModels.map(({ model }) => {
    const score = arenaTextSnapshot[model];
    return [
      model,
      score
        ? { source: ARENA_TEXT_SOURCE, sourceUrl: ARENA_TEXT_SOURCE_URL, measuredOn: BENCHMARK_REVIEW_DATE, ...score }
        : null
    ];
  })
);

const args = new Set(process.argv.slice(2));
const pricingModels = enrichPricingModels(rawPricingModels);

await validatePricingData();

if (args.has("--validate")) {
  console.log(
    `Pricing catalog ${PRICING_CATALOG_VERSION} is valid: ${pricingModels.length} models, ${benchmarkCoverageCount()} independently benchmarked, ${REQUIRED_PROVIDER_COVERAGE.length} required providers.`
  );
  process.exit(0);
}

const { rate, date } = await fetchUsdPerEur();
const appJs = await readFile(APP_JS, "utf8");
const nextAppJs = updateAppJs(appJs, { rate, date });

if (args.has("--check")) {
  if (nextAppJs !== appJs) {
    console.error("Pricing data is stale. Run `npm run pricing:update`.");
    process.exitCode = 1;
  } else {
    console.log(`Pricing data is current. ECB USD/EUR ${rate} from ${date}.`);
  }
} else if (args.has("--dry-run")) {
  console.log(nextAppJs);
} else {
  await writeFile(APP_JS, nextAppJs);
  console.log(`Updated public/app.js with ECB USD/EUR ${rate} from ${date}.`);
}

function enrichPricingModels(rows) {
  return rows.map((row) => {
    const contextTokens = row.contextTokens ?? null;
    const maxOutputTokens = row.maxOutputTokens ?? null;
    return {
      provider: row.provider,
      model: row.model,
      aliases: Array.isArray(row.aliases) ? row.aliases : [],
      region: row.region,
      inputUsd: row.inputUsd ?? null,
      cacheWriteUsd: row.cacheWriteUsd,
      cachedInputUsd: row.cachedInputUsd ?? null,
      outputUsd: row.outputUsd ?? null,
      currency: "USD",
      unit: "1M tokens",
      priceStatus: row.priceStatus || "official",
      availability: row.availability || "ga",
      contextTokens,
      maxOutputTokens,
      limitStatus: row.limitStatus || (contextTokens || maxOutputTokens ? "official" : "unknown"),
      source: row.source,
      sourceUrl: row.sourceUrl,
      sourceReviewDate: row.sourceReviewDate || BASELINE_SOURCE_REVIEW_DATE,
      sourceNotes: row.sourceNotes,
      china: row.china || undefined
    };
  });
}

async function fetchUsdPerEur() {
  const response = await fetch(ECB_DAILY_XML_URL);
  if (!response.ok) {
    throw new Error(`Could not fetch ECB reference rates: ${response.status} ${response.statusText}`);
  }

  const xml = await response.text();
  const dateMatch = xml.match(/<Cube time='([^']+)'/);
  const usdMatch = xml.match(/<Cube currency='USD' rate='([^']+)'/);

  if (!dateMatch || !usdMatch) {
    throw new Error("Could not find USD rate in ECB reference-rate XML.");
  }

  return { date: dateMatch[1], rate: usdMatch[1] };
}

function updateAppJs(source, { rate, date }) {
  const metaPattern =
    /const USD_PER_EUR = [\d.]+;\nconst FX_DATE = "[^"]+";\nconst PRICING_DATE = "[^"]+";\nconst (?:SCORE_DATE|BENCHMARK_DATE) = "[^"]+";(?:\nconst PRICING_CATALOG_VERSION = "[^"]+";\nconst PRICING_MAX_AGE_DAYS = \d+;)?/;
  const pricingPattern = /const pricingModels = \[[\s\S]*?\];/;
  const benchmarkPattern = /const model(?:Quality|Benchmark)Scores = \{[\s\S]*?\};/;

  const metaReplacement =
    `const USD_PER_EUR = ${rate};\n` +
    `const FX_DATE = "${date}";\n` +
    `const PRICING_DATE = "${PRICING_REVIEW_DATE}";\n` +
    `const BENCHMARK_DATE = "${BENCHMARK_REVIEW_DATE}";\n` +
    `const PRICING_CATALOG_VERSION = "${PRICING_CATALOG_VERSION}";\n` +
    `const PRICING_MAX_AGE_DAYS = ${PRICING_MAX_AGE_DAYS};`;
  const pricingReplacement = `const pricingModels = ${formatValue(pricingModels, 0)};`;
  const benchmarkReplacement = `const modelBenchmarkScores = ${formatValue(modelBenchmarkScores, 0)};`;

  if (!metaPattern.test(source)) {
    throw new Error("Could not find pricing metadata in public/app.js.");
  }
  const withMeta = source.replace(metaPattern, metaReplacement);

  if (!pricingPattern.test(withMeta)) {
    throw new Error("Could not find pricing model data in public/app.js.");
  }
  const withPricing = withMeta.replace(pricingPattern, pricingReplacement);

  if (!benchmarkPattern.test(withPricing)) {
    throw new Error("Could not find model benchmark scores in public/app.js.");
  }
  return withPricing.replace(benchmarkPattern, benchmarkReplacement);
}

async function validatePricingData() {
  validateFreshReviewDate();
  validateCatalogRows();
  await validatePricingTranslations();
}

function validateFreshReviewDate() {
  const reviewMs = Date.parse(`${PRICING_REVIEW_DATE}T00:00:00Z`);
  if (!Number.isFinite(reviewMs)) throw new Error(`Invalid pricing review date: ${PRICING_REVIEW_DATE}`);

  const ageMs = Date.now() - reviewMs;
  const ageDays = Math.floor(ageMs / 86_400_000);
  if (ageDays > PRICING_MAX_AGE_DAYS) {
    throw new Error(
      `Pricing catalog review date ${PRICING_REVIEW_DATE} is ${ageDays} days old; refresh it before ${PRICING_MAX_AGE_DAYS} days.`
    );
  }
}

function validateCatalogRows() {
  const models = new Set(pricingModels.map((row) => row.model));
  const providers = new Set(pricingModels.map((row) => row.provider));
  const missingScores = pricingModels.filter((row) => !Object.hasOwn(modelBenchmarkScores, row.model)).map((row) => row.model);
  const staleScores = Object.keys(modelBenchmarkScores).filter((model) => !models.has(model));
  const missingProviders = REQUIRED_PROVIDER_COVERAGE.filter((provider) => !providers.has(provider));
  const missingRequiredModels = REQUIRED_MODEL_COVERAGE.filter((model) => !models.has(model));

  if (missingScores.length) throw new Error(`Missing benchmark coverage entries: ${missingScores.join(", ")}`);
  if (staleScores.length) throw new Error(`Benchmark entries without pricing rows: ${staleScores.join(", ")}`);
  if (missingProviders.length) throw new Error(`Missing required providers: ${missingProviders.join(", ")}`);
  if (missingRequiredModels.length) throw new Error(`Missing required models: ${missingRequiredModels.join(", ")}`);

  const canonicalNames = new Map();
  for (const row of pricingModels) {
    validateCatalogRow(row);
    validateBenchmarkScore(row.model, modelBenchmarkScores[row.model]);
    addCanonicalName(canonicalNames, row.model, row.model);
    for (const alias of row.aliases) addCanonicalName(canonicalNames, alias, row.model);
  }
}

function benchmarkCoverageCount() {
  return Object.values(modelBenchmarkScores).filter(Boolean).length;
}

function validateBenchmarkScore(model, benchmark) {
  if (benchmark == null) return;
  for (const key of ["source", "sourceUrl", "measuredOn", "testedModel"]) {
    if (!benchmark[key]) throw new Error(`Benchmark entry for ${model} misses ${key}.`);
  }
  for (const key of ["score", "rank", "votes"]) {
    if (!Number.isFinite(benchmark[key]) || benchmark[key] < 0) {
      throw new Error(`Benchmark entry for ${model} has invalid ${key}.`);
    }
  }
  if (!Number.isInteger(benchmark.rank) || !Number.isInteger(benchmark.votes)) {
    throw new Error(`Benchmark entry for ${model} has a non-integer rank or vote count.`);
  }
}

function validateCatalogRow(row) {
  for (const key of [
    "provider",
    "model",
    "region",
    "currency",
    "unit",
    "priceStatus",
    "availability",
    "limitStatus",
    "source",
    "sourceUrl",
    "sourceReviewDate"
  ]) {
    if (!row[key]) throw new Error(`Pricing row for ${row.model || "unknown model"} misses ${key}.`);
  }

  if (!["official", "estimated", "unknown", "mixed"].includes(row.priceStatus)) {
    throw new Error(`Pricing row for ${row.model} has invalid priceStatus ${row.priceStatus}.`);
  }
  if (!["ga", "preview", "deprecated", "unknown"].includes(row.availability)) {
    throw new Error(`Pricing row for ${row.model} has invalid availability ${row.availability}.`);
  }
  if (!["official", "estimated", "unknown"].includes(row.limitStatus)) {
    throw new Error(`Pricing row for ${row.model} has invalid limitStatus ${row.limitStatus}.`);
  }

  for (const key of ["inputUsd", "cachedInputUsd", "outputUsd"]) validateNullableNumber(row, key);
  if (row.cacheWriteUsd !== undefined) validateNullableNumber(row, "cacheWriteUsd");
  for (const key of ["contextTokens", "maxOutputTokens"]) validateNullableInteger(row, key);

  if (row.priceStatus !== "unknown" && row.inputUsd == null && row.outputUsd == null) {
    throw new Error(`Pricing row for ${row.model} is priced as ${row.priceStatus} but lacks input/output prices.`);
  }
  if (row.limitStatus === "official" && row.contextTokens == null && row.maxOutputTokens == null) {
    throw new Error(`Pricing row for ${row.model} marks limits official but lacks token limits.`);
  }
}

function validateNullableNumber(row, key) {
  if (row[key] == null) return;
  if (!Number.isFinite(row[key]) || row[key] < 0) {
    throw new Error(`Pricing row for ${row.model} has invalid ${key}.`);
  }
}

function validateNullableInteger(row, key) {
  if (row[key] == null) return;
  if (!Number.isInteger(row[key]) || row[key] <= 0) {
    throw new Error(`Pricing row for ${row.model} has invalid ${key}.`);
  }
}

function addCanonicalName(index, alias, model) {
  const canonical = canonicalModelName(alias);
  if (!canonical) return;
  const existing = index.get(canonical);
  if (existing && existing !== model) {
    throw new Error(`Catalog alias collision: ${alias} maps to both ${existing} and ${model}.`);
  }
  index.set(canonical, model);
}

function canonicalModelName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^anthropic[.:/-]+/u, "")
    .replace(/^models[/:]+/u, "")
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

async function validatePricingTranslations() {
  const files = (await readdir(I18N_DIR)).filter((file) => file.endsWith(".json")).sort();
  if (!files.includes("en.json")) throw new Error("Missing public/i18n/en.json.");

  const locales = new Map();
  for (const file of files) {
    const data = JSON.parse(await readFile(new URL(file, I18N_DIR), "utf8"));
    locales.set(file, data);
  }

  const expected = flattenObject(locales.get("en.json").pricing || {}, "pricing");
  const expectedKeys = Object.keys(expected).sort();
  for (const [file, data] of locales.entries()) {
    const actual = flattenObject(data.pricing || {}, "pricing");
    const actualKeys = Object.keys(actual).sort();
    const missingKeys = expectedKeys.filter((key) => !actualKeys.includes(key));
    const extraKeys = actualKeys.filter((key) => !expectedKeys.includes(key));
    if (missingKeys.length || extraKeys.length) {
      throw new Error(
        `${file} pricing i18n mismatch. Missing: ${missingKeys.join(", ") || "none"}; extra: ${extraKeys.join(", ") || "none"}.`
      );
    }
    for (const key of expectedKeys) {
      const expectedPlaceholders = placeholders(expected[key]);
      const actualPlaceholders = placeholders(actual[key]);
      if (expectedPlaceholders.join(",") !== actualPlaceholders.join(",")) {
        throw new Error(
          `${file} ${key} placeholders mismatch. Expected ${expectedPlaceholders.join(",") || "none"}, got ${
            actualPlaceholders.join(",") || "none"
          }.`
        );
      }
    }
  }
}

function flattenObject(value, prefix) {
  const result = {};
  for (const [key, item] of Object.entries(value || {})) {
    const nextKey = `${prefix}.${key}`;
    if (item && typeof item === "object" && !Array.isArray(item)) {
      Object.assign(result, flattenObject(item, nextKey));
    } else {
      result[nextKey] = String(item ?? "");
    }
  }
  return result;
}

function placeholders(value) {
  return Array.from(String(value).matchAll(/\{([A-Za-z0-9_]+)\}/g), (match) => match[1]).sort();
}

function formatValue(value, indent) {
  if (Array.isArray(value)) return formatArray(value, indent);
  if (value && typeof value === "object") return formatObject(value, indent);
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value == null) return "null";
  throw new Error(`Unsupported value type: ${typeof value}`);
}

function formatArray(values, indent) {
  const current = " ".repeat(indent);
  const child = " ".repeat(indent + 2);
  return `[\n${values.map((value) => `${child}${formatValue(value, indent + 2)}`).join(",\n")}\n${current}]`;
}

function formatObject(object, indent) {
  const current = " ".repeat(indent);
  const child = " ".repeat(indent + 2);
  const entries = Object.entries(object).filter(([, value]) => value !== undefined);

  return `{\n${entries
    .map(([key, value]) => `${child}${formatKey(key)}: ${formatValue(value, indent + 2)}`)
    .join(",\n")}\n${current}}`;
}

function formatKey(key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}
