// ==UserScript==
// @name         Jira Cleanup
// @namespace    https://github.com/danslabs
// @version      2026-12-04.7
// @description  Hides clutter on Jira Cloud issue pages: Agents, Automation (lightning bolt) and Improve Task buttons, Tempo panel and Worklogs tab, Agent sessions, CucumberStudio field, Slack tab, and the Development / Tempo / Structure / Slack / BigPicture sidebar groups. Optionally moves the status button up into the top row once the buttons beside it are hidden, and auto-loads more comments as you scroll (infinite scroll). Every item can be switched on or off from the Tampermonkey menu (saved per browser), with defaults in the settings object. Uses data-testid attributes and heading text rather than generated class names, with a debug selector health-check.
// @author       Vibe coded by Dan
// @match        https://*.atlassian.net/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=atlassian.net
// @updateURL    https://raw.githubusercontent.com/danslabs/Jira-Cleanup/main/jira-cleanup.user.js
// @downloadURL  https://raw.githubusercontent.com/danslabs/Jira-Cleanup/main/jira-cleanup.user.js
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==

/*
 * ============================================================
 *  Jira Cleanup - vibe coded by Dan
 * ============================================================
 *  A Tampermonkey userscript that hides add-on panels and
 *  tabs on Jira Cloud issue pages that you never use.
 *
 *  HOW TO TURN ITEMS ON OR OFF
 *  ----------------------------
 *  Option 1 - Tampermonkey menu (recommended):
 *    Click the Tampermonkey icon on any Jira page. Items are
 *    in four collapsible groups (Top buttons, Layout tweaks,
 *    Main column & Activity, Sidebar). Click a group to open
 *    it, then click an item to switch it between [HIDDEN] and
 *    [shown]. "Hide all" / "Show all" are at the bottom. Your
 *    choices are saved and survive script updates.
 *
 *  Option 2 - edit the defaults:
 *    Each item has an entry in the `settings` object below.
 *    Set  hide: true   to hide it by default.
 *    Set  hide: false  to show it by default.
 *    A choice made in the menu always wins over the default.
 *
 *  Example - to show the Agent sessions block by default:
 *    agentSessions: {
 *      hide: false,   // <- change true to false
 *      label: 'Agent sessions',
 *    },
 *
 *  DEBUG MODE
 *  -----------
 *  Set  debug: { enabled: true }  to log which items are
 *  hidden and run a live selector health-check - see below.
 *
 * ============================================================
 *
 *  WHY THIS SCRIPT CAN BREAK WHEN JIRA OR AN ADD-ON UPDATES
 *  ----------------------------------------------------------
 *  Jira Cloud is a React app. Its CSS class names are hashed
 *  and change on every release (e.g. "_2xIroY98eZ"), so this
 *  script never uses them. It relies on data-testid attributes
 *  (which Atlassian keeps for its own tests) and, for add-on
 *  sidebar groups, the group's heading text. Those are far
 *  more stable, but an add-on vendor can still rename its
 *  module key or heading, and the item will quietly reappear.
 *
 *  HOW THIS VERSION COPES WITH THAT
 *  ----------------------------------
 *  1. Every item lists one or more selectors. A selector that
 *     matches nothing costs nothing and breaks nothing, so
 *     fallbacks can be stacked safely.
 *  2. SELECTOR HEALTH-CHECK: set debug.enabled = true and
 *     reload an issue page. The console prints a table showing
 *     how many elements each item matched RIGHT NOW. Zero for
 *     an item means it is dead (or that add-on is not on this
 *     issue) and needs a new selector.
 *  3. If an item is dead: open DevTools -> Elements, find the
 *     panel by eye, look for the nearest data-testid attribute,
 *     and either edit the selector yourself or paste the
 *     element's outerHTML to an AI assistant and ask for an
 *     updated selector.
 *
 *  HOW HIDING WORKS
 *  -----------------
 *  Matching elements get a data-jira-cleanup="<item>" attribute
 *  and one injected <style> rule hides anything with it. A
 *  MutationObserver re-applies this as Jira loads content, since
 *  it is a single-page app. Showing an item just removes the
 *  attribute, so nothing is ever deleted from the page.
 *
 *  LAYOUT TWEAKS
 *  --------------
 *  statusInTopRow and autoLoadComments are not hides. They show
 *  as [ON] / [off] in the menu and are left alone by
 *  "Hide all" / "Show all".
 *
 * ============================================================
 *
 *  CHANGELOG
 *  ----------
 *  2026-12-04.7 - Tampermonkey menu is now four collapsible groups
 *                 (one open at a time) with an on/off count in
 *                 each header, instead of one long list.
 *  2026-12-04.6 - autoLoadComments no longer stalls: if a click is
 *                 skipped, or Jira keeps the same button on screen
 *                 after loading, it re-checks every second (up to
 *                 10 times) instead of waiting for you to scroll.
 *                 Added @updateURL / @downloadURL for auto-updates
 *                 and set @namespace to the GitHub profile.
 *  2026-12-04.5 - Added autoLoadComments tweak: the "Show more
 *                 comments" button in Activity is clicked for you
 *                 as it scrolls near the screen, so comments load
 *                 like an infinite scroll. On by default.
 *  2026-12-04.4 - Added statusInTopRow layout tweak: once Agents,
 *                 Automation and Improve Task are gone, the status
 *                 button moves up into the row with the watch /
 *                 share / more buttons. Only kicks in when nothing
 *                 else is left beside the status button, and the
 *                 shift is measured live rather than hard-coded.
 *                 On by default. Menu shows [ON] / [off] for it.
 *  2026-12-04.3 - Added toggles for the Agents button, the
 *                 Automation (lightning bolt) button, the Improve
 *                 Task button and the Development sidebar group.
 *                 All hidden by default.
 *  2026-12-04.2 - Now runs on any *.atlassian.net site. Added a
 *                 settings object with defaults, header docs,
 *                 changelog, and debug mode with a selector
 *                 health-check. Dropped GM_addStyle
 *                 in favour of a plain <style> tag. Menu toggles
 *                 fall back to the settings defaults if the
 *                 userscript manager has no GM_* menu support.
 *                 Slack and Worklogs tabs are separate toggles.
 *  2026-12-04.1 - First version. Hides Tempo panel, Agent sessions,
 *                 CucumberStudio field, Slack + Worklogs activity
 *                 tabs, and the Tempo / Structure / Slack /
 *                 BigPicture sidebar groups. Per-item toggles in
 *                 the Tampermonkey menu, all hidden by default.
 *                 Confirmed against live Jira Cloud issue pages.
 *
 * ============================================================
 */

(function () {

  /*==============================================*
   *   SETTINGS - tweak these to your preference  *
   *===============================================*/
  const settings = {

    // Set enabled: true to log hidden items and a live selector-match
    // health-check to the console. Set enabled: false to stay silent.
    debug: {
      enabled: false,
      // When debug.enabled is true, also print a per-item match-count
      // table. Turn off if you just want the basic log.
      checkSelectors: true,
    },

    // Buttons next to the status button at the top of the sidebar.
    agentsButton: { hide: true, label: 'Agents button' },
    automationButton: { hide: true, label: 'Automation button (lightning bolt)' },
    improveTaskButton: { hide: true, label: 'Improve Task button' },

    // LAYOUT TWEAK (not a hide): once the three buttons above are gone,
    // move the status button up into the row with the watch / share /
    // more buttons so it doesn't sit alone on its own row. Only applies
    // when nothing else is left beside the status button.
    statusInTopRow: { hide: true, tweak: true, label: 'Move status button into top row' },

    // TWEAK (not a hide): click "Show more comments" for you as it
    // scrolls into view, so the Activity feed behaves like an
    // infinite scroll. Loads start a little before the button is
    // actually on screen so scrolling feels continuous.
    autoLoadComments: { hide: true, tweak: true, label: 'Auto-load more comments on scroll' },

    // The "Development" group in the sidebar (branches, commits,
    // "Connect development tools", "Open in coding tool").
    sidebarDevelopment: { hide: true, label: 'Development group' },

    // The big Tempo block under "Linked work items" in the main column.
    // Often just an empty box with a loading spinner.
    tempoPanel: { hide: true, label: 'Tempo panel (main column)' },

    // The "Agent sessions / Start work" block above Activity.
    agentSessions: { hide: true, label: 'Agent sessions' },

    // The "CucumberStudio scenarios" field in the Details sidebar.
    cucumberField: { hide: true, label: 'CucumberStudio field' },

    // The "Slack" tab in the Activity section.
    slackTab: { hide: true, label: 'Slack tab (Activity)' },

    // The "Worklogs" tab in the Activity section, added by Tempo.
    worklogsTab: { hide: true, label: 'Worklogs tab (Activity, Tempo)' },

    // Collapsible add-on groups at the bottom of the right-hand sidebar.
    sidebarTempo: { hide: true, label: 'Tempo group' },
    sidebarStructure: { hide: true, label: 'Structure group' },
    sidebarSlack: { hide: true, label: 'Slack group' },
    sidebarBigPicture: { hide: true, label: 'BigPicture group' },
  };

  /*=============================================*
   *   Reusable selector fragments               *
   *==============================================*/

  // Every add-on group in the right-hand sidebar has this in its testid.
  const SIDEBAR_GROUP = '[data-testid*="ecosystem-context-group.container"]';

  // Every tab button in the Activity section starts with this testid.
  const ACTIVITY_TAB = '[data-testid^="issue-activity-feed.ui.buttons."]';

  // The row holding the status, Agents, Automation and Improve buttons.
  const STATUS_ROW = '[data-testid="issue.views.issue-base.context.status-and-approvals-wrapper.status-and-approval"]';

  // The status button itself, and the watch button in the sticky top row.
  const STATUS_BUTTON = '[data-testid="issue-field-status.ui.status-view.status-button.status-button"]';
  const WATCH_BUTTON = '[data-testid="issue.watchers.action-button.tooltip--container"]';

  // The "Show more comments" button at the bottom of Activity.
  const LOAD_MORE_BUTTON = '[data-testid^="issue.activity.common.component.load-more-button"]';

  // Connect/Forge fields shown in the Details sidebar.
  const ECOSYSTEM_FIELD = '[data-testid="issue.views.issue-base.context.ecosystem.connect.field-wrapper"]';

  /*=============================================*
   *   Finders - one per settings item.          *
   *   `selectors` feeds the health-check.       *
   *   `find` returns the elements to hide.      *
   *==============================================*/
  const finders = {

    // Hide the button's wrapper so no empty gap is left in the row.
    agentsButton: {
      selectors: ['[data-testid="ai-agents-button.button"]'],
      find: (sels) => all(sels).map((el) => el.parentElement),
    },

    // The bolt button has no testid of its own, but its wrapper does.
    // Fallback: the button whose hidden label reads "Automation".
    automationButton: {
      selectors: [
        '[data-testid="issue.views.issue-base.foundation.status.actions-wrapper"]',
        `${STATUS_ROW} button`,
      ],
      find: (sels) => {
        const wrapper = all([sels[0]]);
        if (wrapper.length) return wrapper;
        return all([sels[1]]).filter((el) => el.textContent.trim() === 'Automation');
      },
    },

    improveTaskButton: {
      selectors: [
        '[data-testid="issue.views.issue-base.foundation.status.improve-issue"]',
        '[data-testid="issue-improve-issue-dropdown.wrapper"]',
      ],
      find: (sels) => all(sels).slice(0, 1),
    },

    sidebarDevelopment: {
      selectors: [
        '[data-testid="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.development-context-panel"]',
        '[data-testid*="context-group.container.development" i]',
      ],
      find: (sels) => all(sels),
    },

    // The panel itself has a stable testid; hide its parent so the
    // "Tempo" heading goes too.
    tempoPanel: {
      selectors: [
        '[data-testid^="issue-view-ecosystem.connect.content-panel.io.tempo.jira"]',
        '[data-testid*="content-panel.io.tempo.jira"]',
      ],
      find: (sels) => all(sels).map((el) => el.parentElement),
    },

    // Hide the wrapper one level up so the heading and the box both go.
    agentSessions: {
      selectors: ['[data-testid="ai-agent-sessions.title-container"]'],
      find: (sels) => all(sels).map((el) => el.parentElement),
    },

    // The field wrapper has a generic testid, so match by its text.
    cucumberField: {
      selectors: [ECOSYSTEM_FIELD],
      find: (sels) => all(sels).filter((el) => /CucumberStudio/i.test(el.textContent)),
    },

    // The Slack tab testid includes an app ID, so match by label instead.
    slackTab: {
      selectors: [ACTIVITY_TAB],
      find: (sels) => all(sels).filter((el) => el.textContent.trim() === 'Slack'),
    },

    worklogsTab: {
      selectors: [
        '[data-testid="issue-activity-feed.ui.buttons.issue-worklog-tabio.tempo.jira"]',
        `${ACTIVITY_TAB}[data-testid*="worklog" i][data-testid*="tempo" i]`,
      ],
      find: (sels) => all(sels),
    },

    sidebarTempo: {
      selectors: [
        '[data-testid*="ecosystem-context-group.container.context-group-ecosystemContext__io.tempo.jira"]',
        SIDEBAR_GROUP,
      ],
      find: () => sidebarGroup('Tempo'),
    },
    sidebarStructure: { selectors: [SIDEBAR_GROUP], find: () => sidebarGroup('Structure') },
    sidebarSlack: { selectors: [SIDEBAR_GROUP], find: () => sidebarGroup('Slack') },
    sidebarBigPicture: { selectors: [SIDEBAR_GROUP], find: () => sidebarGroup('BigPicture') },
  };

  /*=============================================*
   *   Helpers                                   *
   *==============================================*/
  const ATTR = 'data-jira-cleanup';
  const hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const hasMenu = typeof GM_registerMenuCommand === 'function';

  // Run every selector, skip any the browser rejects, de-duplicate.
  function all(selectors) {
    const out = new Set();
    for (const sel of selectors) {
      try {
        document.querySelectorAll(sel).forEach((el) => out.add(el));
      } catch (e) { /* invalid selector in this browser - ignore */ }
    }
    return [...out];
  }

  // Sidebar add-on groups, matched by the first line of their heading.
  function sidebarGroup(name) {
    return all([SIDEBAR_GROUP])
      .filter((el) => (el.innerText || '').split('\n')[0].trim().startsWith(name));
  }

  // Menu choice wins; otherwise fall back to the settings default.
  function isHidden(key) {
    const fallback = !!settings[key]?.hide;
    return hasGM ? GM_getValue('hide_' + key, fallback) : fallback;
  }

  function setHidden(key, value) {
    if (hasGM) GM_setValue('hide_' + key, value);
    else settings[key].hide = value; // session only without GM_* storage
  }

  /*=============================================*
   *   Inject a plain <style> tag - no           *
   *   GM_addStyle needed                        *
   *==============================================*/
  function addStyle(css) {
    const styleEl = document.createElement('style');
    styleEl.type = 'text/css';
    styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
    return styleEl;
  }

  const TWEAK_ATTR = 'data-jira-cleanup-tweak';

  addStyle(`/* JIRA_CLEANUP */
[${ATTR}] { display: none !important; }

/* statusInTopRow: pull the status block up beside the watch buttons.
   z-index sits above the sticky top row (z-index 99), and fit-content
   keeps it from covering the buttons on the right. */
[${TWEAK_ATTR}="statusInTopRow"] {
  margin-top: calc(-1 * var(--jira-cleanup-status-shift, 0px)) !important;
  width: fit-content !important;
  position: relative !important;
  z-index: 100 !important;
}`);

  /*=============================================*
   *   Apply - tag or untag elements per item    *
   *==============================================*/
  function apply() {
    applyStatusTweak();
    watchLoadMore();
    for (const [key, finder] of Object.entries(finders)) {
      if (isHidden(key)) {
        for (const el of finder.find(finder.selectors)) {
          if (el && el.getAttribute(ATTR) !== key) el.setAttribute(ATTR, key);
        }
      } else {
        document.querySelectorAll(`[${ATTR}="${key}"]`).forEach((el) => el.removeAttribute(ATTR));
      }
    }
  }

  /*=============================================*
   *   Layout tweak - status into the top row    *
   *==============================================*/
  function applyStatusTweak() {
    const row = document.querySelector(STATUS_ROW);
    // Prefer the wrapper one level up (the whole status block), else the row.
    const block = row && (row.closest('[data-testid="ref-spotlight-target-status-and-approval-spotlight"]') || row);
    const tagged = document.querySelectorAll(`[${TWEAK_ATTR}="statusInTopRow"]`);

    const untag = () => tagged.forEach((el) => {
      el.removeAttribute(TWEAK_ATTR);
      el.style.removeProperty('--jira-cleanup-status-shift');
    });

    if (!isHidden('statusInTopRow') || !row) { untag(); return; }

    // Only when the status button is the only visible button in its row.
    const others = [...row.querySelectorAll('button')]
      .filter((b) => !b.matches(STATUS_BUTTON) && b.offsetParent !== null);
    if (others.length) { untag(); return; }

    // Already moved - leave it alone (measuring now would read 0).
    if (block.getAttribute(TWEAK_ATTR) === 'statusInTopRow') return;

    const status = row.querySelector(STATUS_BUTTON);
    const watch = document.querySelector(WATCH_BUTTON);
    if (!status || !watch) return;

    const shift = status.getBoundingClientRect().top - watch.getBoundingClientRect().top;
    if (shift <= 0 || shift > 120) return; // layout not as expected - do nothing

    block.style.setProperty('--jira-cleanup-status-shift', `${Math.round(shift)}px`);
    block.setAttribute(TWEAK_ATTR, 'statusInTopRow');
  }

  /*=============================================*
   *   Tweak - auto-load more comments           *
   *   An IntersectionObserver clicks the        *
   *   "Show more comments" button when it gets  *
   *   within 600px of the bottom of the screen. *
   *   After each click (or skipped click) it    *
   *   re-checks once a second, because the      *
   *   observer only fires when visibility       *
   *   changes - not when Jira reuses the same   *
   *   button that is still on screen.           *
   *==============================================*/
  const LOAD_MARGIN = 600;   // px below the screen to start loading
  const LOAD_GAP = 800;      // ms between clicks, lets a load finish
  const RECHECK_MS = 1000;   // ms before re-checking the button
  const MAX_RECHECKS = 10;   // stop polling a stuck button after this

  let lastLoadClick = 0;
  let recheckTimer = 0;
  const watchedButtons = new WeakSet();

  function nearScreen(btn) {
    const r = btn.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight + LOAD_MARGIN;
  }

  function scheduleRecheck(btn, attempt) {
    clearTimeout(recheckTimer);
    if (attempt >= MAX_RECHECKS) return;
    recheckTimer = setTimeout(() => tryLoadMore(btn, attempt + 1), RECHECK_MS);
  }

  function tryLoadMore(btn, attempt = 0) {
    if (!isHidden('autoLoadComments') || !btn.isConnected || !nearScreen(btn)) return;
    const busy = btn.disabled || btn.getAttribute('aria-busy') === 'true';
    if (busy || Date.now() - lastLoadClick < LOAD_GAP) {
      scheduleRecheck(btn, attempt); // try again shortly instead of giving up
      return;
    }
    lastLoadClick = Date.now();
    btn.click();
    if (settings.debug?.enabled) console.info('[Jira Cleanup] Loaded more comments');
    scheduleRecheck(btn, attempt); // same button still on screen? keep going
  }

  const loadMoreObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) tryLoadMore(entry.target);
    }
  }, { rootMargin: `0px 0px ${LOAD_MARGIN}px 0px` });

  function watchLoadMore() {
    document.querySelectorAll(LOAD_MORE_BUTTON).forEach((btn) => {
      if (watchedButtons.has(btn)) return;
      watchedButtons.add(btn);
      loadMoreObserver.observe(btn);
    });
  }

  /*=============================================*
   *   Tampermonkey menu - collapsible groups    *
   *   The menu only supports plain text items,  *
   *   so each group header is a clickable item  *
   *   that shows or hides its toggles. Only one *
   *   group is open at a time.                  *
   *==============================================*/
  const menuGroups = [
    { id: 'buttons', label: 'Top buttons', keys: ['agentsButton', 'automationButton', 'improveTaskButton'] },
    { id: 'layout', label: 'Layout tweaks', keys: ['statusInTopRow', 'autoLoadComments'] },
    { id: 'main', label: 'Main column & Activity', keys: ['tempoPanel', 'agentSessions', 'slackTab', 'worklogsTab'] },
    {
      id: 'sidebar', label: 'Sidebar',
      keys: ['sidebarDevelopment', 'cucumberField', 'sidebarTempo', 'sidebarStructure', 'sidebarSlack', 'sidebarBigPicture'],
    },
  ];

  let menuIds = [];
  let openGroup = hasGM ? GM_getValue('menu_open_group', null) : null;

  function itemState(key) {
    return settings[key].tweak
      ? (isHidden(key) ? 'ON' : 'off')
      : (isHidden(key) ? 'HIDDEN' : 'shown');
  }

  // Header summary, e.g. "4/6 hidden" or "2/2 on".
  function groupSummary(group) {
    const active = group.keys.filter(isHidden).length;
    const word = group.keys.every((k) => settings[k].tweak) ? 'on' : 'hidden';
    return `${active}/${group.keys.length} ${word}`;
  }

  function addMenuItem(text, onClick) {
    menuIds.push(GM_registerMenuCommand(text, onClick, { autoClose: false }));
  }

  function buildMenu() {
    if (!hasMenu) return;
    if (typeof GM_unregisterMenuCommand === 'function') {
      menuIds.forEach((id) => { try { GM_unregisterMenuCommand(id); } catch (e) { /* ignore */ } });
    }
    menuIds = [];

    for (const group of menuGroups) {
      const isOpen = openGroup === group.id;
      addMenuItem(`${isOpen ? '▾' : '▸'} ${group.label} (${groupSummary(group)})`, () => {
        openGroup = isOpen ? null : group.id;
        if (hasGM) GM_setValue('menu_open_group', openGroup);
        buildMenu();
      });
      if (!isOpen) continue;
      for (const key of group.keys) {
        addMenuItem(`      [${itemState(key)}] ${settings[key].label}`, () => {
          setHidden(key, !isHidden(key));
          refresh();
        });
      }
    }

    addMenuItem('Hide all', () => setAll(true));
    addMenuItem('Show all', () => setAll(false));
  }

  // "Hide all" / "Show all" only touch hide items, not layout tweaks.
  function setAll(hidden) {
    Object.keys(finders).forEach((key) => setHidden(key, hidden));
    refresh();
  }

  function refresh() {
    apply();
    buildMenu();
  }

  /*=============================================*
   *   Jira is a single-page app, so watch for   *
   *   new content and re-apply (once a frame)   *
   *==============================================*/
  let pending = false;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; apply(); });
  });

  function start() {
    observer.observe(document.body, { childList: true, subtree: true });
    apply();
    if (settings.debug?.enabled) runDebug();
  }

  buildMenu();
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);

  /*=============================================*
   *   Debug log + selector health-check         *
   *==============================================*/
  function runDebug() {
    console.info(
      '%c Jira Cleanup - vibe coded by Dan ',
      'color: #8ff; background: #111; font-weight: bold'
    );
    console.info('[Jira Cleanup] Hidden items:', Object.keys(finders).filter(isHidden));
    if (!hasMenu) console.info('[Jira Cleanup] No GM_* menu support - using settings defaults only.');

    if (!settings.debug.checkSelectors) return;

    // Give the SPA (and add-on iframes) time to render before counting.
    setTimeout(() => {
      console.info('%c[Jira Cleanup] Selector health-check (0 = dead, or add-on not on this issue):', 'font-weight: bold');
      const rows = [];
      for (const [item, finder] of Object.entries(finders)) {
        const raw = all(finder.selectors).length;
        const matched = finder.find(finder.selectors).length;
        rows.push({ item, hidden: isHidden(item), selectorMatches: raw, itemMatches: matched });
        if (matched === 0) {
          console.warn(`[Jira Cleanup] "${item}" matched 0 elements - selector may be broken, or this add-on is not on this page.`);
        }
      }
      const tweaked = document.querySelectorAll(`[${TWEAK_ATTR}="statusInTopRow"]`).length;
      const loadMore = document.querySelectorAll(LOAD_MORE_BUTTON).length;
      rows.push({ item: 'autoLoadComments (tweak)', hidden: isHidden('autoLoadComments'), selectorMatches: loadMore, itemMatches: loadMore });
      rows.push({ item: 'statusInTopRow (tweak)', hidden: isHidden('statusInTopRow'), selectorMatches: tweaked, itemMatches: tweaked });
      if (console.table) console.table(rows);
      else console.info(rows);
    }, 3000);
  }

})();