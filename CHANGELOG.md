# Station 93 change log

Newest first. Kept in sync with changelog.js (the app shows the same list in Settings > Updates > Change log).

## 2.40.4 - No more interruptions while typing (2026-12-13)

- formBusy(): background sync / Bryx redraws wait while a field has focus or was typed in within 3 minutes (search boxes excepted).

## 2.40.3 - New call bar clears (2026-12-13)

- Respond bar: offer dropped for cleared/cancelled/Completed calls; endResponse clears the offer for the call; Not mine renamed Clear.

## 2.40.2 - Stray green dot (2026-12-13)

- Drafting desk: save status hidden when empty (no call open).

## 2.40.1 - Completed tile, no Under control time (2026-12-13)

- Assignments tiles: Completed replaces Ready to Complete.
- Drafting desk: Under control time removed (field, time checks, printed report).

## 2.40.0 - No more Google pop-ups (2026-12-13)

- Stay connected to Google: /applink, /apptoken, /appunlink on st93-push; signIn() uses the linked server token first; no pointerdown pop-up when linked.

## 2.39.1 - Old Bryx alerts stop coming back (2026-12-13)

- Bryx notifications persisted locally; bryxPopOnce() dedupe by id (store bryx_popped); bell repeats removed at load.

## 2.39.0 - Stay signed in (2026-12-13)

- Stay signed in: sign-in session also kept in localStorage (st93p.*) when locksettings.stay is not false; Sign out and wipe clear it.

## 2.38.0 - Mandatory sync (2026-12-13)

- Mandatory sync: app_min version gate (updGate), 30 s sync, 2 s push after save, NOT SYNCED tag; tombstones win over Claude replies and cleanup stamps.

## 2.37.1 - Instant push connected (2026-12-13)

- Set pushUrl in config.js to the deployed st93-push service.

## 2.37.0 - Instant dispatch push (2026-12-13)

- Instant dispatch push: Settings section (pushOn / pushOff / pushTest) subscribes this device with the push service's VAPID key (GET /vapid, POST /subscribe with the Google token), the service worker shows the push and posts BRYX_PUSH to open windows, which sync and check Bryx at once. maintSet tells the service (POST /pause). syncShared and fastWatch also read bryx-live.json (uploaded by the PC helper with drive.file). CSP connect-src adds *.a.run.app and *.cloudfunctions.net. config.js gets pushUrl.

## 2.36.4 - Google sign-in waits until you are signed in (2026-12-13)

- The pointerdown handler that renews the Google token (`signIn(true)`) now returns while `body.locked` is set (sign-in, PIN unlock, lock screen). The Google window was opening on the first PIN digit and taking the keyboard. CSP hash updated.

## 2.36.3 - Updates install again (2026-12-13)

- 2.36.2 was published with an empty `sw.js` (truncated by the release script), so no update could install. `sw.js` is restored; its install step now fetches each shell file with a per-version `?v=<V>` query (fresh past the GitHub Pages CDN cache) and stores it under its plain URL.

## 2.36.2 - Maintenance tag in the header (2026-12-13)

- `maintBanner()` now adds a small orange `#maintTag` pill inside `header.top` (after the `.grow` spacer) instead of prepending a sticky `#maintBar` strip to `body`, which covered the header. Any leftover `#maintBar` is removed. CSP hash updated.

## 2.36.1 - Fix: app opened to a blank screen (2026-12-13)

- 2.36.0 changed the main inline script but not its `sha256-` hash in the Content-Security-Policy `script-src`, so the browser blocked the script and only the empty sign-in shell showed. The hash is updated. Any change to the inline scripts must update the CSP hash.

## 2.36.0 - Maintenance mode (2026-12-13)

- New **Settings > Maintenance mode** (admins only, PIN). When on, every device stops the Bryx dispatch watch (`checkBryx`), Bryx pop-up calls (`bryxAuto`) and automatic Respond (`respAuto`), and only reads the shared file: `syncShared()` returns before saving unless the admin device is pushing the switch or a reset (`cfg.maint_push`).
- The switch is stored at the top level of `station93-data.json` as `maintenance: {on, at, by}`. It travels through `shared_extra`; an admin's change waits in `cfg.maint_pending` (newest `at` wins) and rides with the next save.
- An orange bar (`#maintBar`) shows on every screen while maintenance is on.
- **Reset report records** (maintenance on, admin, PIN): downloads a backup, then removes every call with the normal delete tombstones (`deleteCalls`), so no device brings them back. Mileage, crew, apparatus, service log, requests, tasks, chat and reminders are kept.

## 2.35.1 - Full FireWorks hand-off with narrative (2026-12-13)

- Drafting desk, Hand-off card: 'What FireWorks receives' now lists everything you fill in FireWorks, in the order of its pages - General (Internal Incident #, station, shift, risk, mutual aid, emergency), Incident Types and flags, Action & Tactics, Address & Location, the full Incident Narrative, Authorization (Member Making Report / Officer In Charge), and the Response tab (times, each apparatus with its crew and fire numbers, WCFR mutual aid for MD units).
- Your standing FireWorks defaults are filled in where you haven't set a value (Risk Low, Emergency, flags No, in use / people present Yes, Aid Received when an MD unit is on the call, Chief Day as OIC when he is on A904). Missing items show in red; Copy values copies the whole list, narrative included.

## 2.35.0 - Clear response button (2026-12-12)

- New **Clear response** button on the On call bar (Calls tab) and on the Response card in the Drafting desk. It ends response mode on this device: the red backdrop pulse stops and the bar is removed.
- The call is not changed. Times, stage, notes and mileage stay as they are; use Clear call for that.
- A cleared or cancelled call no longer counts as a live response. `updateBackdrop()`, `respondBar()` and `activeCall()` (Station TV) drop the stale `resp` flag and release the wake lock, so the red pulse and the red call card cannot stay on after the call is cleared on another device.
- Station TV mode: the red call card has its own **Clear response** button, and the 60-minute fallback card skips cancelled calls.
- Station TV mode: the red call card is spaced out. Its padding is 2.4vh/2.6vw, the number and type sit on line one, the address on its own line (`.tvcsub`), and the zone, units and dispatch time sit in a wrapped row with 2.4vw gaps and a dim `·` between them (`.tvmeta` / `.tvsep`). The old single run-on `small` line is gone.

## 2.34.9 - Call numbers always match the CAD (2026-12-11)

- A call's number is checked against its CAD at every sync merge and before every push. An old save that stored call 7 for CAD `2026-00001007` is corrected to 1007, given a new `_mod` and a history line, so it wins the newest-record rule on all devices.
- The same check runs when a reply is applied and before the shared file is pushed. A call whose number already matches is left alone; test calls keep their test number.
- `APPV` and the service-worker cache are 2.34.9; the CSP hash was recomputed.

## 2.34.8 - Sign-in screen: animated background, red card (2026-12-11)

- The `splash.jpg` photo is gone from `.gate`. The gate uses the splash backdrop (the two red washes on `#08090c`), and the `.sp-fx` layer (bokeh, tiles, lines) moved out of `#splash` into `#gate`, so it keeps moving on the sign-in screen. `.splash` is transparent.
- New `.gate-brand` on the sign-in left: the red banner, `STATION 93` and the motto, with no entry animations. On phones it sits at the top; it is hidden on screens shorter than 820 px.
- The card is red in every theme: the base `.gate` variables hold the splash reds, and the Hologram and OPS 1 Blue `.gate` overrides are removed. `#gate .gatecard` adds the red border and glow; the focus ring is warm.
- `APPV` and the service-worker cache are 2.34.8; the CSP hash was recomputed. The splash still runs 1.4 s when it is on.

## 2.34.7 - Opening splash: bigger label (2026-12-11)

- The opening screen is the larger red "Argyle Fire District" banner, `STATION 93` and the tagline. The gold cross (with its blue disc and large `93`) is gone.
- Six red beacon bokeh circles flash at the edges (0.6 s loop). A slowly moving grid, four faint UI tiles and two light lines sit behind the words. The old still grid and the `splScan` band are gone.
- All motion stops under `prefers-reduced-motion` (a soft static bokeh remains). The run time is still 1.4 s; the sign-in gate still uses `splash.jpg`.
- `APPV` and the service-worker cache are 2.34.7; the CSP hash matches. No new files or images.

## 2.34.4 - OPS 1 Blue theme (2026-12-11)

- Settings > Themes has a fifth choice, `ops1blue` ("OPS 1 Blue"). Same palette numbers as the PC app's block in `app/theme.css`.
- The theme is one palette block, one `body` backdrop, one `.gate` variable line, the scan band on `body::after` and the scan lines on `body::before` (fixed, `inset:0`, `z-index:35`, `pointer-events:none`). The sign-in card stays above it.
- Square corners, like the PC app (`--r:2px`). `--accent-fg` / `--on-ok` / `--on-bad` are dark, so text on the light fills stays readable (the drafting.css fill rules get an `ops1blue` line).
- The Street and Satellite Google map uses the dark style, behind the `#05080d` page colour. Print turns the band off and the page white.
- The head script sets `data-skin` for `hologram` and `ops1blue` before first paint, so the theme does not flash light. The CSP hashes were recomputed with `node toolkit/csp-hash.js --write`.

## 2.34.3 - Call numbers: 4-digit CADs (2026-12-10)

- A new call from a Bryx dispatch email now takes the whole number after the year: CAD `2026-00001007` gives call `1007`. Before, the app used the last 3 digits, so it gave call `7`.
- 3-digit CADs are unchanged: `2026-00000952` gives `952`.
- The same rule now runs when the call sheet saves a call, so a CAD typed or imported there keeps its full number.
- The record id is still the last 3 digits of the CAD (the existing id rule). Only the call number shown changes.

## 2.34.2 - Themes: one setting (2026-12-10)

- The theme is now one setting per device (`st93t.theme` = `auto`, `light`, `dark` or `hologram`) instead of a light/dark key plus a separate skin key. The four choices, the moon button and the colours work the same.
- Removed: `skinPref`, `lookNow`, `setLook`, `applySkin`, the doubled `[data-theme]` selector, and one unused colour variable. `themePick()` and `themeName()` are the only theme helpers now. A leftover `st93t.skin` is carried over to `st93t.theme` once, then deleted.
- Base rules now read colour variables instead of fixed colours: `--dept-bg`/`--dept-fg`/`--dept-muted` (Department tile and event rows), `--on-ok`/`--on-bad` (text on green and red fills), and `--g-*` on `.gate` for the sign-in card, its buttons, its ABC / 123 box and the PIN pad. Hologram sets those variables, so the theme block is the palette, the page grid and one `.gate` line instead of about 25 separate rules.
- `applyTheme()` always writes an explicit `data-theme` (`light` or `dark`), so the tablet's own setting is read in one place; the head script sets the same attributes before first paint.

## 2.34.1 - Hologram: no white boxes (2026-12-10)

- Hologram now covers the places that were still white: the sign-in card, the ABC / 123 box, the PIN number pad and its dots, the Department Tasks tile, the tasks and events rows with their Edit and Done buttons, and the Street and Satellite maps (a dark Google Maps style with a #03070e background).
- Text on the coloured fill buttons (On scene, In service, In use and the rest) is now dark in Hologram, because white on cyan is hard to read; Drafting's timeline and response chips get the same. New variables `--on-ok` and `--on-bad`; the response bar uses `--accent-fg`.
- The event-row buttons lost their fixed dark text, so they take the row's own colour in every theme.
- The head script only sets `data-skin` for `hologram`, so a stale or odd value cannot reach the page.
- The print sheet in Report Drafting stays white on purpose: it is paper.

## 2.34.0 - Themes (2026-12-10)

- Settings has a new Themes card with the same four choices as the PC app: Follow the tablet, Light, Dark and Hologram. Hologram is the deep blue command-table look with the map grid and thin cyan light.
- The theme is a setting on this device only, so the tablet and the PC can look different. The moon button in the top bar still switches light and dark, and it leaves Hologram.
- Code: Hologram is `data-skin="hologram"` on the html element plus `data-theme="dark"`; the head script sets both before first paint. Theme rules and the picker styles sit at the end of the first style block. Palette numbers match the PC app's Hologram. (2.34.2 moved the stored choice to one key, `st93t.theme`.)

## 2.33.7 - Crew list: one compact row (2026-12-10)

- List view is now one short row per person or apparatus: name, status, role, chips, add box and the In service / Out of service buttons in a single line that wraps only when it must.
- Sizes: 14px names, 11px notes and chips, 26px buttons and boxes, 4px gaps.

## 2.33.6 - Crew tab: smaller list, split sections (2026-12-10)

- List view is smaller: tighter cards, 15px names, 12px notes, 26px crew chips and 30px controls.
- Apparatus and Crew now sit in their own blocks, split by a line and extra spacing, in both Tiles and List view.

## 2.33.5 - Crew tab: tiles or list (2026-12-10)

- The Crew tab has a **View** switch at the top: **Tiles** (the wide cards, as before) or **List** (one card per line, tighter spacing). It covers both the Apparatus and the Crew lists.
- Each device keeps its own choice. The default is Tiles.

## 2.33.4 - Freebuff handoff button (2026-12-10)

- The Freebuff card now has **Write the Freebuff handoff**. It saves `to-freebuff.json` to your Drive sync folder - the same package the Claude channel sends (exported_at, the changes waiting, and a snapshot of calls, crew, apparatus, mileage, reminders, tasks and agent status), plus the request text a Freebuff chat needs.
- **Copy the request** puts that request text on the clipboard, and the card now shows when the handoff was last written. Nothing is sent to Freebuff by the app, and nothing is sent or Completed on your reports.

## 2.33.3 - Freebuff backup card (2026-12-10)

- Settings has a new card, Freebuff backup (spare channel), with a Load Freebuff's reply button. When Claude cannot run, Freebuff does the sync in a chat and writes `sync\from-freebuff.json`; the button reads it from your Drive sync folder and applies it exactly like a Claude reply - stages, needs, narratives, approvals, mileage rows and notices.
- The card shows when the last Freebuff reply was loaded, when that reply was made, and the last problem if a load failed. Loading the same reply twice is skipped, and Freebuff never sends email or Completes a report.

## 2.33.2 - Send for approval stages the email draft (2026-12-07)

- Fix: Send for approval never got the report email to Gmail - it only locked the report, and the app never sends email. It now also asks Claude to stage the report email (CAD subject, narrative, AVFD units, EOR) as a Gmail draft at the next sync. Nothing is sent from the app; you send the draft.
- The report shows 'email draft requested; waiting on 913 or C9' until the approval comes back.

## 2.33.1 - Drafting desk scrolling fixes (2026-12-07)

- Drafting desk: the section tabs (Call, Times, Classification...) now stick to the very top while you scroll the report - before, a strip of the form showed above them.
- The Draft queue is its own scrolling box: the list scrolls inside it and + New call stays at its bottom. On tablets the Required items / Report email / Approvals cards now sit under the report form instead of under the queue, so the queue no longer runs over them.

## 2.33.0 - AVFD units line in the report email (2026-12-06)

- Report email: between the narrative and EOR:ABishop#968 there is now an 'AVFD units' line listing each apparatus with its crew's fire numbers, written the narrative way - e.g. 'AVFD units: E906(#968), A903(#901)', two on one unit 'E906 (#968)(#959)', POV(#959) for a member in his own vehicle.
- Body is now: narrative, blank line, AVFD units line, blank line, EOR:ABishop#968. A report with no units yet shows 'AVFD units: [?]'.

## 2.32.0 - Import CAD / Bryx data (2026-12-06)

- Drafting desk, Dispatch card: new IMPORT CAD / BRYX DATA button. It finds the call's Bryx dispatch email (by CAD #, Bryx incident, or street and time) and the Bryx pop-up the PC caught, and lists what each report field would get.
- It can fill: CAD # (when the call's number was a guess), call date and dispatch time, dispatch call type (with the dispatcher's CAD note, e.g. 'Lift assist (fire)'), street, cross streets, map position, district / zone, other agencies' units (e.g. MD4), and the CAD notes into your notes. Empty fields are ticked for you; untick anything you don't want. Nothing else changes.
- FireWorks: tick 'Ask Claude to pull this call's FireWorks data' - the app has no link to FireWorks, so Claude does it in a Neris chat and sends the data back.
- Reading Bryx emails needs the Bryx dispatch watch turned on in Settings (it gives the app read-only Gmail access); the pop-up works without it.

## 2.31.0 - Narratives in your style; actions by type (2026-12-06)

- Build narrative now writes in your own report style (from ~50 of your sent narratives): 'AVFD was dispatched to said address for emergent / non-emergent <call type>.', then '<units with crew #s> responded and arrived on scene, <what was found>.', the PT line and vitals when filled, the outcome, and your closing line 'All AVFD units returned to service with nothing further.'
- Units are written your way - E906(#968), A903, two on one unit E906 (#968)(#959) - roadway calls say 'said area', mutual aid adds 'as mutual aid', and a cancelled call reads 'responded and was cancelled en route by [?]'. Anything not filled in is still marked [?]; nothing is made up.
- The 'On arrival' and 'Outcome' boxes now hint at your wording (e.g. 'making contact with the patient inside the home', 'Medics arrived and took over patient care.').
- Actions taken are now dropdowns grouped by the incident type: the groups that fit the call's NERIS type (e.g. Emergency Medical Care for a medical call, Suppression / Ventilation / Search for a fire) come first, closed; every other group is under Other actions. A group shows how many actions are ticked in it.

## 2.30.2 - No 80-word minimum; times not required (2026-12-06)

- Drafting desk: the narrative no longer needs 80 words. Any written narrative counts as done, so Send for approval and Mark Ready to Complete are not held back by length.
- Times are no longer required either: dispatched / on-scene times and their order move from Required to the quality list - still shown as a reminder, but they don't block sending. The [?] gap and patient-detail checks still apply.

## 2.30.1 - Awaiting approval: Administrator unlock only (2026-12-06)

- A report sent for approval stays PIN-locked until its approval status changes (913 or C9 sent back by Claude, or ticked in Approvals by an Administrator).
- Only an Administrator can unlock it by hand: the desk shows 'Administrator unlock' to Administrators and no unlock button to anyone else. The call sheet and bulk changes on the Calls tab follow the same rule. Reports Claude is reviewing unlock with the PIN as before.

## 2.30.0 - Send for approval (2026-12-06)

- Drafting desk, Approvals card: new blue Send for approval button. It asks 'Are you sure?', then puts the report into review mode - Under Review, read-only - and the button turns purple and reads Under Review.
- It is ready once the narrative is written and every required item is done (officers only). Nothing is emailed from the app - send the report email yourself with Copy email, or in a Neris chat.
- When 913 or C9 approves (sent back by Claude, or ticked by an Administrator with the PIN - no unlock needed while it waits), the report unlocks by itself and moves to Approved Narratives; then Mark Ready to Complete as before.
- While it waits, the desk shows 'Awaiting approval - read-only'; hover the Under Review button to see when it was sent. Reports Claude is reviewing keep working the way they did.

## 2.29.3 - Respond banner; Dispatch card first again (2026-12-06)

- Drafting desk: the Dispatch card is no longer pinned - it is the first card again and scrolls with the rest of the form (2.29.2's pin undone; the simpler timeline stays).
- Response mode now puts a Respond banner across the top of whatever screen you are on (red for Emergent calls) with Respond and Not mine. Respond opens the Drafting desk right at the Dispatch card, with En route, On scene, Clear call and Cancelled / Cleared ready.
- A locked device shows the banner right after you unlock. The Respond bar on the Calls tab jumps to the Dispatch card the same way.
- The crew list no longer pops up over the response buttons when you respond - add units and crew with Import units & crew in the Resources card.

## 2.29.2 - Dispatch pinned on top; simpler timeline (2026-12-06)

- Drafting desk: the 01 · Dispatch card, with the response strip, is pinned at the very top of the desk and stays there while you scroll; the section tabs stick right under it. On a phone or a short screen it scrolls normally so it doesn't cover the form.
- Times: the timeline bar and its totals no longer show Turnout or Overhaul - just Response (dispatch to on scene), On scene (on scene to cleared) and Total.

## 2.29.1 - Claude-sent calls start response mode (2026-12-06)

- Calls Claude sends start response mode too: a new Bryx call (or a Claude test call marked as a drill) that arrives in a Claude reply puts the device that reads it into response mode, not only the other devices.
- The 5-second dispatch check now also watches Claude's reply folder, so a call Claude pushes arrives within seconds instead of at the next 2-minute sync.
- Test calls still never trigger response mode unless Claude marks them as a drill.

## 2.29.0 - Bryx calls start response mode on every device (2026-12-06)

- Bryx calls now put every signed-in device into response mode. When the Admin PC's helper catches a Bryx pop-up, the call is made from it at once: call type with its dispatch code (e.g. Seizure (32B03)), street, units and box.
- Forced sync: every open device checks Drive every 5 seconds (15 in the background), and the Admin PC's helper now scans for Bryx pop-ups every 2 seconds (was 5) for a new Bryx pop-up or a changed shared file and syncs at once, so the call reaches all devices within seconds instead of up to 2-5 minutes.
- On each device the dispatch tones sound, the call is read out and the Response opens in the Drafting desk. A locked device opens it right after you unlock; a device already on another call offers the new one instead of switching. Mandatory - there is no off switch. Calls older than 15 minutes don't trigger it.
- A pop-up has no CAD #, so the number is a guess until you confirm it. When the Bryx email for the same dispatch arrives (same street, within 20 minutes) it adds the map position and units and tells you the real CAD # instead of making a second call. A call made from a Bryx email also starts response mode on every device.

## 2.28.3 - No A903 transport (2026-12-06)

- Drafting desk, EMS detail: no "Transported by A903" anywhere - A903 does not transport. The Transporting unit hint now reads MD4.
- Any dropdown whose saved value is no longer a choice (for example an old "Transported by A903", or an answer changed by the FireWorks match in 2.28.2) still shows it, marked "no longer a choice", until you pick another option. Nothing is wiped silently.

## 2.28.2 - Drafting desk matches FireWorks (2026-12-06)

- Drafting desk answers now match the FireWorks Incident Info page exactly: Action & Tactics (every FireWorks category and option, including Emergency Medical Care > Patient Assessment and No Action > Staged / Standby), Emergency / Non Emergency, Risk Category, Shift, District (01-04, ARGYLE, OUT), Zone (EAST, NORTH, OUT, SOUTH, WEST) and Mutual Aid (Aid Given, Aid Received, None). Lists that are not in FireWorks (alarm level, fire cause, area of origin, detectors, EMS disposition, unit role) were removed. Older desk actions convert to the matching FireWorks option where one exists.

## 2.28.1 - Fire detail only for fire calls (2026-12-06)

- Drafting desk: the Fire detail section (cause, area of origin, loss estimate, acres, detectors) stays hidden unless a Fire incident type is picked. Anything typed there earlier is kept, but it is left out of the built narrative while no Fire type is set.

## 2.28.0 - Response strip in the Dispatch card; add / remove crew and apparatus (2026-12-06)

- Drafting desk: the Response bar above the form is gone. Its buttons now sit as a strip at the bottom of the 01 · Dispatch card (the approved mini design).
- En route, On scene and Clear call run left to right as steps. Only the next step is lit (red, then green for Clear call); stamped steps turn green with their time. Tap a stamped step to change its time.
- A running clock shows time since dispatch, then on call, then on scene. The response level (Emergent / Non-emergent) shows beside the call number.
- Cancelled / Cleared sits apart on the right so it is not hit by mistake. Once a call is cleared or cancelled the strip shrinks to a one-line summary of the times, total minutes and mileage.
- Crew tab: officers can now add and remove apparatus and crew. + Add apparatus takes a unit and status; + Add crew member takes name, number, role, apparatus and status. Duplicates are refused.
- Remove asks for your PIN. A removed unit is taken off any crew assigned to it. The removal reaches every device at their next sync, and the old PC app's copy can't bring it back. Past calls and mileage logs keep their records. You can't remove yourself.

## 2.27.1 - Local Command Staff safety follow-up (2026-12-06)

- Local chat, task results and notifications no longer echo free-text needs notes; a bare surname in notes is held by QA and withheld from chat or tasks.
- Quick orders match their division: Shift briefing goes to Logistics, Bryx checks are blocked to a chat, and TEST orders are left for Claude.
- The Reporting paused switch now ignores older pause/resume chat messages; the switch is per device - say pause/resume reporting to sync both.
- Keeps the 2.27.0 Import units & crew feature.

## 2.27.0 - Import units & crew in the Drafting desk (2026-12-06)

- Drafting desk, Resources card: new Import units & crew button next to + Add unit.
- It lists the units from the Crew tab with their status (in service first, out of service last) and the crew assigned to each. Tick who responded and tap Import.
- Imported units and crew are added to the report's Units & crew list; nothing already there is removed. Locked reports can't import.

## 2.26.3 - Local Command Staff safety pass (2026-12-06)

- Task results, approval lines and Ready notices now withhold patient details from free-text fields, just like chat already did.
- Reporting is paused by default (AGENTS.md). A new Reporting paused switch in the Command chat stops narrative and stage work; say "resume reporting" or untick it to resume.
- Fixed: "approvals" / "913" orders now go to the Duty Officer instead of the App Engineer. Duplicate assignment line removed.
- Local staff now catches "patient named ..." phrasing in chat, orders and QA.

## 2.26.2 - Ready to Complete notification (2026-12-06)

- Notification when a report reaches Ready to Complete (1 or 2 approvals from 913 or Chief 9): it shows in the bell and as a pop-up on every device.

## 2.26.1 - Local Command Staff fixes (2026-12-06)

- Local Command Staff: orders and chat refuse patient details (folded in from the other session's latest changes).
- Report Writer: on a test call it does a dry run only - no skeleton is saved.

## 2.26.0 - Local Command Staff (2026-12-06)

- The Command tab chat now answers on the device: a built-in rule engine (no internet, no API key) replies as the Duty Officer, Communications, Dispatch, Report Writer, QA / Safety, Logistics or App Engineer.
- It reads only this app's records: briefings, approvals, QA field checks, dispatch checks, mileage checks and reminders. It cannot read Gmail, Bryx or FireWorks, send email or Complete a report.
- Orders given in the Command tab are worked locally while Local staff is on; anything gated still waits for you. The Report Writer saves a skeleton with [?] gaps only - never a made-up fact.
- Chat replies sync through the shared file like any other chat message. No patient details in chat. Turn Local staff off in the chat to send orders back to Claude.


## 2.25.0 - Call type icons and Cancelled / Cleared (2026-12-06)

- Drafting desk: every call card in the Draft queue has a call-type icon (structure / brush / vehicle fire, medical, injury, motor vehicle crash, rescue, water, hazmat, smoke / CO, alarm, tree / obstruction, public assist, cancelled, law enforcement) and shows the incident type: the NERIS type when it is set, otherwise what the dispatch type says, with "NERIS type not set".
- Dispatch codes such as 10D01 show the response level: Emergent (C, D, E) or Non-emergent (A, B, Ω), next to the code.
- The icon and incident type also head the report in the desk.
- Approvals (913 / C9) are locked: they are ticked when Claude sends the approval back with the report. Only an Administrator can tick or untick one by hand, with their PIN, and that is noted in the call history. Typing in the report can no longer change them.
- Response card: new Cancelled / Cleared button. It clears the call like Clear call (mileage if a unit rolled, back in service), stamps the call cancelled, and sets the NERIS incident type to No Emergency > Cancelled if none was set.

## 2.24.2 - Tidier Draft queue (2026-12-06)

- Drafting desk: the call cards in the Draft queue no longer get squeezed together when the list is long. Each card shows the call number and date, the call type, the address (street and cross street) with the zone on its own line, and the stage.

## 2.24.1 - Deleted test calls stay deleted (2026-12-06)

- Fixed: deleted test calls kept coming back. The old PC app sends its own test calls in its snapshot every few minutes; those are no longer taken in (test calls stay on the device they were made on), and a test call you delete stays deleted on that device.
- New: Delete call in the Drafting desk (Officers, with your PIN) - needed once the Calls tab becomes a status page at 6:30 AM. Real calls are removed on every device at their next sync; test calls only on this device.

## 2.24.0 - Calls tab becomes a status page at 6:30 AM (2026-12-06)

- From 6:30 AM today (12/06) the Calls tab is a status page: each call shows its stage, what it needs and its coloured status bar. Tapping a call no longer opens it, and the select boxes and bulk changes are gone.
- From 6:30 AM every edit is made in the Drafting desk (Respond opens it too). Opening a call from a pop-up or the bell goes straight to the desk.
- The call sheet stays for new calls. For an existing call it opens read-only from the desk's Call sheet button, for the assessment sheet and OK to Complete.
- Under Review and Completed calls: Unlock with PIN in the desk to make a change (this session only).

## 2.23.0 - Respond opens the Drafting desk (2026-12-06)

- Respond now opens the call in the Drafting desk. A Response card at the top has En route, On scene and Clear call - tap to stamp the time, and the times fill the report's timeline.
- Clear call works as before: pick the unit, the beginning is the last row's ending, enter the ending reading (or Clear without mileage), and you're put back in service. Test calls clear with no mileage.
- Patient contact is no longer stamped (older calls keep any time they already had).
- The old full-screen response screen is retired; Respond on the call sheet, the Respond bar and Bryx pop-ups all go to the desk.

## 2.22.1 - Administrator profile (2026-12-06)

- The Exchange tab now shows on every device - PC, tablet and phone - but only while an Administrator is signed in. Everyone else never sees it.
- New role: Administrator (Settings > Sign-in & lock > Users). An Administrator has every Officer right plus the admin options. Only an Administrator can make someone else one, and a device always keeps at least one.
- Sign-ins are kept on each device, so set the Administrator role on every device that profile uses. On a device with no Administrator yet, an Officer or Chief can tap Make me the Administrator and confirm with their PIN or password.

## 2.22.0 - Exchange tab on the PC, safety and privacy (2026-12-06)

- Exchange tab (between Stats and Settings). It shows the shared-file sync: Sync now, a Dry run that lists what the next sync would bring in and send out (nothing is written), calls with no date stamp (Preview, then Stamp), conflicts to settle (Keep this device's / Take the file's), open requests to Claude (Mark done / Decline), agents, devices and a sync log. Tablets and phones don't show it.
- The sign-in and lock screens explain what's protected: notes are encrypted on this device, and notes and narratives of open reports are shared with Claude through your Google Drive until the report is Completed. (Drive keeps earlier versions of that file for about 30 days.)
- "Download backup" now asks you to set a password for the backup file and saves it encrypted. Restoring needs the same password; if the password is lost, the backup can't be opened. Older backups still restore.
- New and changed passwords need at least 6 characters. Existing passwords keep working, and you can change yours in Settings.
- Five wrong tries still means a 30-second wait, and reloading the app no longer skips it.
- Signing in on a device can no longer replace the key for existing locked notes without asking.
- Your Google sign-in is kept only while the app is open; the first sync after opening reconnects it.
- Bryx watch now checks each dispatch email against Gmail's sender check. For now it only reports a failure (a notice in the bell) and still adds the call, so no real dispatch is ever blocked.
- The Calls tab shows how many changes are waiting to sync, the last sync error, and a Retry button.
- When an update is ready, a banner appears on the Calls tab so you can install it now; otherwise it still installs on its own when the app is idle.
- Behind the scenes: stricter browser security rules (Content Security Policy).

## 2.21.0 - Report Drafting desk and the PC look (2026-12-06)

- New Report Drafting desk: tap Drafting in the header, next to Service. It works on your real calls - draft queue, the numbered report (call, times, NERIS incident and location type, actions, location, fire and EMS detail, units and crew, narrative), a readiness check, the report email, approvals and the FireWorks hand-off values.
- Everything you type on the desk saves to the call as you go and syncs like any other change; unsaved typing survives a reload. Under Review and Completed reports open read-only.
- Build narrative uses only what is in the report fields, marks every gap [?] and shows Generated - check it until you edit it.
- The desk flags patient names and dates of birth (ages, vitals and findings are fine). Approvals: 913 or C9 - either one is enough. Nothing is emailed, sent or Completed from the app; the email (To reports.avfd@gmail.com, subject = CAD, narrative, blank line, EOR:ABishop#968) and the FireWorks values are there to copy.
- Print report prints the official-style report sheet.
- New look from the Admin PC app: its colours, type and cards everywhere, and tabs across the top on a PC. Phones and tablets keep the bottom bar or side rail and the large touch sizes.
- New test calls are numbered 2026-TEST001, 2026-TEST002... (test calls only - real calls use the CAD from Bryx). Older TESTREPORT test calls still open.

## 2.20.6 - Flame icon on Android (2026-12-06)

- The new flame icon now reaches Android home screens: new icon files so Android sees the change, plus a themed (one-color) version for Android 13 and up.

## 2.20.5 - New icon (2026-12-06)

- New app icon: AVFD 93 on a flame.

## 2.20.4 - New PC helper for Bryx pop-ups (2026-12-06)

- Bryx pop-ups now come from the new Station 93 helper on the Admin PC (helper folder), so the old PC app is no longer needed. Its catches arrive in sync\bryx-notifications.json and show in the bell on every device.

## 2.20.3 - Bryx dispatch pop-ups from the PC (2026-12-06)

- The PC now watches the Bryx 911 pop-ups and writes what it caught into the shared file. Each catch shows in the bell and as an Android notification, with the address, units and call type.
- Tap a Bryx entry to see exactly what was caught. Start call fills the new call's address and type; nothing is recorded until you save it.
- Catches are kept apart in the shared file (newest 100) and can be turned off on the PC under Settings > Bryx notifications.

## 2.20.2 - Automatic updates (2026-12-03)

- Updates now install themselves when the device is quiet: locked, or idle for 2 minutes with nothing open. Your work is saved first.
- After an update, the app re-reads the whole shared file once, so features that are new on this device (like reminders) fill in right away.
- Older versions no longer drop parts of the shared file they do not know about.

## 2.20.1 - Are you sure? on Dismiss and Done (2026-12-03)

- Dismiss on a reminder and Done on a Department Tasks/Events item now ask "Are you sure?" before clearing it.

## 2.20.0 - Assignments and Department Tasks/Events (2026-12-03)

- The count tiles on the Calls tab sit inside a bordered ASSIGNMENTS box.
- New white Department Tasks/Events tile and filter for station-only items - regular service, station events, appointments and tasks. They never go into FireWorks or report emails.
- + New call now asks what you are adding: a Call, Regular service or a Station event (title, type, apparatus, date, start/end, location, notes).
- Department items can be edited or marked Done, and each one clears itself at the first sync after it ends. Reminders Claude adds land here too.

## 2.19.1 - Bell: Mark all as read (2026-12-03)

- The bell's "Clear all" is now "Mark all as read": the updates stay in the list and the badge clears.
- Opening the bell no longer marks everything read; new updates stay highlighted until you tap one or press Mark all as read.

## 2.19.0 - Reminders (2026-12-03)

- Reminders show at the top of the Calls tab with the day, time and place - Claude adds them when you ask in a chat, and you get a notification.
- Each reminder clears itself at the first sync after it ends, the same day; Dismiss clears one early.
- Reminders sync to every device; cleared ones are dropped after 7 days.

## 2.18.1 - Under Review locked on the Calls list (2026-12-02)

- Calls under review show locked on the main Calls list: 🔒 Under Review pill, purple bar and tint.
- They cannot be selected for bulk changes while under review, and tapping one opens it read-only (PIN to unlock).
- New Under Review count tile at the top of the Calls list.

## 2.18.0 - Chat with the Command Staff (2026-12-02)

- New chat on the Command tab: message the Command Staff - all of them or one division - and tie a message to a call if you want.
- Messages go out with the sync; the Command Staff answer at the next hourly sync (about :40 past each hour), and you get a notification.
- Unanswered messages show "waiting for the next sync"; unread answers count on the Command tab badge.
- Chat is for questions and talk - orders that change things still go through Give an order and your signature.
- Your unsent message and the To choice are kept if the app reloads. Chat older than 30 days is cleared.

## 2.17.0 - Under Review status (2026-12-02)

- New report status: Under Review (purple), between Needs info and Draft staged.
- OK to Complete (after you pick the narrative) moves the report to Under Review and PIN-locks it while Claude and the agents review it.
- When Claude hands it back with its next status (Draft staged, Approved Narratives or Needs info), the report unlocks by itself and you get a notice.
- You can still unlock it with your PIN if you need to change something during the review; response mode and bulk changes ask for the PIN too.
- Under Review counts as open and has its own filter chip on the Calls tab.

## 2.16.0 - Device IDs tied to the encryption (2026-12-01)

- Each device's ID is now a fingerprint of its own encryption key (starts with k). It is set the first time the device is unlocked with a password after this update; the old ID is kept on file as replaced.
- A new device ID means a new key: the locked notes, narratives and sheets are re-encrypted under it, and you confirm with your password. Other sign-ins on that device re-link the next time they sign in.
- Claude can rename a device or order a new device ID when you ask in a chat. Only that device acts on it, once, and only while it is unlocked.
- Replaced device IDs are hidden from the Devices list.

## 2.15.2 - Report Clear call picks your apparatus (2026-11-30)

- Clear call in the report picks the apparatus you are on: your unit on the call, then your assigned unit, then EG906. A903 is picked only when you are on it.
- Begin miles and Begin hours show that unit's current beginning (the last entry's ending) - on test calls too, locked.
- The grey example text in the End boxes is gone.
- Picking crew on the call switches the Clear call unit to match, unless you chose a unit yourself.
- Response-mode Clear uses the same pick.

## 2.15.1 - Mileage runs on its own (2026-11-30)

- Mileage logs are left out of save-as-you-go: the Clear box readings and the mileage Add a row form are never restored from a saved draft.
- Beginning mileage and hours always come from the newest entry's ending mileage and hours - after each new entry, the next Beginning is that entry's ending.
- Mileage tab: Begin miles and Begin hours are shown read-only and fill in by themselves.
- If the newest entry has no ending hours, Beginning hours carry from the newest entry that has them.
- Any mileage values kept by 2.15.0 are cleared.

## 2.15.0 - Everything saves as you go; phone screen locked in place (2026-11-30)

- Every field saves the moment you type or pick something - and every few seconds for values the app fills in itself (zone, crew, readings).
- An open call saves to the record within a couple of seconds, so a reload, surprise log out or dead battery loses nothing. Its change history groups those saves into one line.
- After a reload the app reopens the call you had open and puts back anything not yet saved, with a short note saying so.
- Kept as you go: the call sheet (including picks like crew and incident types), a new call you have not saved yet, response-mode quick notes and ending readings, the mileage Add a row form, the Command order box and assessment sheets.
- Notes, narratives and assessment details are kept only in the locked (encrypted) store on the device; leftovers for Completed calls are cleared.
- Closing a new call that has not been saved now asks before throwing it away.
- Phone: the screen no longer zooms or slides around - pinch-zoom is off and holding the header no longer selects or drags the page.

## 2.14.0 - Change log and tidier Settings (2026-11-30)

- What's new: after each update the app shows what changed, once, after you sign in.
- Updates is now always the first section in Settings, with What's new and Change log buttons.
- Change log lists every update back to 1.8.0; tap a version to open it.
- Every Settings section folds open or closed from its heading, and each device remembers how you left them.
- The same history is kept as CHANGELOG.md in the app files.

## 2.13.0 - Communications works with Dispatch (2026-11-30)

- New Communications division on the Command tab: the front door for every message. It sorts mail, links messages to calls and confirms CAD numbers.
- Communications and Dispatch work every dispatch together: one dispatch = one call, and a guessed number is never reused.
- CAD confirmation: calls with a guessed CAD number are checked against Bryx every hour until the real number comes in.
- New quick orders: Inbox rundown, Confirm CAD #s, Draft a reply.
- Send a reply is a signed step - nothing is sent without you.

## 2.12.2 - Bryx watch fix (2026-11-30)

- The Bryx watch waits for the shared file to load before it adds calls, so it can no longer overwrite existing calls on a fresh sign-in.
- A dispatch never takes another dispatch's call number: guessed numbers move to the next free one and duplicates are dropped.

## 2.12.1 - Login keyboard toggle (2026-11-29)

- Switch the login between ABC Password and 123 PIN (number pad). Each device remembers your choice.

## 2.12.0 - Assessment in notes, Completed reports locked (2026-11-27)

- Ages, vitals and assessment findings are allowed in notes for narratives (no patient names or dates of birth).
- A report Completed in FireWorks is locked right away and its notes, narrative and sheet are removed from the app.

## 2.11.1 - Test call numbers (2026-11-27)

- Test calls accept TESTREPORT-<letters/numbers>, so Claude-made test calls save without renaming.

## 2.11.0 - Agents can work test calls (2026-11-27)

- Test calls appear in the Command call picker.
- Test run (dry run) orders carry the made-up call details; nothing real is touched.
- TEST quick orders and TEST pills.

## 2.10.1 - Beginning mileage auto-fills (2026-11-27)

- Beginning mileage fills in from the last recorded ending reading (report Clear call, response-mode Clear and the Mileage tab).

## 2.10.0 - Command tab (2026-11-27)

- Command tab: chain of command of agents (Duty Officer, Dispatch, Report Writer, QA / Safety, Logistics, App Engineer).
- Issue orders, see each agent's chain of work, approve, return or reject signed steps.

## 2.9.2 - Notifications bell (2026-11-26)

- Notifications bell on the main screen.

## 2.9.1 - Approved Narratives (2026-11-26)

- The Awaiting C9 stage shows as Approved Narratives.

## 2.9.0 - Tone builder (2026-11-26)

- Build your own alert tones in Settings > Alert tone & read-out.

## 2.8.0 - Alert tone and read-out (2026-11-26)

- Audible alert tone with the call read out, and response steps read out.

## 2.7.5 - Dashboard clock (2026-11-26)

- 24-hour clock under the AVFD title on the dashboard.

## 2.7.4 - Name tags (2026-11-26)

- INSIDE name tags sit above the station roof.

## 2.7.3 - Night scene files (2026-11-26)

- Version bump so every device picks up the night scene files.

## 2.7.2 - Firehouse at night (2026-11-26)

- Firehouse scene at night - bay doors close and the crew go inside.
- Blinking status light on a responding bay.

## 2.7.1 - Sync fix (2026-11-26)

- A reply from Claude that can't be read no longer stops sync.

## 2.7.0 - Firehouse scene (2026-11-26)

- AVFD dashboard firehouse scene and crew builder.

## 2.6.1 - Flame strip (2026-11-26)

- Dashboard flames scale with the share of active reports.

## 2.6.0 - Arcade dashboard (2026-11-26)

- AVFD arcade dashboard: 8-bit carousel, hero card, badges and flame strip.

## 2.5.1 - Service pop-ups (2026-11-26)

- Pop-ups when a vehicle or crew member goes in or out of service on another device.

## 2.5.0 - Locked reports and deleting calls (2026-11-26)

- Completed reports (real and test) open locked - PIN to unlock.
- Delete selected calls with a confirm and PIN; deletions sync to every device.

## 2.4.2 - Maps key lock (2026-11-26)

- Google Maps key: Save and lock, PIN to unlock and change.

## 2.4.1 - New vehicle logs (2026-11-26)

- Add new vehicle mileage logs (+ Vehicle log) with per-log tenths, hours and starting reading.

## 2.4.0 - Monthly mileage logs (2026-11-26)

- Mileage logs are monthly: scrollable list, no 16-row limit; a month closes on the first row of the next month.

## 2.3.1 - Shared Maps key (2026-11-26)

- Google Maps key shared across devices through a separate Drive settings file.

## 2.3.0 - Street and satellite map (2026-11-26)

- Google street and satellite layer on the zone map.

## 2.2.0 - Crew import (2026-11-26)

- Apparatus and assigned crew can be added to a call with a confirm (response mode and call sheet).

## 2.1.0 - Big feature update (2026-11-26)

- Locked notes, lost-device switch, report change history, roles and progress steps.
- Report checker, repeat addresses and address notes.
- Progress dashboard, live backdrop, TV mode, response timeline, clean streak, apparatus checks and calendar link.

## 2.0.0 - One shared data file (2026-11-26)

- Every device merges one shared Drive data file.
- 30-day cleanup, backup and restore.

## 1.9.1 - Notification icons (2026-11-26)

- Station 93 notification icons (Maltese cross badge for the status bar).

## 1.9.0 - Bryx dispatch watch (2026-11-26)

- The Bryx dispatch watch (Gmail, read-only) creates new calls in the app.

## 1.8.3 - Test call mileage (2026-11-26)

- Test calls: Clear call mileage is emptied and locked.

## 1.8.2 - Test calls in response mode (2026-11-26)

- Response mode for test calls, plus Save & Respond.

## 1.8.1 - Test calls (2026-11-26)

- Tests filter and test calls (TESTREPORT, tablet-only, never synced).

## 1.8.0 - Response mode (2026-11-25)

- Response mode: big call screen, one-tap times, quick notes, clear with mileage.
