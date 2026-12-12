# HelpDesk

A simple, modern help desk for **Fibersoft ERP (v15 & v16)**. Any user can send a functional ("how do I…?") or
technical ("error / not working") query from any screen, and the Administrator and the allowed support team
answer, track and resolve it.

App: `fibersoft_helpdesk` · Module: **HelpDesk** · Works without any other app installed.

## What's new in v1.4

**The app is now called HelpDesk, and no record name contains "Fibersoft".** DocTypes, roles, reports, the
workspace, pages and the module are renamed in place by `bench migrate`. Tickets, replies, attachments, assignments,
settings, teams, topics, articles and user roles are all kept; this was tested by upgrading a real v1.3 site with
data. New tickets are numbered HD-YYYY-#####, and existing FHD-… tickets keep their numbers. The Support Desk is now
at `/app/helpdesk-support` and the dashboard at `/app/helpdesk-dashboard`.

**No blue in dropdowns.** Every Select field opens a light-grey v16-style list with a tick on the chosen item: on
the app's forms, lists, reports, the Support Desk, the dashboard and the help panel. This uses the browser's
customizable select (Chrome / Edge 135+). Other browsers keep their own list but show a grey selected row.
Checkboxes and focus outlines are neutral grey too.

**Show Help Button on Mobile.** A clear switch in Settings → Help Button → Mobile & Small Screens. When it's off,
the button is hidden on phones and small screens, while desktops still show it. If you had chosen "Hide" before,
the upgrade turns the switch off for you.

**New reply composer on the ticket form.** The Conversation tab is now a card: the original request, the full
thread, attachments and a status chip. Below it is the same composer as the Support Desk: a Reply / Internal note
switch, the recipient, canned replies, attach or paste screenshots, Ctrl + Enter, and Send / Send & wait /
Send & resolve. Notes turn amber and say who can see them, and drafts are kept per ticket. Users (not agents) get a
"Reply in Help Panel" button instead.

## What's new in v1.3

**Fixed: blank page after searching.** When the desk started, the help button read the current route before the
desk had finished loading it. `frappe.get_route_str()` then crashed, which stopped the rest of the desk's start-up
and the start-up code of other apps. As a result, searching or moving to another page could show a blank page.
The button now reads the route safely, waits until the desk has loaded the route, and is wrapped so that a problem
in the help widget can never stop the desk. The Support Desk keyboard shortcuts got the same fix, and they now
ignore typing in any input, including the search bar.

**Fixed: help button showing at the top left.** The button used the class names `circle`, `square`, `pill` and
`tab`. Another stylesheet in the instance also uses `.circle`, with a fixed position, and that pulled the button to the top
left. All button classes now carry the `fhd-` prefix, and the position is applied with priority, so no other
stylesheet can move it. The default is **Bottom Right**.

**New button options** (Settings → Help Button):

| Section | Options |
|---|---|
| Position | 7 positions: Bottom Right / Left / Center, Top Right / Left, Middle Right / Left · side and top/bottom distance · panel opens on the button's side, right, or left |
| Dragging | users can drag the button anywhere; the spot is remembered per user (optional); double-click puts it back |
| Mobile | its own position (or hide) below a width you choose, its own size and edge distance |
| When to show | entrance animation (None, Fade In, Slide Up, Pop, Bounce) · show after N seconds · hide while scrolling down · users can hide it until the next login (Ctrl + / still opens help) · only show on chosen screens · hide on chosen screens |
| Layering | stacking level (z-index), for when another floating widget sits on top |

The Settings preview now shows a small desktop and phone screen with the exact button spot. **Tools → Reset My
Button Position** brings back a dragged or hidden button. Saving Settings updates the button straight away for
every open browser.

Screen lists accept what you see in the address bar, e.g. `sales-invoice`, `customer`, `query-report/General Ledger`
or `Sales Invoice`.

## What's new in v1.2

**Verified on v15 and v16.** The full scenario suite (74 checks) passes on ERP framework v15 and v16.65
(Python 3.14). v16 extras: the app appears as a tile on the v16 desktop / Apps screen, for support agents.

**Names used by the app** (since v1.4; v1.2 and v1.3 used a "Fibersoft Help Desk" prefix):

| Kind | Names |
|---|---|
| Module | HelpDesk |
| DocTypes (11) | HelpDesk Ticket, … Ticket Reply, … Team, … Team Member, … Topic, … Settings, … Response Target, … Allowed Role, … Excluded User, … Canned Response, … Article |
| Roles | HelpDesk Agent, HelpDesk Manager |
| Pages | helpdesk-support, helpdesk-dashboard |
| Reports | HelpDesk Ticket Register, … Agent Performance, … Target Compliance |
| Workspace | HelpDesk |
| Live-update channels | fibersoft_hd_ticket, fibersoft_hd_queue, fibersoft_hd_alert |
| Styles | every CSS class and variable starts with `fhd-` |
| Ticket numbers | HD-YYYY-##### (FHD-… from v1.2–1.3 are kept) |

* **Conflict check before install:** `bench --site <site> execute fibersoft_helpdesk.preflight.report` lists all 20
  names and whether any already exists. The same check runs automatically during `install-app` and stops the
  install, naming the clash, if another app owns any of them.
* **Upgrading from 1.0 / 1.1:** `bench migrate` renames everything in place. Tickets, replies, attachments,
  settings, teams, topics, articles, assignments, notifications and user roles are all kept (tested on a real
  1.1 site with data). Version 1.4 renames them once more, to the names above.

**UI/UX:**

* **Help panel Home:**
  * a greeting with "we typically reply in about N min", calculated from your team's recent first replies;
  * search for answers;
  * four action tiles: Ask a question, Report a problem, My tickets (unread count), Browse answers;
  * your open tickets.
* **New ticket:**
  * a routing preview ("Goes to Technical Support · reply within 4h");
  * drafts auto-saved, so nothing is lost if the panel closes;
  * keyboard navigation in the topic search (↑ ↓ Enter Esc).
* **Ticket view:** a progress stepper (Submitted → In progress / Waiting on you → Resolved → Closed) with dates.
* **Support Desk:**
  * a requester card (email, total and open tickets, their other tickets one click away);
  * a deadline progress bar on every queue row (green, orange, red; amber while waiting on the user);
  * reply drafts kept per ticket;
  * keyboard shortcuts: J/K next/previous, R reply, N internal note, A assign to me, / search, ? help.

## What's new in v1.1

* **Modern line icons** everywhere (no emoji): topics, panel, Support Desk, dashboard, alerts.
* **Help button you can configure:**
  * icon or your own logo, label, and shape (circle, rounded square, pill with label, side tab);
  * size, position (bottom or middle, left or right), distance from the edge and idle opacity;
  * unread badge, pulse on new reply, tooltip, Ctrl + / shortcut;
  * hide it on chosen screens or for agents.
* **User access:** everyone, only selected roles, or everyone except selected roles, plus a list of excluded
  users. Switches for attachments (with a size limit), choosing urgency, reopening, ratings and the
  articles tab. All of these are enforced on the server too.
* **Appearance:** themes (Modern Neutral in the v16 style, Violet, Ocean, Emerald, Sunset, Rose, Midnight, or
  Custom colours), header style (Light, Solid or Gradient), font, corners, panel size (Compact, Standard, Wide
  or Centered window), spacing, and the topic picker (Dropdown, Chips or Grid). The Settings form shows a
  **live preview**.
* **Redesigned help panel:**
  * a compact header with an expand button;
  * a Question / Problem switch;
  * a searchable topic dropdown;
  * attach and paste controls inside the details box;
  * one-row urgency buttons;
  * a sticky send bar (Ctrl+Enter);
  * chat bubbles with avatars.
* **Real-time alerts:** an instant pop-up with an *Open* button, an optional sound (Chime, Pop or Ding) and a
  browser/desktop notification when the tab is in the background. They go:
  * **to users** when support replies, resolves the ticket or needs more information;
  * **to agents** on a new ticket, a user reply or reopen, and an assignment;
  * **to managers** on missed targets.

  Each event can be switched on or off. *Tools → Test Pop-up Alert / Test Sound* in Settings lets you try them.
* **Dashboard:** KPI cards with icon tiles, trend chips, sparklines and progress rings, chart cards with
  icons, and an agent table with avatars.

Upgrading from 1.0 runs a patch that converts emoji topics to icons and gives every new option its default.
Real-time pop-ups need the realtime (socket.io) service running, as it is in a standard production setup.

## For users: the Help button

A round **?** button sits at the bottom-right of every screen (with a red badge when support has replied).

* **New Ticket:** choose *A question* or *A problem*, pick a topic chip, and type a subject. Matching help articles
  appear as you type, so many questions answer themselves. Then add details, choose urgency, and drop, browse or
  **paste a screenshot (Ctrl+V)**.
* **Automatic context:** the screen and document you were on (e.g. *Sales Invoice SINV-0012*) are attached
  automatically, along with browser and screen size. You can remove them with one click.
* **My Tickets:** a chat-style conversation with the support team, live updates, replies with attachments,
  *"Yes, it's fixed"* / *"Still a problem"* buttons, 1–5 star rating, and reopen within the allowed days.
* **Help Articles:** search the knowledge base and vote whether an article helped.

Users only ever see their own tickets, and never see the team's internal notes.

## For the support team: the Support Desk (`/app/helpdesk-support`)

* **Queues** with live counts: My open, Unassigned, All open, Overdue, Waiting on user, Resolved, Everything.
  Filters by team, priority, type and agent, plus search. Tickets are sorted urgent and unread first.
* **Ticket pane:** the original request with screenshots and context link, then the full conversation. From there agents can:
  * reply to the user or add a 🔒 internal note;
  * insert a ⚡ canned reply, personalised with the user's name and the ticket number;
  * use *Send & wait for user* or *Send & resolve*;
  * change status, priority, agent, team or type inline;
  * *Take it* (assign to themselves), *Merge* duplicates, or *Save as article*.
* **Board view:** Kanban columns by status; drag a card to change its status.
* **Bulk actions:** assign selected tickets to yourself, or mark them in progress, resolved or closed.
* **Live updates:** the desk refreshes automatically when users reply or tickets change.

## Automation

| Feature | Behaviour |
|---|---|
| Routing | A topic sends the ticket to its default team; topics like *Error / Bug* raise the priority automatically |
| Auto-assignment | To the team member with the **fewest open tickets** or **round robin**; agents on leave can be marked unavailable |
| Response targets | First-response and resolution deadlines per priority (default: Urgent 1h/8h, High 4h/24h, Medium 8h/48h, Low 24h/120h) |
| Clock pause | The resolution clock pauses while *Waiting on User* and resumes when the user replies |
| Breach alerts | Every 15 minutes tickets are checked; overdue ones alert the agent (or team) and the managers |
| Auto-close | Resolved tickets close after N days without a user reply |
| Assignments | Standard *Assigned To* (ToDo) entries are kept in sync, so tickets also appear in each agent's to-do list |
| Notifications | In-app bell alerts for new tickets, replies, assignments, resolution, reopen, ratings and breaches; optional email |

## Dashboard (`/app/helpdesk-dashboard`)

Light theme. It has **8 clickable KPI cards**, each with secondary figures and a trend against the previous
period: Open, Overdue, Created, Solved, Avg first response, Avg resolution, Targets met %, Satisfaction.

Charts, each with switchable chart types:

* created vs solved by day;
* functional vs technical;
* top topics;
* priority;
* status.

It also has an agent workload and performance table, a *Needs attention* list and *Low ratings to review*,
filters for period and team, and a Print button.

## Reports

* **HelpDesk Ticket Register:** every ticket with timings, target status, rating and source document.
* **HelpDesk Agent Performance:** handled, solved, open, average response and resolution, targets met %,
  rating and reopened.
* **HelpDesk Target Compliance:** response and resolution targets met or missed by priority, type, topic,
  team or month.

## Data model

| DocType | Purpose |
|---|---|
| HelpDesk Ticket | The query, with status, priority, team, agent, deadlines, timings, context, resolution, rating |
| HelpDesk Ticket Reply | Conversation entries: reply, internal note or system event |
| HelpDesk Team (+ Team Member) | Agent groups with availability and auto-assign |
| HelpDesk Topic | Topics with icon, type, default team and default priority |
| HelpDesk Article | Knowledge base, with views and helpful / not-helpful votes |
| HelpDesk Canned Response | Saved answers with placeholders |
| HelpDesk Settings (+ Response Target, Allowed Role, Excluded User) | Help button texts, assignment rule, response targets, pause, auto-close, reopen window, email |

**Roles:** every logged-in user can raise tickets. **HelpDesk Agent** handles tickets. **HelpDesk Manager**
gets settings, deletion and breach alerts. Adding a user to a team gives them the agent role automatically.

## Install (your server)

```bash
cd /cloudclusters/erpnext/frappe-bench
bench get-app https://github.com/mna77/fibersoft_helpdesk      # or a local path
bench --site default execute fibersoft_helpdesk.preflight.report   # optional: confirms no name conflicts
bench --site default install-app fibersoft_helpdesk
bench build --app fibersoft_helpdesk
supervisorctl restart all
```

Upgrading from an earlier version (keeps all tickets and settings):

```bash
cd /cloudclusters/erpnext/frappe-bench/apps/fibersoft_helpdesk && git pull      # or replace the folder with the new zip
cd ../.. && bench --site default migrate
bench build --app fibersoft_helpdesk
bench --site default clear-cache
supervisorctl restart all
```

Then hard-refresh the browser (Ctrl + Shift + R).

Installing creates two teams (Functional Support, Technical Support), 11 topics, response targets and three
canned replies. Then:

1. Open **HelpDesk Team** and add your agents (they get the agent role automatically).
2. Review **HelpDesk Settings**: assignment rule, response targets, auto-close days, help-panel texts.
3. Optionally write a few **Help Desk Articles** for common questions.

## Testing

```bash
bench --site test-site set-config allow_tests true
bench --site test-site execute fibersoft_helpdesk.scenarios.run_all
```

The scenarios create demo users and tickets, so run them on a **test site** only. They cover:

* routing, least-open and round-robin assignment, and ToDo sync;
* privacy, so users can't see or edit others' tickets or attach files to them;
* private screenshots, hidden internal notes and unread tracking;
* clock pause and resume, breach detection with manager alerts, and priority re-targeting;
* resolve, rate, reopen, auto-close and merge;
* canned replies and the knowledge-base flow;
* validations, dashboard, all reports, and report access.

Result: **80 / 80 checks passed on v15 and on v16**, including real-time alert delivery, notification switches, access rules and user permission switches.

## Notes

* Tested on v15 and v16.65. Assignments use plain ToDo records, and cache and permission-hook calls are written to work the same on both versions.
* The help panel, alerts and dashboard were rendered in headless Chrome against mock data, with no script errors.
  The full desk could not be built in the development environment, so do a short smoke test on staging first.
* Deadlines count calendar hours (24×7). Working-hours calendars are not included.
