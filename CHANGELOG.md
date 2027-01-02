# Changelog

## 1.14.0-preview.4 - 2027-01-02

### Fixed

- Save and restore encrypted device histories even when the file exceeds the JavaScript string size limit. Large histories can now survive an app restart without falling back to an older snapshot.

### Versioning

- Follow-up preview for a storage fix. Existing encrypted files and the device sync protocol keep their original formats.

## 1.14.0-preview.3 - 2027-01-02

### Fixed

- Prevent the desktop app from crashing when a large usage history refreshes. The app now transfers events to and from its background process in small batches.

### Versioning

- Follow-up preview for a desktop stability fix. Existing history, device sync data and quota calculations are unchanged.

## 1.14.0-preview.2 - 2027-01-01

### Fixed

- Find the two public estimates and their time frames at the top of Codex reset history, even when the weekly card is hidden.
- Keep the log archive separate from recorded accounts. Once live recording starts, parallel log entries no longer show the same reset windows a second time.

### Versioning

- Follow-up preview for display and history fixes in the 1.14.0 feature. Stored observations are unchanged.

## 1.14.0-preview.1 - 2027-01-01

### Added

- See the chance of an early Codex reset alongside weekly usage. Each public forecast shows its source, time frame and last check, separate from your scheduled refresh.

### Versioning

- Minor preview for a new dashboard feature. Existing quota data and settings are unchanged.

## 1.13.1-preview.9 - 2026-12-08

### Updated

- Refresh the API pricing catalog with current models, token rates, context limits, and retirement notices, including GPT-6.2, Claude 5.5 and Fable 5.2, Gemini 4, and Kimi K3.
- Use the December 8 ECB exchange rate and the November 22 Arena Text snapshot for the pricing comparison.
- Show price and limit qualifications in each model's status. Leave Gemini usage without an identified model unpriced.

### Versioning

- Patch preview for a refresh of the existing pricing catalog and its reference data.

## 1.13.1-preview.8 - 2026-11-13

### Fixed

- Keep Codex account limits, the weekly projection and recent pace current while usage history is refreshing.
- Close Codex quota helpers after use and share one resident helper during concurrent startup.

### Versioning

- Follow-up patch preview for stale Codex quotas and accumulated helper processes. No new feature or incompatible data change.

## 1.13.1-preview.7 - 2026-11-01

### Fixed

- Prevent native crashes while comparing, signing and encrypting large usage histories by processing snapshot JSON in bounded chunks.
- Preserve the existing encrypted history format, sync signatures and recorded usage data.

### Versioning

- Follow-up patch preview for the large-history memory crash. No new feature or incompatible data change.

## 1.13.1-preview.6 - 2026-11-01

### Fixed

- Refresh Claude weekly and Fable quotas over a fresh HTTPS connection to prevent false authentication failures after repeated polling.

### Versioning

- Follow-up patch preview for the Claude quota-refresh regression. No new feature or incompatible data change.

## 1.13.1-preview.5 - 2026-11-01

### Fixed

- Refresh Claude weekly and Fable quotas independently of the token-history scan, so recent pace keeps receiving current measurements while history is cached or refreshing.
- Preserve each quota window's actual observation time and serialize pace-history writes to retain concurrent measurements.

### Versioning

- Follow-up patch preview for stale Claude quota pace. No new feature or incompatible data change.

## 1.13.1-preview.4 - 2026-10-31

### Fixed

- Keep Codex quota projections and recent pace visible after renewing credentials for the same verified account.
- Continue rejecting quota from a switched account or missing or malformed credentials.

### Versioning

- Follow-up patch preview for the account-pace regression. No new feature or incompatible data change.

## 1.13.1-preview.3 - 2026-10-28

### Fixed

- Restore “Recent pace” on verified Codex account cards with independent 30-minute, one-hour, two-hour and five-hour views.
- Reuse existing recorded quota measurements when they are directly attributed to the same verified account. Keep provider-wide and unassigned history separate.
- Keep recent pace available while token history refreshes, and expire stale measurements using their actual observation time.

### Versioning

- Patch preview for the account-pace regression, including automatic recovery of existing account history. No new feature or incompatible data change.

## 1.13.1-preview.2 - 2026-10-27

- Read recent quota history and record verified account measurements before the heavier token-history refresh completes. Keep the tempo card available with restored consumption data, and age out stale measurements while that refresh is pending.
- Follow-up preview for the same account-pace regression fix; no new feature or incompatible data change.

## 1.13.1-preview.1 - 2026-10-27

- Restore “Recent pace” on Codex account cards, including the independent 30-minute, one-hour, two-hour and five-hour selectors.
- Keep each verified account’s measured quota history separate. Existing provider-wide samples are preserved but are not assigned to an account; the first estimate needs at least five minutes of fresh account measurements.
- Suppress estimates from saved, unavailable or unverified account quotas.
- Patch increment for a regression introduced by the account-card overview; no new feature or incompatible data change.

## 1.13.0-preview.5 - 2026-10-23

### Added

- Open dashboard from Plasma context menu

### Improved

- Merge pull request #71 from kollinger/kol-666-dashboard-whatsapp

### Fixed

- Preserve Plasma window caption and app icon

## 1.13.0-preview.4 - 2026-10-23

### Added

- Browse API costs by reset and billing period

### Improved

- Merge pull request #70 from kollinger/kol-665-dashboard-whatsapp

### Fixed

- Show canonical Codex accounts in provider overview
- Include unattributed provider usage in reset costs
- Keep cost periods responsive during history refresh

## 1.13.0-preview.3

- Include all logged provider usage in the current and previous reset periods by default. An account filter applies only after choosing a specific account.
- Distinguish included tokens without reliable account attribution from tokens excluded by an explicit account filter. Reset boundaries still follow the provider's recorded active account; unknown usage is never assigned to that account.
- Preview fix within the 1.13.0 cost-period feature; no new feature or compatibility change.

## 1.13.0-preview.2

- Fix cost periods waiting for a complete provider scan when saved usage is already available. Show the usage timestamp for saved period results.
- Keep loaded cost results visible during refreshes; bound slow requests and retry automatically. Codex reset history can load independently of the general quota archive.
- Preview fix within the 1.13.0 cost-period feature; no new feature or compatibility change.

## 1.13.0-preview.1 - 2026-10-22

### Added

- Evaluate API-equivalent costs for the selected provider’s current reset period by default. Browse previous reset periods, calendar weeks and subscription billing cycles independently of the token charts.
- Configure a billing-cycle start date per provider. Exact usage timestamps determine which requests belong to each period; estimated reset boundaries and unattributed account usage remain explicit.

### Versioning

- Minor increment for a new user-visible period analysis and navigation feature.

## 1.12.0-preview.2 - 2026-10-22

### Added

- Show saved reset offers with expiry in provider cards

### Improved

- Merge pull request #55 from kollinger/kol-655-dashboard-whatsapp
- Merge main into KOL-655 and preserve native quota fixtures
- Record reset offers CI build verification
- Prepare 1.12.0-preview.1 reset offers review build
- Verify installer version through IPC (KOL-655)

### Fixed

- Distinguish Kimi monthly quota labels (KOL-655)

## 1.11.0-preview.5 - 2026-10-21

### Improved

- Merge pull request #59 from kollinger/kol-664-dashboard-whatsapp
- Record GPT identity upgrade regression evidence (KOL-664)

### Fixed

- Retain GPT upgrade history without duplicate quota accounts (KOL-664)

## 1.11.0-preview.4 - 2026-10-21

### Improved

- Merge pull request #58 from kollinger/kol-663-dashboard-whatsapp

### Fixed

- Deduplicate verified ChatGPT widget accounts (KOL-663)

## 1.11.0-preview.3 - 2026-10-20

### Added

- Add private cloud sync ledger

### Improved

- Merge pull request #57 from kollinger/kol-649-dashboard-whatsapp
- Merge main into KOL-649 and preserve shared account test fixtures
- Merge pull request #19 from kollinger/codex/kol-409-cloud-sync-ledger
- Merge remote-tracking branch 'origin/main' into kol-649-dashboard-whatsapp
- Cover collector source selection alongside direct sync
- Cover sync pricing target merge
- Reconcile cloud sync with latest main

### Fixed

- Separate Codex account limits across OpenCode (KOL-649)
- Reconcile private collector with current device sync (KOL-409)
- Serialize sync ledger index refreshes

## 1.11.0-preview.2 - 2026-10-20

### Improved

- Merge pull request #56 from kollinger/kol-648-dashboard-whatsapp

### Fixed

- Start usage histories at latest after delayed layout (KOL-648)

## 1.11.0-preview.1 - 2026-10-20

### Added

- macOS menu-bar quota popup with an adaptive Retina icon, account filters and favorites, provider colors, and all 27 supported languages. Click the icon to open or close it; Escape and clicking outside dismiss it while background collection continues.

### Improved

- The menu-bar popup and compact window share display preferences. Larger account lists scroll, and missing, stale and zero quota readings remain distinct.

## 1.10.1-preview.7 - 2026-10-20

### Improved

- Merge pull request #53 from kollinger/kol-660-dashboard-whatsapp

### Fixed

- Colour widget quota bars by provider (KOL-660)

## 1.10.1-preview.6 - 2026-10-20

### Fixed

- Existing KDE panel widgets now refresh to compact icons when the app starts or updates the widget, without restarting Plasma; desktop widgets, panel placement and saved preferences are preserved.

## 1.10.1-preview.5 - 2026-10-20

### Fixed

- Desktop update checks skip unpublished tags and incomplete platform releases, preserve the preview setting, and report network or integrity failures safely.

## 1.10.1-preview.4 - 2026-10-20

### Fixed

- Claude total and model-specific weekly quotas have distinct localized labels in the KDE widget, panel popup and compact window, with values and resets kept separate.
- Five accounts remain fully visible in the compact window with long translated quota names and wider system fonts; Arabic RTL labels stay readable.

## 1.10.1-preview.3 - 2026-10-20

### Fixed

- Keep five accounts fully visible in the compact window at macOS content sizes, including long translated quota names.
- Includes the distinct Claude total/model weekly labels and readable Arabic RTL support prepared in 1.10.1-preview.2, whose macOS build did not pass release verification.

## 1.10.1-preview.2 - 2026-10-20

### Fixed

- Claude weekly quotas now distinguish all-model and model-specific limits in the KDE desktop widget, panel popup and compact window, preserving each limit's values and reset time.
- Long quota names wrap clearly, with localized scope labels and Arabic text direction support in all 27 languages.

## 1.10.1-preview.1 - 2026-10-20

### Fixed

- KDE widget updates now distinguish the package on disk from the view loaded by Plasma, with persistent reload guidance and retryable installation failures.

### Improved

- Panel and desktop setup guidance is clearer in all 27 supported languages.

## 1.10.0-preview.1 - 2026-10-20

### Added

- Compact KDE panel icon with a click-to-open, scrollable account overview on every panel edge.

### Improved

- Keep the desktop Plasmoid and compact window, with shared quota data, favorites and provider filters.

### Fixed

- Includes the independently verified local Claude quota correction from 1.9.0-preview.2.

## 1.9.0-preview.2 - 2026-10-20

### Improved

- Merge pull request #41 from kollinger/kol-653-dashboard-whatsapp

### Fixed

- Show local Claude quotas in desktop widgets

## 1.9.0-preview.1 - 2026-10-19

### Added

- Add native Plasma desktop quota widget

### Improved

- Merge pull request #40 from kollinger/kol-652-dashboard-whatsapp
- Measure widget polling after native close completes
- Prepare 1.9.0 preview release line

### Fixed

- Explain Plasma session restart after widget updates
- Publish Plasma archive through existing CI asset pattern

## 1.8.0-preview.6 - 2026-10-19

### Improved

- Merge pull request #38 from kollinger/kol-647-dashboard-whatsapp

### Fixed

- Show the rejected private VPN source and exact allowance

## 1.8.0-preview.5 - 2026-10-19

### Added

- Add compact desktop account quota widget

### Improved

- Merge pull request #39 from kollinger/kol-650-dashboard-whatsapp

### Fixed

- Await widget pin state before another toggle
- Fit desktop widget within native work areas

## 1.8.0-preview.4 - 2026-10-19

### Improved

- Isolate desktop HTTPS proxy release checks
- Merge pull request #36 from kollinger/kol-646-dashboard-whatsapp
- Keep the M1 out of release build gates
- Keep the M1 out of release build gates
- Explain existing VPN phone access

### Fixed

- Allow narrowly scoped VPN phone access

## 1.8.0-preview.3 - 2026-10-18

### Chat and ticket usage

- See the top ten chats and tickets by token usage or dated API-price equivalent, with a searchable complete list.
- Expand Codex, Claude Code and linked Multica tickets to inspect models, input/output/cache tokens and individual runs.
- Filter by period, source, provider, model and installation; keep copied records and Multica runtime overlap counted once.
- Use the same ranking and details in the paired phone browser, including the default All installations view when device sync is disabled.
- Keep missing titles, attribution and pricing coverage visible. API equivalents are reference values, not actual subscription charges.

This new view advances the 1.7 baseline to the 1.8 minor version. Preview.3 includes the phone gateway and default-scope fixes verified during local review. The macOS app was built, installed and checked on the M1; macOS and Windows downloads remain unsigned previews.

Full release notes: [1.8 chat and ticket usage](docs/releases/1.8.0.md).

## 1.7.0-preview.6 - 2026-10-17

- Apply the same cross-platform permission check to persisted quota-notification state. Preview.5 was not published because this remaining Unix-only assertion failed on Windows.
- Includes the full 1.7 phone, notification and account-reset changes below.

## 1.7.0-preview.5 - 2026-10-17

- Fix Windows verification of private phone-state files: assert POSIX permission bits on macOS/Linux, matching the existing cross-platform account-store tests. Windows retains the functional pairing and HTTPS checks.
- Includes the full 1.7 phone, notification and account-reset changes below. Preview.4 was not published because this check failed on Windows.

## 1.7.0-preview.4 - 2026-10-17

- Connect a phone directly in desktop Settings → Phone, with 24-hour one-use pairing links, renewed long-lived phone sessions, a Home Screen icon and two provider columns.
- Configure an optional user-managed HTTPS origin for private Tailscale access and Web Push. The desktop restores its loopback-only proxy after restarts; LAN access remains independent.
- Keep reset notices and last measured percentages tied to each Codex account on desktop and phone. Detect provider reset events without Matrix.
- Preserve Claude quota readings across partial refreshes and improve recent-pace forecasts.
- Show account-specific credit expiry dates when supplied by a verified source or entered by the user, with advance warnings; do not invent an expiry date.
- Clarify group delivery: Gerhard and Reinhard can both request ordinary product changes through the bot, independent review and preview release without another Gerhard gate.

This preview completes the unreleased 1.7 phone feature. Private remote access needs user-managed Tailscale Serve (or an equivalent trusted HTTPS proxy). Locked-phone push needs permission and a running computer; physical iPhone delivery remains a device test. macOS is ad-hoc signed and requires manual DMG installation.

Full setup and release notes: [1.7 phone access and account resets](docs/releases/1.7.0.md).

## 1.7.0-preview.3 - 2026-10-17

- Fix multi-account Codex reset history: show each account separately, retain independently sampled resets, and label older logs without an account as unassigned.
- Show the last measured percentage and timestamp before a reset separately from the maximum observed consumption.
- Keep notification baselines separate for every account and include the account and previous percentage in desktop and phone reset notices.
- Collect additional signed-in Codex profiles in the background without starting model turns.

This preview fixes the existing multi-account and reset behavior in the unreleased 1.7 feature; the product minor version is unchanged.

## 1.7.0-preview.2 - 2026-10-15

- Accept the installed desktop window’s localhost address when opening phone setup, while continuing to reject other windows, ports and origins.

## 1.7.0-preview.1 - 2026-10-15

### Phone access in the desktop app

- Connect a phone from Settings → Phone using a QR code or a copied link.
- Keep phone access running with the desktop app, restore it after restarts, and recover when a local network returns.
- Preserve existing prototype phone pairings while giving new installations their own private pairing group.
- Add an off switch and clear messages for unavailable networks or a conflicting local service.
- Keep phone access on the trusted local network; HTTPS push and access away from home remain separately configured.

This new desktop feature advances the unreleased mobile work from the 1.6 baseline to the 1.7 minor version. This preview is a local review build, not a published release.

## 1.6.0-preview.12 - 2026-10-06

### Accounts and devices

- Add and manage multiple ChatGPT/Codex and Claude Code accounts in compact settings.
- Connect Kimi Code, GLM/Z.AI Coding Plan, OpenAI API, Anthropic API and Moonshot API accounts with their supported sign-in or key methods.
- Pair trusted installations for encrypted direct usage sync, then inspect all devices together or just one computer.
- Compare recorded tokens by installation, account, provider and model, with model details in chart tooltips and copied records counted once.

### Resets and performance

- Inspect Codex reset history and credits, with manual, scheduled, provider-inferred and unknown causes distinguished by their evidence.
- Preserve manual-reset evidence across a short failed status poll.
- Restore saved charts after restart and refresh in the background; speed up large histories and installation switching.
- Include Multica Codex session logs and keep this computer's live account limits visible.
- Refresh compatible desktop/build dependencies, including Electron 42.11.10 and electron-builder 26.15.3, and update proxy-addr to patched 2.0.8.

### Preview notes

- Direct sync needs reachable paired devices on a LAN or existing private network.
- Kimi Code exposes quotas; Moonshot API exposes balance. Complete token history is unavailable for these connections.
- macOS is ad-hoc signed without notarization; install the DMG manually. Windows installers are unsigned.
- Full notes: [1.6 release](docs/releases/1.6.0.md).

## 1.6.0-preview.11 - 2026-10-06

### Fixed

- Recognize manual Codex resets when a non-expired reset credit disappears across
  a short failed status poll. Keep inferred versus confirmed evidence and recording
  gaps visible; ambiguous accounts, overlapping windows and expiry stay unknown.

## 1.6.0-preview.10 - 2026-10-05

### Fixed

- Restore completed token charts immediately after a restart, with the saved
  timestamp and a visible background-update notice; read live Codex limits separately.
- Calculate provider and Spark histories in one pass, preserving model totals,
  copied-record deduplication and each provider's full date range.
- Verify encrypted device histories in a background worker so startup does not
  block the dashboard HTTP server.
- Cancel obsolete chart requests when switching installations.
- Recheck actual source read access before using extraction caches, including
  Windows access-control permissions.

## 1.6.0-preview.9 - 2026-10-05

### Fixed

- Skip parsing unrelated Codex message payloads while scanning large or active
  logs. Token events, model context and source line identities are preserved.

## 1.6.0-preview.8 - 2026-10-05

### Fixed

- Reuse private, compressed token extractions after app restarts instead of
  rereading unchanged Codex, Claude and Gemini transcripts.
- Recheck source permissions, file fingerprints and parser versions; safely
  rebuild missing or damaged caches from the original logs.

## 1.6.0-preview.7 - 2026-10-05

### Fixed

- Speed up large token histories by reusing device attribution across views
  and avoiding repeated daily calculations.
- Apply device changes made during a pending request immediately afterward,
  without displaying the previous device's response under the new selection.

## 1.6.0-preview.6 - 2026-10-05

### Fixed

- Omit zero minutes from compact whole-hour durations, including recent quota
  pace measurements; retain actual minute values.

## 1.6.0-preview.5 - 2026-10-05

### Fixed

- Automatically include Codex logs written into Multica session directories in
  local history, model breakdowns and device sync.
- Detect installations that only contain Multica sessions, while counting
  copied rollouts once across normal and Multica history.

## 1.6.0-preview.4 - 2026-10-05

### Added

- Show the recorded models and their token totals directly in installation
  chart tooltips, for the selected day or time window.
- Keep unknown models and shared observations explicit without counting copied
  usage twice.

## 1.6.0-preview.3 - 2026-10-05

### Fixed

- Keep this computer's current Codex limits and active account status visible
  when viewing usage from all connected installations.
- Calculate combined histories in the background and reuse the last completed
  view while refreshing, so large histories do not block the desktop interface.
- Avoid rewriting the encrypted sync history when its snapshots are unchanged.

## 1.6.0-preview.2 - 2026-10-05

### Fixed

- Keep pairing reliable while installations collect or synchronize large histories.
- Use clearly separated installation and account colors that stay consistent across date filters.

## 1.6.0-preview.1 - 2026-10-05

### Added

- Compare recorded token usage by installation or account in the charts,
  with matching legends, period totals and hover details.
- Show unknown account ownership explicitly and distinguish logs observed on
  several installations from records observed on one installation. Shared
  events still count only once in the combined view.

### Fixed

- Keep a signed snapshot stable throughout a direct transfer so new local
  activity does not repeatedly interrupt the first sync of a large history.

### Preview limits

- Historical account attribution requires account evidence in the original
  record. A currently signed-in account does not establish who owned old usage.
- An installation identifies where a record was observed; copied or migrated
  logs do not prove where the model request originally ran.

## 1.5.0-preview.2 - 2026-10-05

### Fixed

- Keep recent quota pace available when measurements cover only part of the
  selected window, and display the duration actually measured.
- Apply the same freshness limit to every pace window so short refresh delays
  do not hide only the 30-minute view.

## 1.5.0-preview.1 - 2026-10-05

### Added

- Compact account manager with provider selection, browser sign-in for ChatGPT,
  Claude Code and Kimi Code, and separate key connections for GLM, Kimi Code,
  OpenAI API, Anthropic API and Moonshot API.
- Isolated local provider profiles and encrypted local API-key storage. Kimi
  prepares its pinned official helper on first browser sign-in.
- Installation overview with this computer always visible and a guided pairing
  flow, directly accessible from the dashboard header.
- Individual provider account quotas/reports and sanitized account snapshots
  in direct device sync, without adding overlapping API reports to local tokens.

### Improved

- Split settings into Accounts, Installations, General and Advanced tabs.
- Explain provider-specific access and missing measurements; API admin keys are
  distinct from consumer subscriptions. Update all 27 interface languages.

### Preview limits

- Claude Code must be installed; its official quota statusline needs actual
  session activity before values appear. Kimi initially exposes account quotas,
  not a reconstructed token history. API report coverage varies by provider.
- Use this version on every paired installation for the expanded account sync.
  Direct network reachability is still required; no relay is introduced.

## 1.4.0-preview.2 - 2026-10-04

### Fixed

- Support large usage histories up to one million stable events per device.
- Transfer only changed event blocks after the first sync, including quota-only
  changes, while verifying the complete signed snapshot before accepting it.
- Preserve the local view with a visible coverage error if the initial local
  snapshot cannot be created, instead of showing an empty combined total.

## 1.4.0-preview.1 - 2026-10-04

### Added

- Add multiple GPT accounts through OpenAI sign-in with separate local Codex
  profiles, and show account cards directly in the dashboard.
- Optional encrypted direct device sync, one-use pairing, automatic LAN
  rediscovery, offline snapshot history, and all-device/per-device usage views.
- Deduplicate stable local usage events across devices and show missing coverage.
  Credentials and conversation content never enter device sync.

### Security

- Serve icons locally and bind the desktop dashboard/proxy to loopback.
- Restrict account and pairing controls to the local app with origin/Host checks.
- Update affected Express/updater transitive dependencies to patched versions.

### Preview limits

- Direct reachability is required: no external discovery, relay, or automatic
  router/VPN setup. See [accounts and direct sync](docs/accounts-and-direct-sync.md)
  for supported sources, network limits, and the current security model.

## 1.3.0-preview.3 - 2026-10-04

### Fixed

- Show the cause separately from the timing of each Codex reset: credit-backed
  manual reset, inferred OpenAI reset without credit use, scheduled, or unknown.
- Keep historical causes unknown when credit evidence is missing, and show
  cause counts for the selected history period. Early timing alone is not an
  OpenAI reset; the person who triggered a reset remains unknown.

## 1.3.0-preview.2 - 2026-10-03

### Fixed

- Show the quota usage fill in the reset-history table in both light and dark themes.

## 1.3.0-preview.1 - 2026-10-03

### Added

- Local Codex reset history with available reset credits, announced reset dates,
  estimated window duration, early resets, and highest observed quota usage.
- Read-only background recording while the app runs, with account-separated live
  snapshots and reconstruction from existing quota/session logs.
- Evidence labels distinguish confirmed credit redemptions, inferred redemptions,
  stale overlapping windows, and recording gaps. No reset is consumed by the app.

## 1.2.0-preview.4 - 2026-10-02

### Fixed

- Keep recent-pace estimates visible through short quota refresh delays,
  while treating older samples as stale according to the selected time window.

## 1.2.0-preview.3 - 2026-10-02

### Fixed

- Find the Codex CLI in its current macOS app location so installed desktop
  builds can read live quota limits instead of falling back to old session logs.
- Date Codex limit badges from the quota reading itself, not from a failed
  refresh attempt or an unrelated token event.
- Keep recent-pace history together when two sources report the same weekly
  reset a few seconds apart.

## 1.2.0-preview.2 - 2026-10-02

### Added

- Show recent weekly quota pace for 30 minutes, 1 hour, 2 hours, or 5 hours,
  including an estimated time until the limit at that pace. Each provider card
  now keeps its own selected comparison window and gauge/bar view.
- Show the exact day total and hovered model's tokens in history bar tooltips.

### Fixed

- Keep the chosen language across desktop app restarts, even when Electron
  assigns a new local port.
- Hide the 5-hour summary tile when no active provider reports that limit.
- Label recent pace with the selected comparison window and show the time
  remaining until exhaustion directly.
- Correct pricing of input tokens that were not served from cache.

## 1.2.0-preview.1 - 2026-10-01

### Added

- Filter the API model catalog while typing a model name or API alias, with
  case-insensitive partial matches and translated empty-result feedback.
- Add GPT-6.1 Sol to the API model catalog with official input, cached-input,
  cache-write, and output rates. Keep GPT-6 Sol as a separate historical model.

### Updated

- Add GPT-6 Sol and GPT-6 Luna with official API token prices, cache-write
  prices, API/Codex aliases, and token limits. GPT-6 Terra is not listed
  because OpenAI has not published or exposed that model.
- Refresh the supported provider-price catalog, including current Claude Sonnet
  5 and DeepSeek V4.1 rates, plus the complete Arena Text score snapshot from
  September 13, 2026. Newly released GPT-6 Sol and Luna intentionally show no
  Arena Text score until that leaderboard publishes comparable results.

## 1.1.0-preview.19 - 2026-09-12

### Added

- Add the missing OpenAI GPT-6 Astra provider model with its official API token
  rates, cache-write rate, and context/output limits.

## 1.1.0-preview.18 - 2026-09-12

### Fixed

- Refresh the API pricing catalog with current official provider data, including
  the revised GPT-5.6 Sol and Claude Sonnet 5 rates.

### Added

- Add current Gemini, Grok, Qwen, and Mistral model rows while preserving
  retired Mistral aliases as explicitly unpriced historical mappings.

## 1.1.0-preview.17 - 2026-09-11

### Fixed

- Keep Claude visible in the standard provider view when the current week has
  recorded usage, even without current-day token activity.
- Retain an unexpired, last-confirmed Claude quota snapshot across app restarts
  and temporary live refresh failures instead of hiding the provider card.

## 1.1.0-preview.16 - 2026-08-10

### Added

- Add a translated appearance setting with System, Light, and Dark modes.
- Follow the operating-system appearance live on macOS, Windows, and Linux
  while keeping manual overrides across browser and desktop restarts.

### Improved

- Apply the selected appearance before the first visible render and extend the
  dark palette across dashboard surfaces, charts, controls, dialogs, focus and
  interaction states.

## 1.1.0-preview.15 - 2026-08-06

### Fixed

- Correctly recognize Claude Max 5x and 20x plans from the German billing
  summary even when unrelated Team wording appears elsewhere on the page.

### Improved

- Move the local GPT account registry and its manual account re-scan from the
  main dashboard into Settings.

## 1.1.0-preview.14 - 2026-08-02

### Fixed

- Show every distinct ChatGPT account managed through common OpenCode
  multi-account stores and read each account's 5-hour and weekly quota
  independently.
- Retain the last successful per-account quota snapshot when a live refresh is
  temporarily unavailable or OpenCode switches to another account.

### Improved

- Watch built-in OpenCode auth plus `oc-codex-multi-auth` and
  `opencode-multi-auth-codex` account stores for changes while the desktop
  backend is running.
- Keep multi-account probing read-only: the dashboard never sends refresh
  tokens and persists only masked identities and normalized quota snapshots.

## 1.1.0-preview.13 - 2026-08-01

### Added

- Read the current 5-hour and weekly ChatGPT quota separately for every
  configured Codex home and reachable OpenCode OpenAI OAuth profile.
- Show quota coverage across active GPT accounts and mark an account's limit as
  unavailable when its current quota cannot be read.

### Improved

- Keep per-account quota probing read-only and privacy-safe: credentials and raw
  provider responses are never written to the local account registry.

## 1.1.0-preview.12 - 2026-07-31

### Fixed

- Keep the private GPT account-registry permission test strict on macOS and
  Linux while allowing Windows builds, where POSIX `0600` mode bits are not
  available.

## 1.1.0-preview.11 - 2026-07-31

### Added

- Track privacy-safe GPT account identities observed through Codex and OpenCode,
  keep previously seen accounts across sign-ins, and provide a manual account
  re-scan in the dashboard. OpenCode GPT token totals remain correctly labeled
  as OpenCode-wide when its database cannot attribute messages to an account.
- Show separate machine-readable Claude Fable limits from the browser/API or
  statusline telemetry. Multiple scoped Fable buckets remain separate from the
  general weekly limit, quota history, and notifications.

### Fixed

- Keep both all-time timelines at their latest data after delayed Electron
  layout measurement, refreshes, and real dashboard panel moves while still
  preserving intentional manual history scrolling.
- Hide empty setup-only providers such as an unused OpenCode GPT database from
  the normal provider view; they remain available through `Show all`.

## 1.1.0-preview.10 - 2026-07-31

### Fixed

- Keep both usage-history timelines pinned to the latest data after initial
  rendering and view changes, including when their scrollable layout settles
  after the first render frame. Intentional manual scrolling is still preserved
  during ordinary background refreshes.
- Restore dark, high-contrast styling for the Refresh and Settings buttons in
  the dashboard header, including the Refresh loading state.

## 1.1.0-preview.9 - 2026-07-19

### Fixed

- Hide GLM/Z.AI from the normal active-provider view when a generic OpenCode
  database exists but contains no GLM usage. GLM remains available through
  `Show all` and becomes active when GLM events or provider-specific quota
  configuration are detected.

## 1.1.0-preview.8 - 2026-07-19

### Improved

- Replaced the overlapping subscription actions with one contextual action:
  open the provider page when login is required, or read the plan again when a
  reusable browser session is available.

### Fixed

- Restored live Codex quota and plan reads after Codex moved into the ChatGPT
  macOS app, while retaining support for the legacy standalone Codex app,
  common CLI installations, and explicit binary overrides.
- Accept the authenticated plan reported by the ChatGPT/Codex app as the
  current plan, show the official price range when the exact variant is not
  available, and stop asking users to reconnect an already working account.
- Recognize the current ChatGPT billing layout that labels the active section
  as `Your plan`, including the displayed Pro tier price needed to distinguish
  the 5x and 20x variants.
- Keep browser fallbacks on the exact account domain and ignore partitioned
  Chromium cookies that would otherwise invalidate a reusable login session.

## 1.1.0-preview.7 - 2026-07-18

### Fixed

- Correctly classify Codex quota windows by their actual duration so weekly
  `primary` windows render as weekly limits instead of phantom 5h limits,
  including GPT-5.3-Codex-Spark and desktop notifications.

## 1.1.0-preview.6 - 2026-07-14

### Added

- Added read-only official GLM/Z.AI Coding Plan quota probing through the
  documented Z.AI Usage API, including the 5-hour token window and any other
  official windows returned by the provider.

### Improved

- Kept local OpenCode GLM token history separate from provider quota limits,
  with redacted unavailable diagnostics when auth, plan state, or endpoint
  access is missing.

### Fixed

- Hardened GLM quota auth discovery so generic OpenCode config files and
  malformed loose config text do not activate the GLM quota card or pair
  unrelated tokens with a Z.AI/BigModel base URL.

## 1.1.0-preview.5 - 2026-07-13

### Added

- Added read-only Claude Code OAuth quota probing for Linux/Manjaro so current
  Claude 5h and weekly usage windows can load without manually opening Claude
  Code, when the local session and provider endpoint allow it.

### Improved

- Clarified GLM/Z.AI over OpenCode cards: measured token usage remains visible,
  but official provider quota is shown as unavailable instead of estimating a
  quota gauge from tokens.

### Fixed

- Stopped showing stale Claude statusline quota windows as live limits and
  replaced Claude OAuth/API failures with safe, specific unavailable reasons.

## 1.1.0-preview.4 - 2026-07-11

### Added

- Added a redacted Settings support report for Multica/WhatsApp diagnostics,
  including provider source status, freshness, failure categories, and a compact
  copyable summary.

### Improved

- Kept support-report UI text translated across all supported languages.

## 1.1.0-preview.3 - 2026-07-11

### Improved

- Clarified that logged-token summary cards show locally logged usage, not
  provider quota limits.
- Added provider breakdown notes to logged token summary cards.

### Fixed

- Kept total/provider/model token views consistent across Today, Last 24 Hours,
  Week, Month, and All Time for multi-provider local usage.

## 1.1.0-preview.2 - 2026-07-10

### Improved

- Delegate WhatsApp review releases

### Fixed

- Capture GLM usage from OpenCode

## 1.1.0-preview.1 - 2026-07-10

### Added

- Added automatic desktop update checks and release metadata support for new
  preview builds.
- Added GLM/Z.AI provider support. This should work, but still needs a real
  GLM setup verification.
- Added editable dashboard layouts, drag handles, and a record-day summary
  card.
- Added richer usage-history timeline controls, provider/model breakdowns, and
  token/cost views.
- Added live system/AI load gauges, source diagnostics, and notification setup
  helpers.

### Improved

- Reduced idle CPU, disk I/O, polling, and background refresh load across the
  server, Electron shell, and browser UI.
- Improved subscription, quota, pricing, and account-plan detection for Codex,
  Claude, Gemini, Copilot, and related providers.
- Improved usage cards, reset labels, scroll behavior, chart labels, provider
  colors, and app-wide scrollbars.

### Fixed

- Fixed stale provider cards and quota placeholders when local data is missing
  or outdated.
- Fixed token-history scroll position and current-time timeline handling.
- Fixed Windows CI coverage for injected process-metric fixtures.
