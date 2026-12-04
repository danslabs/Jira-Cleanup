# Jira Cleanup

A Tampermonkey userscript that hides clutter on Jira Cloud issue pages.

## What it hides

- Agents, Automation (lightning bolt) and Improve Task buttons
- Tempo panel and Worklogs tab
- Agent sessions block
- CucumberStudio field
- Slack tab
- Development, Tempo, Structure, Slack and BigPicture sidebar groups

## Layout tweaks

- **Move status button into top row** - once the buttons beside it are hidden
- **Auto-load more comments** - clicks "Show more comments" as you scroll, so Activity behaves like an infinite scroll

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [`jira-cleanup.user.js`](jira-cleanup.user.js) and click **Raw**.
3. Tampermonkey opens an install page - click **Install**.

Runs on any `https://*.atlassian.net/*` site.

## Turning items on or off

Click the Tampermonkey icon on any Jira page. Under **Jira Cleanup**, items are grouped:

- **Top buttons** - Agents, Automation, Improve Task
- **Layout tweaks** - status button position, auto-load comments
- **Main column & Activity** - Tempo panel, Agent sessions, Slack and Worklogs tabs
- **Sidebar** - Development, CucumberStudio, Tempo, Structure, Slack, BigPicture

Click a group to open it (one at a time), then click an item to toggle it. Each group header shows how many items are hidden. Choices are saved per browser and survive script updates.

To change the defaults instead, edit the `settings` object at the top of the script (`hide: true` / `hide: false`).

## When something reappears

Jira and add-on vendors occasionally rename things. The script uses `data-testid` attributes and heading text rather than hashed class names, so it is fairly stable, but an item can still break.

1. Set `debug: { enabled: true }` in the script.
2. Reload a Jira issue page and open the browser console.
3. A health-check table shows how many elements each item matched. `0` means the selector is dead, or that add-on is not on this issue.
4. In DevTools, find the element, grab its nearest `data-testid`, and update the selector.

## How it works

Matching elements get a `data-jira-cleanup` attribute, and one injected `<style>` rule hides them. A `MutationObserver` re-applies this as Jira loads content. Nothing is ever deleted from the page - showing an item just removes the attribute.

## Changelog

See the header comment in [`jira-cleanup.user.js`](jira-cleanup.user.js).
