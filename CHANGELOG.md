# Changelog

All notable changes to Jira Cleanup. Versions are `YYYY-MM-DD.N` and match `@version` in the script.

The script header keeps only the last 3 entries. This file has the full history.

## 2026-12-04.9

- Added a toggle for the App actions (hexagon) button under the issue title. Hidden by default, in the Main column & Activity menu group.

## 2026-12-04.8

- Changelog in the script header trimmed to the last 3 entries; full history moved here.
- `@icon` now points to an icon hosted in this repo instead of Google's favicon service, so installing makes no request to Google.

## 2026-12-04.7

- Tampermonkey menu is now four collapsible groups (Top buttons, Layout tweaks, Main column & Activity, Sidebar), one open at a time, with an on/off count in each header, instead of one long list.
- Dropped the redundant "(sidebar)" from sidebar item labels.

## 2026-12-04.6

- `autoLoadComments` no longer stalls: if a click is skipped, or Jira keeps the same button on screen after loading, it re-checks every second (up to 10 times) instead of waiting for you to scroll.
- Added `@updateURL` / `@downloadURL` for auto-updates.
- Set `@namespace` to the GitHub profile.

## 2026-12-04.5

- Added `autoLoadComments` tweak: the "Show more comments" button in Activity is clicked for you as it scrolls near the screen, so comments load like an infinite scroll. On by default.

## 2026-12-04.4

- Added `statusInTopRow` layout tweak: once Agents, Automation and Improve Task are gone, the status button moves up into the row with the watch / share / more buttons.
- Only kicks in when nothing else is left beside the status button, and the shift is measured live rather than hard-coded.
- On by default. The menu shows `[ON]` / `[off]` for it.

## 2026-12-04.3

- Added toggles for the Agents button, the Automation (lightning bolt) button, the Improve Task button and the Development sidebar group. All hidden by default.

## 2026-12-04.2

- Now runs on any `*.atlassian.net` site.
- Added a settings object with defaults, header docs, changelog, and debug mode with a selector health-check.
- Dropped `GM_addStyle` in favour of a plain `<style>` tag.
- Menu toggles fall back to the settings defaults if the userscript manager has no `GM_*` menu support.
- Slack and Worklogs tabs are separate toggles.

## 2026-12-04.1

- First version. Hides the Tempo panel, Agent sessions, CucumberStudio field, Slack and Worklogs activity tabs, and the Tempo / Structure / Slack / BigPicture sidebar groups.
- Per-item toggles in the Tampermonkey menu, all hidden by default.
- Confirmed against live Jira Cloud issue pages.
