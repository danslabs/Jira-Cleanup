# Jira Cleanup

A Tampermonkey userscript that hides clutter on Jira Cloud issue pages.

> **Before installing on a work machine**
> Check your employer's IT policy. Many organisations don't allow unapproved browser extensions or userscripts, and this one runs on your company's Jira. See [Risks](#risks).

## What it hides

- App actions (hexagon) button under the issue title
- Agents, Automation (lightning bolt) and Improve Task buttons
- Tempo panel and Worklogs tab
- Agent sessions block
- CucumberStudio field
- Slack tab
- Development, Tempo, Structure, Slack and BigPicture sidebar groups

## Layout tweaks

- **Move status button into top row** - once the buttons beside it are hidden
- **Auto-load more comments** - clicks "Show more comments" as you scroll, so Activity behaves like an infinite scroll

## Requirements

| Item | Status |
|---|---|
| [Tampermonkey](https://www.tampermonkey.net/) | Tested |
| Violentmonkey | Untested - should work |
| Greasemonkey 4 | Untested - the menu may not work |
| Jira Cloud (`*.atlassian.net`) | Supported |
| Jira Data Center / Server | Not supported |

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [`jira-cleanup.user.js`](jira-cleanup.user.js) and click **Raw**.
3. Tampermonkey opens an install page - click **Install**.

### Updates

Installing from the Raw link turns on automatic updates. Tampermonkey checks GitHub about once a day and installs a new version when `@version` goes up.

To update straight away, open the Tampermonkey **Dashboard**, tick the script, and choose **Check for updates**.

To turn auto-updates off, open the script's **Settings** tab in the Dashboard and untick **Check for updates**.

## Turning items on or off

Click the Tampermonkey icon on any Jira page. Under **Jira Cleanup**, items are grouped:

- **Top buttons** - Agents, Automation, Improve Task
- **Layout tweaks** - status button position, auto-load comments
- **Main column & Activity** - App actions button, Tempo panel, Agent sessions, Slack and Worklogs tabs
- **Sidebar** - Development, CucumberStudio, Tempo, Structure, Slack, BigPicture

Click a group to open it (one at a time), then click an item to toggle it. Each group header shows how many items are hidden. Choices are saved per browser and survive script updates.

To change the defaults instead, edit the `settings` object at the top of the script (`hide: true` / `hide: false`). Use the menu where you can: an update may overwrite edits you make to the script itself.

## Permissions

| Permission | Why it is needed |
|---|---|
| `@match https://*.atlassian.net/*` | Runs on every Atlassian Cloud page, because Jira switches pages without a full reload |
| `GM_getValue` / `GM_setValue` | Saves your on/off choices in Tampermonkey's storage |
| `GM_registerMenuCommand` / `GM_unregisterMenuCommand` | Builds the toggle menu |

No `GM_xmlhttpRequest` and no `@connect`: the script cannot make cross-site requests.

## Risks

Read these before installing. Most are true of any userscript, not just this one.

| Risk | What it means | How to reduce it |
|---|---|---|
| **Auto-update** | Each update runs inside your signed-in Jira session, where it could read and change anything you can. If this repo were ever compromised, a bad update would reach you automatically. | Review changes in [CHANGELOG.md](CHANGELOG.md) and the commit history, or turn off auto-updates and update by hand |
| **Workplace policy** | Your employer may not allow userscripts on company systems | Check with IT first |
| **Hiding is not disabling** | Hiding Tempo or Worklogs does not switch off time tracking or any rule your team follows. The feature still exists - you just can't see it. | Use **Show all** if you need something back |
| **Wrong item hidden** | If Jira or an add-on renames something, a selector could stop working or, rarely, hide something else | Use the debug health-check (below) to see exactly what is matched |
| **Runs on all Atlassian pages** | `@match` covers Confluence and admin pages too, not only Jira issues | It only hides elements matching its own selectors; anywhere else it does nothing |

### Privacy

- **The script's own code sends nothing.** It has no `fetch`, `XMLHttpRequest` or `GM_xmlhttpRequest` calls and collects no data.
- **It stores only your on/off choices**, in Tampermonkey's storage in your browser.
- **Tampermonkey contacts GitHub** for update checks (about once a day) and to load the script icon. GitHub sees your IP address and that you use this script, as with any script installed from GitHub. Turning off auto-updates stops the update checks.
- **Auto-load comments makes Jira load more comments**, by clicking "Show more comments" for you. That is the same request Jira sends when you click it yourself. Turn the tweak off if you don't want it.
- **Nothing goes to any other third party.** The icon is served from this repo, not an outside favicon service.

## When something reappears

Jira and add-on vendors occasionally rename things. The script uses `data-testid` attributes and heading text rather than hashed class names, so it is fairly stable, but an item can still break.

1. Set `debug: { enabled: true }` in the script.
2. Reload a Jira issue page and open the browser console.
3. A health-check table shows how many elements each item matched. `0` means the selector is dead, or that add-on is not on this issue.
4. In DevTools, find the element, grab its nearest `data-testid`, and update the selector.

If you can't fix it yourself, [open an "Item reappeared" issue](https://github.com/danslabs/Jira-Cleanup/issues/new/choose) and include the health-check table. Remove company names and issue keys first - issues are public.

## How it works

Matching elements get a `data-jira-cleanup` attribute, and one injected `<style>` rule hides them. A `MutationObserver` re-applies this as Jira loads content. Nothing is ever deleted from the page - showing an item just removes the attribute.

## Changelog

See [CHANGELOG.md](CHANGELOG.md). The script header keeps only the last 3 entries.

## Security

See [SECURITY.md](SECURITY.md). Please report security problems privately, not as a public issue.

## Licence

[MIT](LICENSE)
