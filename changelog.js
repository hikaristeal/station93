// Station 93 change log - newest first. Every release adds an entry at the top; older entries stay as the record.
// The app shows the top entry once after an update (What's new) and the full list in Settings > App > Version history.
window.ST93_CHANGES = [
  {v: '2.40.4', date: '2026-12-13', title: 'No more interruptions while typing', items: [
    'Background syncs no longer redraw the page while you are typing - the Mileage Add a row form (and any other form) keeps what you entered. The page catches up once you save or leave the form.']},
  {v: '2.40.3', date: '2026-12-13', title: 'New call bar clears', items: [
    'The red New call bar now has a Clear button (it was Not mine) and goes away by itself once the call is cleared or its response is cleared - on every device.']},
  {v: '2.40.2', date: '2026-12-13', title: 'Stray green dot', items: [
    'The Drafting desk no longer shows a lone green dot when no call is open.']},
  {v: '2.40.1', date: '2026-12-13', title: 'Completed tile, no Under control time', items: [
    'The Assignments tile Ready to Complete is now Completed: it counts finished calls and opens the Completed list.',
    'The Drafting desk no longer has an Under control time - the timeline is Dispatched, En route, On scene, Cleared (also on the printed report).']},
  {v: '2.40.0', date: '2026-12-13', title: 'No more Google pop-ups', items: [
    'Settings, Stay connected to Google: link each device once and the Google sign-in window stops appearing - sign-ins renew in the background through the Station 93 push service. The window only comes back if the link is removed or a new permission is needed.']},
  {v: '2.39.1', date: '2026-12-13', title: 'Old Bryx alerts stop coming back', items: [
    'Bryx pop-ups are announced once per device: they no longer come back in Updates after a reload or update, and the repeats already in the list are cleared.']},
  {v: '2.39.0', date: '2026-12-13', title: 'Stay signed in', items: [
    'Closing the app by accident no longer signs you out: this device stays signed in until you press Sign out (Settings, Sign-in & lock, on by default). Lock now and auto-lock still work as you set them.']},
  {v: '2.38.0', date: '2026-12-13', title: 'Mandatory sync', items: [
    "Every device must run the same version: an older device is held on an Update required screen and can't save until it updates. Syncs every 30 seconds and within 2 seconds of every save; a red NOT SYNCED tag shows if a device falls 2 minutes behind. Deleted calls can no longer come back from an old Claude reply or the Completed cleanup."]},
  {v: '2.37.1', date: '2026-12-13', title: 'Instant push connected', items: [
    'Instant dispatch push is now connected to the Station 93 push service. Turn it on in Settings, Instant dispatch push.']},
  {v: '2.37.0', date: '2026-12-13', title: 'Instant dispatch push', items: [
    'New Settings > Instant dispatch push: turn it on once on each device and a Bryx dispatch arrives as a push notification within seconds (call type and street), even with the app closed. It comes from the Bryx email (Gmail tells the Station 93 push service at once) or the Bryx pop-up on the Admin PC. No pushes while maintenance mode is on. The app also reads the pop-ups the PC helper now uploads straight to Drive (bryx-live.json).']},
  {v: '2.36.4', date: '2026-12-13', title: 'Google sign-in waits until you are signed in', items: [
    'The Google sign-in window no longer opens while you type your username, password or PIN. It renews on your first touch after the app opens.']},
  {v: '2.36.3', date: '2026-12-13', title: 'Updates install again', items: [
    "2.36.2 shipped with an empty update file, so Install update did nothing. It is restored, and installing now always fetches the new version's own files."]},
  {v: '2.36.2', date: '2026-12-13', title: 'Maintenance tag in the header', items: [
    "The maintenance notice is now a small orange MAINTENANCE tag in the header bar (hover or long-press for details). The full-width strip from 2.36.0 covered the header buttons."]},
  {v: '2.36.1', date: '2026-12-13', title: 'Fix: app opened to a blank screen', items: [
    "2.36.0 opened to a blank sign-in screen because the page's security policy still listed the old script fingerprint, so the browser blocked the app. The fingerprint is updated and the app opens normally."]},
  {v: '2.36.0', date: '2026-12-13', title: 'Maintenance mode', items: [
    "New Settings > Maintenance mode (admins only, PIN). Turning it on pauses the app on every device: the Bryx dispatch watch, Bryx pop-up calls and automatic Respond stop, and devices only read the shared file - nothing they change is saved to it until maintenance ends. An orange bar shows on every screen while it is on.",
    "While maintenance is on, an admin can use Reset report records: a backup file downloads first, then every call is removed from the app on all devices. Mileage logs, crew, apparatus, the service log, requests, tasks, chat and reminders are kept. FireWorks and Gmail are not touched.",
    "The switch is stored in the shared file, so every device follows it at its next sync; turning it off starts sync and the Bryx watch again everywhere."]},
  {v: '2.35.1', date: '2026-12-13', title: 'Full FireWorks hand-off with narrative', items: [
    "Drafting desk, Hand-off card: 'What FireWorks receives' now lists everything you fill in FireWorks, in the order of its pages - General (Internal Incident #, station, shift, risk, mutual aid, emergency), Incident Types and flags, Action & Tactics, Address & Location, the full Incident Narrative, Authorization (Member Making Report / Officer In Charge), and the Response tab (times, each apparatus with its crew and fire numbers, WCFR mutual aid for MD units).",
    "Your standing FireWorks defaults are filled in where you haven't set a value (Risk Low, Emergency, flags No, in use / people present Yes, Aid Received when an MD unit is on the call, Chief Day as OIC when he is on A904). Missing items show in red; Copy values copies the whole list, narrative included."]},
  {v: '2.35.0', date: '2026-12-12', title: 'Clear response button', items: [
    "New Clear response button on the On call bar and on the Response card in the Drafting desk. It ends the response on this device: the red pulse stops and the bar goes away.",
    "The call itself is not changed - its times, stage and notes stay as they are. Use Clear call to clear the call.",
    "A call that is already cleared or cancelled no longer counts as a live response, so the red pulse stops on its own at the next check.",
    "Station TV mode: the red call card no longer stays up for a cleared call. A Clear response button on that card ends the response.",
    "Station TV mode: the red call card is spaced out - the call number and type on one line, the address on its own line, then the zone, units and dispatch time apart from each other, with more room inside the card."]},
  {v: '2.34.9', date: '2026-12-11', title: 'Call numbers always match the CAD', items: [
    "A call's number is now kept equal to the number in its CAD. If an old app save brings call 7 for CAD 2026-00001007, the next sync changes it back to 1007 and sends the fix to every device.",
    "The change is written in the call history. Test calls are left alone."]},
  {v: '2.34.8', date: '2026-12-11', title: 'Sign-in screen: animated background, red card', items: [
    "The eagle photo is gone from the sign-in screen. The red lights and moving grid from the opening splash are the background.",
    "The red Argyle Fire District banner, Station 93 and the motto show on the left. On a phone they show at the top.",
    "The sign-in card is dark red with red buttons, to match the splash."]},
  {v: '2.34.7', date: '2026-12-11', title: 'Opening splash: bigger label', items: [
    "The app opens with a larger red Argyle Fire District banner, STATION 93 and the tagline.",
    "The gold cross, the blue disc and the large white 93 are gone. Red beacon light bokeh flashes at the edges, and a slowly moving grid, faint tiles and thin lines sit behind the words.",
    "The old still grid and the top-to-bottom scan band are gone. With reduced motion the beacon lights stay soft and still. The splash still lasts 1.4 seconds."]},
  {v: '2.34.4', date: '2026-12-11', title: 'OPS 1 Blue theme', items: [
    "Settings > Themes has a fifth choice: OPS 1 Blue. It uses the same colours as the PC app: a cool blue command display, a fine grid and a full-screen scan band.",
    "The scan band is drawn on the page, so it covers the whole screen. It does not block taps, and it hides when you print.",
    "The Street and Satellite maps use the dark style in this theme, and the corners are square like the PC app."]},
  {v: '2.34.3', date: '2026-12-10', title: 'Call numbers: 4-digit CADs', items: [
    "A new call from a Bryx dispatch email now takes the whole CAD number: CAD 2026-00001007 makes call 1007. Before, the app used the last 3 digits and made call 7.",
    "3-digit CADs work as before: CAD 2026-00000952 makes call 952."]},
  {v: '2.34.2', date: '2026-12-10', title: 'Themes: one setting', items: [
    "The theme is now one setting per device instead of two. The four choices, the moon button and the colours all work the same as before.",
    "Hologram now sets the same colour variables the app already uses, so the theme needs far fewer special rules."]},
  {v: '2.34.1', date: '2026-12-10', title: 'Hologram: no white boxes', items: [
    "Hologram now covers the places that were still white: the sign-in card, the ABC / 123 box, the PIN number pad and its dots, the Department Tasks tile, the tasks and events rows with their Edit and Done buttons, and the Street and Satellite maps.",
    "Text on the coloured fill buttons (On scene, In service, In use and the rest) is now dark in Hologram, because white on cyan is hard to read."]},
  {v: '2.34.0', date: '2026-12-10', title: 'Themes', items: [
    "Settings has a new Themes card with the same four choices as the PC app: Follow the tablet, Light, Dark and Hologram. Hologram is the deep blue command-table look with the map grid and thin cyan light.",
    "The theme is a setting on this device only, so the tablet and the PC can look different. The moon button in the top bar still switches light and dark, and it leaves Hologram."]},
  {v: '2.33.7', date: '2026-12-10', title: 'Crew list: one compact row', items: [
    "List view is now one short row per person or apparatus: name, status, role, chips, add box and the In service / Out of service buttons in a single line that wraps only when it must.",
    "Sizes: 14px names, 11px notes and chips, 26px buttons and boxes, 4px gaps."]},
  {v: '2.33.6', date: '2026-12-10', title: 'Crew tab: smaller list, split sections', items: [
    "List view is smaller: tighter cards, 15px names, 12px notes, 26px crew chips and 30px controls.",
    "Apparatus and Crew now sit in their own blocks, split by a line and extra spacing, in both Tiles and List view."]},
  {v: '2.33.5', date: '2026-12-10', title: 'Crew tab: tiles or list', items: [
    "The Crew tab has a View switch at the top: Tiles (the wide cards, as before) or List (one card per line, tighter spacing). It covers both the Apparatus and the Crew lists.",
    "Each device keeps its own choice. The default is Tiles."]},
  {v: '2.33.4', date: '2026-12-10', title: 'Freebuff handoff button', items: [
    "The Freebuff card now has Write the Freebuff handoff. It saves to-freebuff.json to your Drive sync folder - the same package the Claude channel sends (exported_at, the changes waiting, and a snapshot of calls, crew, apparatus, mileage, reminders, tasks and agent status), plus the request text a Freebuff chat needs.",
    "Copy the request puts that request text on the clipboard, and the card now shows when the handoff was last written. Nothing is sent to Freebuff by the app, and nothing is sent or Completed on your reports."]},
  {v: '2.33.3', date: '2026-12-10', title: 'Freebuff backup card', items: [
    "Settings has a new card, Freebuff backup (spare channel), with a Load Freebuff's reply button. When Claude cannot run, Freebuff does the sync in a chat and writes sync\\from-freebuff.json; the button reads it from your Drive sync folder and applies it exactly like a Claude reply - stages, needs, narratives, approvals, mileage rows and notices.",
    "The card shows when the last Freebuff reply was loaded, when that reply was made, and the last problem if a load failed. Loading the same reply twice is skipped, and Freebuff never sends email or Completes a report."]},
  {v: '2.33.2', date: '2026-12-07', title: 'Send for approval stages the email draft', items: [
    "Fix: Send for approval never got the report email to Gmail - it only locked the report, and the app never sends email. It now also asks Claude to stage the report email (CAD subject, narrative, AVFD units, EOR) as a Gmail draft at the next sync. Nothing is sent from the app; you send the draft.",
    "The report shows 'email draft requested; waiting on 913 or C9' until the approval comes back."]},
  {v: '2.33.1', date: '2026-12-07', title: 'Drafting desk scrolling fixes', items: [
    "Drafting desk: the section tabs (Call, Times, Classification...) now stick to the very top while you scroll the report - before, a strip of the form showed above them.",
    "The Draft queue is its own scrolling box: the list scrolls inside it and + New call stays at its bottom. On tablets the Required items / Report email / Approvals cards now sit under the report form instead of under the queue, so the queue no longer runs over them."]},
  {v: '2.33.0', date: '2026-12-06', title: 'AVFD units line in the report email', items: [
    "Report email: between the narrative and EOR:ABishop#968 there is now an 'AVFD units' line listing each apparatus with its crew's fire numbers, written the narrative way - e.g. 'AVFD units: E906(#968), A903(#901)', two on one unit 'E906 (#968)(#959)', POV(#959) for a member in his own vehicle.",
    "Body is now: narrative, blank line, AVFD units line, blank line, EOR:ABishop#968. A report with no units yet shows 'AVFD units: [?]'."]},
  {v: '2.32.0', date: '2026-12-06', title: 'Import CAD / Bryx data', items: [
    "Drafting desk, Dispatch card: new IMPORT CAD / BRYX DATA button. It finds the call's Bryx dispatch email (by CAD #, Bryx incident, or street and time) and the Bryx pop-up the PC caught, and lists what each report field would get.",
    "It can fill: CAD # (when the call's number was a guess), call date and dispatch time, dispatch call type (with the dispatcher's CAD note, e.g. 'Lift assist (fire)'), street, cross streets, map position, district / zone, other agencies' units (e.g. MD4), and the CAD notes into your notes. Empty fields are ticked for you; untick anything you don't want. Nothing else changes.",
    "FireWorks: tick 'Ask Claude to pull this call's FireWorks data' - the app has no link to FireWorks, so Claude does it in a Neris chat and sends the data back.",
    "Reading Bryx emails needs the Bryx dispatch watch turned on in Settings (it gives the app read-only Gmail access); the pop-up works without it."]},
  {v: '2.31.0', date: '2026-12-06', title: 'Narratives in your style; actions by type', items: [
    "Build narrative now writes in your own report style (from ~50 of your sent narratives): 'AVFD was dispatched to said address for emergent / non-emergent <call type>.', then '<units with crew #s> responded and arrived on scene, <what was found>.', the PT line and vitals when filled, the outcome, and your closing line 'All AVFD units returned to service with nothing further.'",
    "Units are written your way - E906(#968), A903, two on one unit E906 (#968)(#959) - roadway calls say 'said area', mutual aid adds 'as mutual aid', and a cancelled call reads 'responded and was cancelled en route by [?]'. Anything not filled in is still marked [?]; nothing is made up.",
    "The 'On arrival' and 'Outcome' boxes now hint at your wording (e.g. 'making contact with the patient inside the home', 'Medics arrived and took over patient care.').",
    "Actions taken are now dropdowns grouped by the incident type: the groups that fit the call's NERIS type (e.g. Emergency Medical Care for a medical call, Suppression / Ventilation / Search for a fire) come first, closed; every other group is under Other actions. A group shows how many actions are ticked in it."]},
  {v: '2.30.2', date: '2026-12-06', title: 'No 80-word minimum; times not required', items: [
    "Drafting desk: the narrative no longer needs 80 words. Any written narrative counts as done, so Send for approval and Mark Ready to Complete are not held back by length." ,
    "Times are no longer required either: dispatched / on-scene times and their order move from Required to the quality list - still shown as a reminder, but they don't block sending. The [?] gap and patient-detail checks still apply."]},
  {v: '2.30.1', date: '2026-12-06', title: 'Awaiting approval: Administrator unlock only', items: [
    "A report sent for approval stays PIN-locked until its approval status changes (913 or C9 sent back by Claude, or ticked in Approvals by an Administrator).",
    "Only an Administrator can unlock it by hand: the desk shows 'Administrator unlock' to Administrators and no unlock button to anyone else. The call sheet and bulk changes on the Calls tab follow the same rule. Reports Claude is reviewing unlock with the PIN as before."]},
  {v: '2.30.0', date: '2026-12-06', title: 'Send for approval', items: [
    "Drafting desk, Approvals card: new blue Send for approval button. It asks 'Are you sure?', then puts the report into review mode - Under Review, read-only - and the button turns purple and reads Under Review.",
    "It is ready once the narrative is written and every required item is done (officers only). Nothing is emailed from the app - send the report email yourself with Copy email, or in a Neris chat.",
    "When 913 or C9 approves (sent back by Claude, or ticked by an Administrator with the PIN - no unlock needed while it waits), the report unlocks by itself and moves to Approved Narratives; then Mark Ready to Complete as before.",
    "While it waits, the desk shows 'Awaiting approval - read-only'; hover the Under Review button to see when it was sent. Reports Claude is reviewing keep working the way they did."]},
  {v: '2.29.3', date: '2026-12-06', title: 'Respond banner; Dispatch card first again', items: [
    "Drafting desk: the Dispatch card is no longer pinned - it is the first card again and scrolls with the rest of the form (2.29.2's pin undone; the simpler timeline stays).",
    "Response mode now puts a Respond banner across the top of whatever screen you are on (red for Emergent calls) with Respond and Not mine. Respond opens the Drafting desk right at the Dispatch card, with En route, On scene, Clear call and Cancelled / Cleared ready.",
    "A locked device shows the banner right after you unlock. The Respond bar on the Calls tab jumps to the Dispatch card the same way.",
    "The crew list no longer pops up over the response buttons when you respond - add units and crew with Import units & crew in the Resources card."]},
  {v: '2.29.2', date: '2026-12-06', title: 'Dispatch pinned on top; simpler timeline', items: [
    "Drafting desk: the 01 \u00b7 Dispatch card, with the response strip, is pinned at the very top of the desk and stays there while you scroll; the section tabs stick right under it. On a phone or a short screen it scrolls normally so it doesn't cover the form.",
    "Times: the timeline bar and its totals no longer show Turnout or Overhaul - just Response (dispatch to on scene), On scene (on scene to cleared) and Total."]},
  {v: '2.29.1', date: '2026-12-06', title: 'Claude-sent calls start response mode', items: [
    "Calls Claude sends start response mode too: a new Bryx call (or a Claude test call marked as a drill) that arrives in a Claude reply puts the device that reads it into response mode, not only the other devices.",
    "The 5-second dispatch check now also watches Claude's reply folder, so a call Claude pushes arrives within seconds instead of at the next 2-minute sync.",
    "Test calls still never trigger response mode unless Claude marks them as a drill."]},
  {v: '2.29.0', date: '2026-12-06', title: 'Bryx calls start response mode on every device', items: [
    "Bryx calls now put every signed-in device into response mode. When the Admin PC's helper catches a Bryx pop-up, the call is made from it at once: call type with its dispatch code (e.g. Seizure (32B03)), street, units and box.",
    "Forced sync: every open device checks Drive every 5 seconds (15 in the background), and the Admin PC's helper now scans for Bryx pop-ups every 2 seconds (was 5) for a new Bryx pop-up or a changed shared file and syncs at once, so the call reaches all devices within seconds instead of up to 2-5 minutes.",
    "On each device the dispatch tones sound, the call is read out and the Response opens in the Drafting desk. A locked device opens it right after you unlock; a device already on another call offers the new one instead of switching. Mandatory - there is no off switch. Calls older than 15 minutes don't trigger it.",
    "A pop-up has no CAD #, so the number is a guess until you confirm it. When the Bryx email for the same dispatch arrives (same street, within 20 minutes) it adds the map position and units and tells you the real CAD # instead of making a second call. A call made from a Bryx email also starts response mode on every device."]},
  {v: '2.28.3', date: '2026-12-06', title: 'No A903 transport', items: [
    "Drafting desk, EMS detail: no \"Transported by A903\" anywhere - A903 does not transport. The Transporting unit hint now reads MD4.",
    "Any dropdown whose saved value is no longer a choice (for example an old \"Transported by A903\", or an answer changed by the FireWorks match in 2.28.2) still shows it, marked \"no longer a choice\", until you pick another option. Nothing is wiped silently."]},
  {v: '2.28.2', date: '2026-12-06', title: 'Drafting desk matches FireWorks', items: [
    'Drafting desk answers now match the FireWorks Incident Info page exactly: Action & Tactics (every FireWorks category and option, including Emergency Medical Care > Patient Assessment and No Action > Staged / Standby), Emergency / Non Emergency, Risk Category, Shift, District (01-04, ARGYLE, OUT), Zone (EAST, NORTH, OUT, SOUTH, WEST) and Mutual Aid (Aid Given, Aid Received, None). Lists that are not in FireWorks (alarm level, fire cause, area of origin, detectors, EMS disposition, unit role) were removed. Older desk actions convert to the matching FireWorks option where one exists.']},
  {v: '2.28.1', date: '2026-12-06', title: 'Fire detail only for fire calls', items: [
    "Drafting desk: the Fire detail section (cause, area of origin, loss estimate, acres, detectors) stays hidden unless a Fire incident type is picked. Anything typed there earlier is kept, but it is left out of the built narrative while no Fire type is set."]},
  {v: '2.28.0', date: '2026-12-06', title: 'Response strip in the Dispatch card · add / remove crew and apparatus', items: [
    "Drafting desk: the Response bar above the form is gone. Its buttons now sit as a strip at the bottom of the 01 \u00b7 Dispatch card (the approved mini design).",
    "En route, On scene and Clear call run left to right as steps. Only the next step is lit (red, then green for Clear call); stamped steps turn green with their time. Tap a stamped step to change its time.",
    "A running clock shows time since dispatch, then on call, then on scene. The response level (Emergent / Non-emergent) shows beside the call number.",
    "Cancelled / Cleared sits apart on the right so it is not hit by mistake. Once a call is cleared or cancelled the strip shrinks to a one-line summary of the times, total minutes and mileage.",
    "Crew tab: officers can now add and remove apparatus and crew. + Add apparatus takes a unit and status; + Add crew member takes name, number, role, apparatus and status. Duplicates are refused.",
    "Remove asks for your PIN. A removed unit is taken off any crew assigned to it. The removal reaches every device at their next sync, and the old PC app's copy can't bring it back. Past calls and mileage logs keep their records. You can't remove yourself."]},
  {v: '2.27.1', date: '2026-12-06', title: 'Local Command Staff safety follow-up', items: [
    'Local chat, task results and notifications no longer echo free-text needs notes; a bare surname in notes is held by QA and withheld from chat or tasks.',
    'Quick orders match their division: Shift briefing goes to Logistics, Bryx checks are blocked to a chat, and TEST orders are left for Claude.',
    'The Reporting paused switch now ignores older pause/resume chat messages; the switch is per device - say pause/resume reporting to sync both.',
    'Keeps the 2.27.0 Import units & crew feature.']},
  {v: '2.27.0', date: '2026-12-06', title: 'Import units & crew in the Drafting desk', items: [
    'Drafting desk, Resources card: new Import units & crew button next to + Add unit.',
    'It lists the units from the Crew tab with their status (in service first, out of service last) and the crew assigned to each. Tick who responded and tap Import.',
    "Imported units and crew are added to the report's Units & crew list; nothing already there is removed. Locked reports can't import."]},
  {v: '2.26.3', date: '2026-12-06', title: 'Local Command Staff safety pass', items: [
    'Task results, approval lines and Ready notices now withhold patient details from free-text fields, just like chat already did.',
    'Reporting is paused by default (AGENTS.md). A new Reporting paused switch in the Command chat stops narrative and stage work; say "resume reporting" or untick it to resume.',
    'Fixed: "approvals" / "913" orders now go to the Duty Officer instead of the App Engineer. Duplicate assignment line removed.',
    'Local staff now catches "patient named ..." phrasing in chat, orders and QA.']},
  {v: '2.26.2', date: '2026-12-06', title: 'Ready to Complete notification', items: [
    'Notification when a report reaches Ready to Complete (1 or 2 approvals from 913 or Chief 9): it shows in the bell and as a pop-up on every device.']},
  {v: '2.26.1', date: '2026-12-06', title: 'Local Command Staff fixes', items: [
    "Local Command Staff: orders and chat refuse patient details (folded in from the other session's latest changes).",
    "Report Writer: on a test call it does a dry run only - no skeleton is saved."]},
  {v: '2.26.0', date: '2026-12-06', title: 'Local Command Staff (built in another session, merged)', items: [
    'The Command tab chat now answers on the device: a built-in rule engine (no internet, no API key) replies as the Duty Officer, Communications, Dispatch, Report Writer, QA / Safety, Logistics or App Engineer.',
    'It reads only this app\'s records: briefings, approvals, QA field checks, dispatch checks, mileage checks and reminders. It cannot read Gmail, Bryx or FireWorks, send email or Complete a report.',
    'Orders given in the Command tab are worked locally while Local staff is on; anything gated still waits for you. The Report Writer saves a skeleton with [?] gaps only - never a made-up fact.',
    'Chat replies sync through the shared file like any other chat message. No patient details in chat. Turn Local staff off in the chat to send orders back to Claude.']},
  {v: '2.25.0', date: '2026-12-06', title: 'Call type icons and Cancelled / Cleared', items: [
    "Drafting desk: every call card in the Draft queue has a call-type icon (structure / brush / vehicle fire, medical, injury, motor vehicle crash, rescue, water, hazmat, smoke / CO, alarm, tree / obstruction, public assist, cancelled, law enforcement) and shows the incident type: the NERIS type when it is set, otherwise what the dispatch type says, with \"NERIS type not set\".",
    "Dispatch codes such as 10D01 show the response level: Emergent (C, D, E) or Non-emergent (A, B, \u03a9), next to the code.",
    "The icon and incident type also head the report in the desk.",
    "Approvals (913 / C9) are locked: they are ticked when Claude sends the approval back with the report. Only an Administrator can tick or untick one by hand, with their PIN, and that is noted in the call history. Typing in the report can no longer change them.",
    "Response card: new Cancelled / Cleared button. It clears the call like Clear call (mileage if a unit rolled, back in service), stamps the call cancelled, and sets the NERIS incident type to No Emergency > Cancelled if none was set."]},
  {v: '2.24.2', date: '2026-12-06', title: 'Tidier Draft queue', items: [
    "Drafting desk: the call cards in the Draft queue no longer get squeezed together when the list is long. Each card shows the call number and date, the call type, the address (street and cross street) with the zone on its own line, and the stage."]},
  {v: '2.24.1', date: '2026-12-06', title: 'Deleted test calls stay deleted', items: [
    "Fixed: deleted test calls kept coming back. The old PC app sends its own test calls in its snapshot every few minutes; those are no longer taken in (test calls stay on the device they were made on), and a test call you delete stays deleted on that device.",
    "New: Delete call in the Drafting desk (Officers, with your PIN) - needed once the Calls tab becomes a status page at 6:30 AM. Real calls are removed on every device at their next sync; test calls only on this device."]},
  {v: '2.24.0', date: '2026-12-06', title: 'Calls tab becomes a status page at 6:30 AM', items: [
    "From 6:30 AM today (12/06) the Calls tab is a status page: each call shows its stage, what it needs and its coloured status bar. Tapping a call no longer opens it, and the select boxes and bulk changes are gone.",
    "From 6:30 AM every edit is made in the Drafting desk (Respond opens it too). Opening a call from a pop-up or the bell goes straight to the desk.",
    "The call sheet stays for new calls. For an existing call it opens read-only from the desk's Call sheet button, for the assessment sheet and OK to Complete.",
    "Under Review and Completed calls: Unlock with PIN in the desk to make a change (this session only)."]},
  {v: '2.23.0', date: '2026-12-06', title: 'Respond opens the Drafting desk', items: [
    "Respond now opens the call in the Drafting desk. A Response card at the top has En route, On scene and Clear call - tap to stamp the time, and the times fill the report's timeline.",
    "Clear call works as before: pick the unit, the beginning is the last row's ending, enter the ending reading (or Clear without mileage), and you're put back in service. Test calls clear with no mileage.",
    "Patient contact is no longer stamped (older calls keep any time they already had).",
    "The old full-screen response screen is retired; Respond on the call sheet, the Respond bar and Bryx pop-ups all go to the desk."]},
  {v: '2.22.1', date: '2026-12-06', title: 'Administrator profile', items: [
    "The Exchange tab now shows on every device - PC, tablet and phone - but only while an Administrator is signed in. Everyone else never sees it.",
    "New role: Administrator (Settings > Sign-in & lock > Users). An Administrator has every Officer right plus the admin options. Only an Administrator can make someone else one, and a device always keeps at least one.",
    "Sign-ins are kept on each device, so set the Administrator role on every device that profile uses. On a device with no Administrator yet, an Officer or Chief can tap Make me the Administrator and confirm with their PIN or password."]},
  {v: '2.22.0', date: '2026-12-06', title: 'Exchange tab on the PC, safety and privacy', items: [
    "Exchange tab on the Admin PC (tabs across the top, between Stats and Settings). It shows the shared-file sync: Sync now, a Dry run that lists what the next sync would bring in and send out (nothing is written), calls with no date stamp (Preview, then Stamp), conflicts to settle (Keep this device's / Take the file's), open requests to Claude (Mark done / Decline), agents, devices and a sync log. Tablets and phones don't show it.",
    "The sign-in and lock screens explain what's protected: notes are encrypted on this device, and notes and narratives of open reports are shared with Claude through your Google Drive until the report is Completed. (Drive keeps earlier versions of that file for about 30 days.)",
    "\"Download backup\" now asks you to set a password for the backup file and saves it encrypted. Restoring needs the same password; if the password is lost, the backup can't be opened. Older backups still restore.",
    "New and changed passwords need at least 6 characters. Existing passwords keep working, and you can change yours in Settings.",
    "Five wrong tries still means a 30-second wait, and reloading the app no longer skips it.",
    "Signing in on a device can no longer replace the key for existing locked notes without asking.",
    "Your Google sign-in is kept only while the app is open; the first sync after opening reconnects it.",
    "Bryx watch now checks each dispatch email against Gmail's sender check. For now it only reports a failure (a notice in the bell) and still adds the call, so no real dispatch is ever blocked.",
    "The Calls tab shows how many changes are waiting to sync, the last sync error, and a Retry button.",
    "When an update is ready, a banner appears on the Calls tab so you can install it now; otherwise it still installs on its own when the app is idle.",
    "Behind the scenes: stricter browser security rules (Content Security Policy)."]},
  {v: '2.21.0', date: '2026-12-06', title: 'Report Drafting desk and the PC look', items: [
    'New Report Drafting desk: tap Drafting in the header, next to Service. It works on your real calls - draft queue, the numbered report (call, times, NERIS incident and location type, actions, location, fire and EMS detail, units and crew, narrative), a readiness check, the report email, approvals and the FireWorks hand-off values.',
    'Everything you type on the desk saves to the call as you go and syncs like any other change; unsaved typing survives a reload. Under Review and Completed reports open read-only.',
    'Build narrative uses only what is in the report fields, marks every gap [?] and shows Generated - check it until you edit it.',
    'The desk flags patient names and dates of birth (ages, vitals and findings are fine). Approvals: 913 or C9 - either one is enough. Nothing is emailed, sent or Completed from the app; the email (To reports.avfd@gmail.com, subject = CAD, narrative, blank line, EOR:ABishop#968) and the FireWorks values are there to copy.',
    'Print report prints the official-style report sheet.',
    'New look from the Admin PC app: its colours, type and cards everywhere, and tabs across the top on a PC. Phones and tablets keep the bottom bar or side rail and the large touch sizes.',
    'New test calls are numbered 2026-TEST001, 2026-TEST002... (test calls only - real calls use the CAD from Bryx). Older TESTREPORT test calls still open.']},
  {v: '2.20.6', date: '2026-12-06', title: 'Flame icon on Android', items: [
    'The new flame icon now reaches Android home screens: new icon files so Android sees the change, plus a themed (one-color) version for Android 13 and up.']},
  {v: '2.20.5', date: '2026-12-06', title: 'New icon', items: [
    'New app icon: AVFD 93 on a flame.']},
  {v: '2.20.4', date: '2026-12-06', title: 'New PC helper for Bryx pop-ups', items: [
    'Bryx pop-ups now come from the new Station 93 helper on the Admin PC (helper folder), so the old PC app is no longer needed. Its catches arrive in sync\\bryx-notifications.json and show in the bell on every device.']},
  {v: '2.20.3', date: '2026-12-06', title: 'Bryx dispatch pop-ups from the PC', items: [
    'The PC now watches the Bryx 911 pop-ups and writes what it caught into the shared file. Each catch shows in the bell and as an Android notification, with the address, units and call type.',
    "Tap a Bryx entry to see exactly what was caught. Start call fills the new call's address and type; nothing is recorded until you save it.",
    'Catches are kept apart in the shared file (newest 100) and can be turned off on the PC under Settings > Bryx notifications.']},
  {v: '2.20.2', date: '2026-12-03', title: 'Automatic updates', items: [
    'Updates now install themselves when the device is quiet: locked, or idle for 2 minutes with nothing open. Your work is saved first.',
    'After an update, the app re-reads the whole shared file once, so features that are new on this device (like reminders) fill in right away.',
    'Older versions no longer drop parts of the shared file they do not know about.']},
  {v: '2.20.1', date: '2026-12-03', title: 'Are you sure? on Dismiss and Done', items: [
    'Dismiss on a reminder and Done on a Department Tasks/Events item now ask "Are you sure?" before clearing it.']},
  {v: '2.20.0', date: '2026-12-03', title: 'Assignments and Department Tasks/Events', items: [
    'The count tiles on the Calls tab sit inside a bordered ASSIGNMENTS box.',
    'New white Department Tasks/Events tile and filter for station-only items - regular service, station events, appointments and tasks. They never go into FireWorks or report emails.',
    '+ New call now asks what you are adding: a Call, Regular service or a Station event (title, type, apparatus, date, start/end, location, notes).',
    'Department items can be edited or marked Done, and each one clears itself at the first sync after it ends. Reminders Claude adds land here too.']},
  {v: '2.19.1', date: '2026-12-03', title: 'Bell: Mark all as read', items: [
    'The bell\'s "Clear all" is now "Mark all as read": the updates stay in the list and the badge clears.',
    'Opening the bell no longer marks everything read; new updates stay highlighted until you tap one or press Mark all as read.']},
  {v: '2.19.0', date: '2026-12-03', title: 'Reminders', items: [
    'Reminders show at the top of the Calls tab with the day, time and place - Claude adds them when you ask in a chat, and you get a notification.',
    'Each reminder clears itself at the first sync after it ends, the same day; Dismiss clears one early.',
    'Reminders sync to every device; cleared ones are dropped after 7 days.']},
  {v: '2.18.1', date: '2026-12-02', title: 'Under Review locked on the Calls list', items: [
    'Calls under review show locked on the main Calls list: 🔒 Under Review pill, purple bar and tint.',
    'They cannot be selected for bulk changes while under review, and tapping one opens it read-only (PIN to unlock).',
    'New Under Review count tile at the top of the Calls list.']},
  {v: '2.18.0', date: '2026-12-02', title: 'Chat with the Command Staff', items: [
    'New chat on the Command tab: message the Command Staff - all of them or one division - and tie a message to a call if you want.',
    'Messages go out with the sync; the Command Staff answer at the next hourly sync (about :40 past each hour), and you get a notification.',
    'Unanswered messages show "waiting for the next sync"; unread answers count on the Command tab badge.',
    'Chat is for questions and talk - orders that change things still go through Give an order and your signature.',
    'Your unsent message and the To choice are kept if the app reloads. Chat older than 30 days is cleared.']},
  {v: '2.17.0', date: '2026-12-02', title: 'Under Review status', items: [
    'New report status: Under Review (purple), between Needs info and Draft staged.',
    'OK to Complete (after you pick the narrative) moves the report to Under Review and PIN-locks it while Claude and the agents review it.',
    'When Claude hands it back with its next status (Draft staged, Approved Narratives or Needs info), the report unlocks by itself and you get a notice.',
    'You can still unlock it with your PIN if you need to change something during the review; response mode and bulk changes ask for the PIN too.',
    'Under Review counts as open and has its own filter chip on the Calls tab.']},
  {v: '2.16.0', date: '2026-12-01', title: 'Device IDs tied to the encryption', items: [
    'Each device\'s ID is now a fingerprint of its own encryption key (starts with k). It is set the first time the device is unlocked with a password after this update; the old ID is kept on file as replaced.',
    'A new device ID means a new key: the locked notes, narratives and sheets are re-encrypted under it, and you confirm with your password. Other sign-ins on that device re-link the next time they sign in.',
    'Claude can rename a device or order a new device ID when you ask in a chat. Only that device acts on it, once, and only while it is unlocked.',
    'Replaced device IDs are hidden from the Devices list.']},
  {v: '2.15.2', date: '2026-11-30', title: 'Report Clear call picks your apparatus', items: [
    'Clear call in the report picks the apparatus you are on: your unit on the call, then your assigned unit, then EG906. A903 is picked only when you are on it.',
    'Begin miles and Begin hours show that unit\'s current beginning (the last entry\'s ending) - on test calls too, locked.',
    'The grey example text in the End boxes is gone.',
    'Picking crew on the call switches the Clear call unit to match, unless you chose a unit yourself.',
    'Response-mode Clear uses the same pick.']},
  {v: '2.15.1', date: '2026-11-30', title: 'Mileage runs on its own', items: [
    'Mileage logs are left out of save-as-you-go: the Clear box readings and the mileage Add a row form are never restored from a saved draft.',
    'Beginning mileage and hours always come from the newest entry\'s ending mileage and hours - after each new entry, the next Beginning is that entry\'s ending.',
    'Mileage tab: Begin miles and Begin hours are shown read-only and fill in by themselves.',
    'If the newest entry has no ending hours, Beginning hours carry from the newest entry that has them.',
    'Any mileage values kept by 2.15.0 are cleared.']},
  {v: '2.15.0', date: '2026-11-30', title: 'Everything saves as you go; phone screen locked in place', items: [
    'Every field saves the moment you type or pick something - and every few seconds for values the app fills in itself (zone, crew, readings).',
    'An open call saves to the record within a couple of seconds, so a reload, surprise log out or dead battery loses nothing. Its change history groups those saves into one line.',
    'After a reload the app reopens the call you had open and puts back anything not yet saved, with a short note saying so.',
    'Kept as you go: the call sheet (including picks like crew and incident types), a new call you have not saved yet, response-mode quick notes and ending readings, the mileage Add a row form, the Command order box and assessment sheets.',
    'Notes, narratives and assessment details are kept only in the locked (encrypted) store on the device; leftovers for Completed calls are cleared.',
    'Closing a new call that has not been saved now asks before throwing it away.',
    'Phone: the screen no longer zooms or slides around - pinch-zoom is off and holding the header no longer selects or drags the page.']},
  {v: '2.14.0', date: '2026-11-30', title: 'Change log and tidier Settings', items: [
    'What\'s new: after each update the app shows what changed, once, after you sign in.',
    'Updates is now always the first section in Settings, with What\'s new and Change log buttons.',
    'Change log lists every update back to 1.8.0; tap a version to open it.',
    'Every Settings section folds open or closed from its heading, and each device remembers how you left them.',
    'The same history is kept as CHANGELOG.md in the app files.']},
  {v: '2.13.0', date: '2026-11-30', title: 'Communications works with Dispatch', items: [
    'New Communications division on the Command tab: the front door for every message. It sorts mail, links messages to calls and confirms CAD numbers.',
    'Communications and Dispatch work every dispatch together: one dispatch = one call, and a guessed number is never reused.',
    'CAD confirmation: calls with a guessed CAD number are checked against Bryx every hour until the real number comes in.',
    'New quick orders: Inbox rundown, Confirm CAD #s, Draft a reply.',
    'Send a reply is a signed step - nothing is sent without you.']},
  {v: '2.12.2', date: '2026-11-30', title: 'Bryx watch fix', items: [
    'The Bryx watch waits for the shared file to load before it adds calls, so it can no longer overwrite existing calls on a fresh sign-in.',
    'A dispatch never takes another dispatch\'s call number: guessed numbers move to the next free one and duplicates are dropped.']},
  {v: '2.12.1', date: '2026-11-29', title: 'Login keyboard toggle', items: [
    'Switch the login between ABC Password and 123 PIN (number pad). Each device remembers your choice.']},
  {v: '2.12.0', date: '2026-11-27', title: 'Assessment in notes, Completed reports locked', items: [
    'Ages, vitals and assessment findings are allowed in notes for narratives (no patient names or dates of birth).',
    'A report Completed in FireWorks is locked right away and its notes, narrative and sheet are removed from the app.']},
  {v: '2.11.1', date: '2026-11-27', title: 'Test call numbers', items: [
    'Test calls accept TESTREPORT-<letters/numbers>, so Claude-made test calls save without renaming.']},
  {v: '2.11.0', date: '2026-11-27', title: 'Agents can work test calls', items: [
    'Test calls appear in the Command call picker.',
    'Test run (dry run) orders carry the made-up call details; nothing real is touched.',
    'TEST quick orders and TEST pills.']},
  {v: '2.10.1', date: '2026-11-27', title: 'Beginning mileage auto-fills', items: [
    'Beginning mileage fills in from the last recorded ending reading (report Clear call, response-mode Clear and the Mileage tab).']},
  {v: '2.10.0', date: '2026-11-27', title: 'Command tab', items: [
    'Command tab: chain of command of agents (Duty Officer, Dispatch, Report Writer, QA / Safety, Logistics, App Engineer).',
    'Issue orders, see each agent\'s chain of work, approve, return or reject signed steps.']},
  {v: '2.9.2', date: '2026-11-26', title: 'Notifications bell', items: ['Notifications bell on the main screen.']},
  {v: '2.9.1', date: '2026-11-26', title: 'Approved Narratives', items: ['The Awaiting C9 stage shows as Approved Narratives.']},
  {v: '2.9.0', date: '2026-11-26', title: 'Tone builder', items: ['Build your own alert tones in Settings > Alert tone & read-out.']},
  {v: '2.8.0', date: '2026-11-26', title: 'Alert tone and read-out', items: ['Audible alert tone with the call read out, and response steps read out.']},
  {v: '2.7.5', date: '2026-11-26', title: 'Dashboard clock', items: ['24-hour clock under the AVFD title on the dashboard.']},
  {v: '2.7.4', date: '2026-11-26', title: 'Name tags', items: ['INSIDE name tags sit above the station roof.']},
  {v: '2.7.3', date: '2026-11-26', title: 'Night scene files', items: ['Version bump so every device picks up the night scene files.']},
  {v: '2.7.2', date: '2026-11-26', title: 'Firehouse at night', items: [
    'Firehouse scene at night - bay doors close and the crew go inside.',
    'Blinking status light on a responding bay.']},
  {v: '2.7.1', date: '2026-11-26', title: 'Sync fix', items: ['A reply from Claude that can\'t be read no longer stops sync.']},
  {v: '2.7.0', date: '2026-11-26', title: 'Firehouse scene', items: ['AVFD dashboard firehouse scene and crew builder.']},
  {v: '2.6.1', date: '2026-11-26', title: 'Flame strip', items: ['Dashboard flames scale with the share of active reports.']},
  {v: '2.6.0', date: '2026-11-26', title: 'Arcade dashboard', items: ['AVFD arcade dashboard: 8-bit carousel, hero card, badges and flame strip.']},
  {v: '2.5.1', date: '2026-11-26', title: 'Service pop-ups', items: ['Pop-ups when a vehicle or crew member goes in or out of service on another device.']},
  {v: '2.5.0', date: '2026-11-26', title: 'Locked reports and deleting calls', items: [
    'Completed reports (real and test) open locked - PIN to unlock.',
    'Delete selected calls with a confirm and PIN; deletions sync to every device.']},
  {v: '2.4.2', date: '2026-11-26', title: 'Maps key lock', items: ['Google Maps key: Save and lock, PIN to unlock and change.']},
  {v: '2.4.1', date: '2026-11-26', title: 'New vehicle logs', items: ['Add new vehicle mileage logs (+ Vehicle log) with per-log tenths, hours and starting reading.']},
  {v: '2.4.0', date: '2026-11-26', title: 'Monthly mileage logs', items: ['Mileage logs are monthly: scrollable list, no 16-row limit; a month closes on the first row of the next month.']},
  {v: '2.3.1', date: '2026-11-26', title: 'Shared Maps key', items: ['Google Maps key shared across devices through a separate Drive settings file.']},
  {v: '2.3.0', date: '2026-11-26', title: 'Street and satellite map', items: ['Google street and satellite layer on the zone map.']},
  {v: '2.2.0', date: '2026-11-26', title: 'Crew import', items: ['Apparatus and assigned crew can be added to a call with a confirm (response mode and call sheet).']},
  {v: '2.1.0', date: '2026-11-26', title: 'Big feature update', items: [
    'Locked notes, lost-device switch, report change history, roles and progress steps.',
    'Report checker, repeat addresses and address notes.',
    'Progress dashboard, live backdrop, TV mode, response timeline, clean streak, apparatus checks and calendar link.']},
  {v: '2.0.0', date: '2026-11-26', title: 'One shared data file', items: [
    'Every device merges one shared Drive data file.',
    '30-day cleanup, backup and restore.']},
  {v: '1.9.1', date: '2026-11-26', title: 'Notification icons', items: ['Station 93 notification icons (Maltese cross badge for the status bar).']},
  {v: '1.9.0', date: '2026-11-26', title: 'Bryx dispatch watch', items: ['The Bryx dispatch watch (Gmail, read-only) creates new calls in the app.']},
  {v: '1.8.3', date: '2026-11-26', title: 'Test call mileage', items: ['Test calls: Clear call mileage is emptied and locked.']},
  {v: '1.8.2', date: '2026-11-26', title: 'Test calls in response mode', items: ['Response mode for test calls, plus Save & Respond.']},
  {v: '1.8.1', date: '2026-11-26', title: 'Test calls', items: ['Tests filter and test calls (TESTREPORT, tablet-only, never synced).']},
  {v: '1.8.0', date: '2026-11-25', title: 'Response mode', items: ['Response mode: big call screen, one-tap times, quick notes, clear with mileage.']}
];
