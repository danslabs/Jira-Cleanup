# Security Policy

## Supported versions

Only the latest version on `main` is supported. Tampermonkey installs from the Raw link update automatically, so a fix reaches users once it is pushed and the version number goes up.

| Version | Supported |
|---|---|
| Latest on `main` | Yes |
| Anything older | No - update to the latest |

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

1. Go to the [Security tab](https://github.com/danslabs/Jira-Cleanup/security) of this repo.
2. Click **Report a vulnerability** and describe what you found, the version (`@version` in the script header), and how to reproduce it.

You should get a reply within 7 days. This is a personal project maintained in spare time, so there is no formal SLA.

## What counts as a security issue

- Anything that lets the script send data off the page, or run code it was not meant to run.
- A way for page content (an issue, comment or add-on panel) to change what the script does.
- A problem with how the script is published or updated, such as the update URL pointing somewhere unexpected.

A selector that stops working, or an item that reappears after a Jira update, is **not** a security issue. Please use the "Item reappeared" issue form for that.

## What the script does and does not do

- **The script's own code sends nothing.** It never calls `fetch`, `XMLHttpRequest`, `GM_xmlhttpRequest` or any external service.
- **Requests made on its behalf:** Tampermonkey contacts GitHub for update checks and the icon, and the optional auto-load tweak makes Jira load more comments. See [Privacy in the README](README.md#privacy).
- **No data collection.** The only thing it stores is your on/off choices, in Tampermonkey's own storage in your browser.
- **Hides, never deletes.** Matching elements get a `data-jira-cleanup` attribute and are hidden with CSS. Nothing is removed from the page or from Jira.
- **One automatic action.** The optional `autoLoadComments` tweak clicks the "Show more comments" button for you. It clicks nothing else.

See the [Risks section of the README](README.md#risks) for the trade-offs of installing it.
