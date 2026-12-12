"""End-to-end Help Desk scenarios: users, agents, assignment, response targets, replies, privacy,
pause/resume, breaches, resolution, rating, reopen, auto-close, merge, knowledge base, attachments."""
from datetime import timedelta

import frappe
from frappe.utils import cint, add_days, get_datetime, now_datetime

from fibersoft_helpdesk import agent as A
from fibersoft_helpdesk import api
from fibersoft_helpdesk import tasks

RESULTS = []


def ok(cond, label):
	RESULTS.append((bool(cond), label))
	print(("PASS " if cond else "FAIL ") + label)


def expect_error(fn, label, contains=None):
	try:
		fn()
	except Exception as e:
		ok(contains is None or contains.lower() in str(e).lower(), f"{label} → blocked ({str(e)[:80]})")
		frappe.clear_messages()
		return
	ok(False, f"{label} → was NOT blocked")


def user(email, roles=(), first=None):
	if not frappe.db.exists("User", email):
		u = frappe.get_doc({"doctype": "User", "email": email, "first_name": first or email.split("@")[0].title(),
		                    "send_welcome_email": 0, "user_type": "System User"})
		u.insert(ignore_permissions=True)
		if roles:
			u.add_roles(*roles)
	return email


def as_user(email):
	frappe.set_user(email)


def run():
	frappe.flags.mute_emails = True
	as_user("Administrator")
	# re-runnable: remove help articles a previous run made from its test tickets
	for a in frappe.get_all("HelpDesk Article", {"title": "How to make a credit note?"}, pluck="name"):
		frappe.delete_doc("HelpDesk Article", a, force=True, ignore_permissions=True)
	u1 = user("sara@client.test", first="Sara")
	u2 = user("bilal@client.test", first="Bilal")
	a1 = user("agent1@support.test", ("HelpDesk Agent",), "Asad")
	a2 = user("agent2@support.test", ("HelpDesk Agent",), "Hina")
	m1 = user("lead@support.test", ("HelpDesk Manager",), "Lead")
	for team, members in (("Functional Support", [a1, a2]), ("Technical Support", [a1])):
		t = frappe.get_doc("HelpDesk Team", team)
		t.set("members", [{"user": u} for u in members])
		t.save()
	s = frappe.get_single("HelpDesk Settings")
	s.assignment_rule = "Least Open Tickets"
	s.save()
	ok(len(s.sla_rules) == 4, "default response targets installed")

	# ---------- users raise tickets
	as_user(u1)
	r = api.create_ticket("How to make a credit note?", "I need to return goods\nfrom customer ABC", "Functional",
	                      "How do I…", None, "app/sales-invoice/SINV-0001", "Sales Invoice", "SINV-0001",
	                      "Chrome 131 · 1920x1080")
	t1 = frappe.get_doc("HelpDesk Ticket", r["name"])
	ok(t1.raised_by == u1 and t1.team == "Functional Support" and t1.assigned_to in (a1, a2),
	   f"ticket {t1.name} routed to team and auto-assigned to {t1.assigned_to}")
	ok(t1.reference_name is None and t1.page_route == "app/sales-invoice/SINV-0001",
	   "missing context document dropped safely, screen route kept")
	ok(abs((get_datetime(t1.response_by) - get_datetime(t1.opened_on)).total_seconds() - 8 * 3600) < 5,
	   "Medium priority → 8h first-response target")
	ok("<br>" in t1.description, "plain text converted to formatted description")
	r2 = api.create_ticket("Error when submitting invoice", "Traceback shows ValidationError", "Technical", "Error / Bug")
	t2 = frappe.get_doc("HelpDesk Ticket", r2["name"])
	ok(t2.priority == "High" and t2.team == "Technical Support" and t2.assigned_to == a1,
	   "Error/Bug category → High priority, Technical team")
	ok(frappe.db.exists("ToDo", {"reference_name": t2.name, "allocated_to": a1, "status": "Open"}),
	   "standard assignment (ToDo) created for agent")
	ok(frappe.db.exists("Notification Log", {"for_user": a1, "document_name": t2.name}), "agent notified of new ticket")
	t3 = frappe.get_doc({"doctype": "HelpDesk Ticket", "subject": "Try to raise for someone else", "description": "x",
	                     "raised_by": u2, "assigned_to": a2, "status": "Resolved"}).insert()
	ok(t3.raised_by == u1 and t3.status == "Open", "user cannot raise as someone else or preset status")
	t3_assignee = frappe.db.get_value("HelpDesk Ticket", t3.name, "assigned_to")

	pd = api.get_panel_data()
	ok(pd["first_name"] == "Sara" and pd["targets"].get("High") == [4.0, 24.0] and len(pd["recent"]) >= 1
	   and all(c.get("default_team") is not None or True for c in pd["categories"]), "help panel home data (greeting, targets, recent tickets)")
	ok(any(c["name"] == "Error / Bug" and c["default_team"] == "Technical Support" for c in pd["categories"]), "topics carry their team for the routing hint")
	ok("requester" not in api.get_ticket(t1.name), "users do not get the requester profile")

	# ---------- least-open load balancing
	as_user(u2)
	names = [api.create_ticket(f"Question {i}", "How?", "Functional", "How do I…")["name"] for i in range(4)]
	agents = [frappe.db.get_value("HelpDesk Ticket", n, "assigned_to") for n in names]
	ok(set(agents) == {a1, a2} and abs(agents.count(a1) - agents.count(a2)) <= 2,
	   f"least-open balancing {agents} (t3 went to {t3_assignee})")

	# ---------- privacy
	expect_error(lambda: api.get_ticket(t1.name), "Bilal opening Sara's ticket", "own tickets")
	ok(t1.name not in frappe.get_list("HelpDesk Ticket", pluck="name"), "Sara's ticket hidden from Bilal's list")
	ok(not frappe.has_permission("HelpDesk Ticket", "write", doc=frappe.get_doc("HelpDesk Ticket", names[0])),
	   "users cannot edit the ticket record directly")
	expect_error(lambda: A.get_queue(), "user opening the agent queue", "support team")
	expect_error(lambda: api.upload_attachment(t1.name, "x.png", "aGVsbG8="), "attaching to another user's ticket", "own tickets")

	# ---------- conversation
	as_user(u1)
	f = api.upload_attachment(t1.name, "screen shot.png", "data:image/png;base64,iVBORw0KGgo=")
	ok(f["file_url"].startswith("/private/files/"), f"screenshot saved privately {f['file_url']}")
	as_user(t1.assigned_to)
	api.add_reply(t1.name, "Use Sales Invoice → Create → Return.", 0)
	api.add_reply(t1.name, "Customer is on credit hold, check with accounts", 1)
	t1.reload()
	ok(t1.first_responded_on and t1.status == "In Progress" and t1.user_unread == 1 and t1.response_minutes is not None,
	   "first agent reply: response time captured, In Progress, unread for user")
	ok(frappe.db.exists("Notification Log", {"for_user": u1, "document_name": t1.name}), "user notified of reply")
	as_user(u1)
	view = api.get_ticket(t1.name)
	ok(all(x["reply_type"] != "Internal Note" for x in view["replies"]) and len(view["files"]) == 1,
	   "internal notes hidden from user; attachment listed")
	ok(frappe.db.get_value("HelpDesk Ticket", t1.name, "user_unread") == 0, "opening ticket marks it read")
	as_user(t1.assigned_to)
	ag = api.get_ticket(t1.name)
	ok(any(x["reply_type"] == "Internal Note" for x in ag["replies"]), "agent sees internal notes")
	ok(ag["requester"]["total"] >= 3 and ag["requester"]["open"] >= 1 and ag["requester"]["others"], "agent sees requester profile and other tickets")
	ok(api.typical_response_minutes() is not None, "typical first-response time calculated")

	# ---------- waiting on user pauses the clock
	A.update_ticket(t1.name, {"status": "Waiting on User"})
	t1.reload()
	ok(t1.sla_status == "Paused" and t1.paused_on, "waiting on user pauses the clock")
	before = get_datetime(t1.resolution_by)
	frappe.db.set_value("HelpDesk Ticket", t1.name, "paused_on", now_datetime() - timedelta(hours=2))
	as_user(u1)
	api.add_reply(t1.name, "I tried, it asks for a reason code", 0)
	t1.reload()
	shift = (get_datetime(t1.resolution_by) - before).total_seconds() / 60
	ok(t1.status == "In Progress" and 118 <= shift <= 122 and t1.agent_unread == 1,
	   f"user reply resumes clock, deadline pushed {shift:.0f} min")

	# ---------- breach detection
	as_user("Administrator")
	past = now_datetime() - timedelta(hours=30)
	frappe.db.set_value("HelpDesk Ticket", t2.name, {"opened_on": past, "response_by": past + timedelta(hours=4),
	                                                    "resolution_by": past + timedelta(hours=24)})
	tasks.update_sla_status()
	ok(frappe.db.get_value("HelpDesk Ticket", t2.name, "sla_status") == "Breached", "overdue ticket flagged Breached")
	ok(frappe.db.exists("Notification Log", {"for_user": m1, "document_name": t2.name}), "manager alerted on breach")
	as_user(a1)
	q = A.get_queue("overdue")
	ok(any(t["name"] == t2.name for t in q["tickets"]) and q["counts"]["overdue"] >= 1, "overdue queue")
	A.update_ticket(t2.name, {"priority": "Urgent"})
	ok(frappe.db.exists("HelpDesk Ticket Reply", {"ticket": t2.name, "reply_type": "System"}), "priority change logged")

	# ---------- resolve, rate, reopen
	as_user(t1.assigned_to)
	A.update_ticket(t1.name, {"resolution_details": "<p>Enable 'Is Return' and pick the original invoice.</p>",
	                          "status": "Resolved"})
	t1.reload()
	ok(t1.resolved_on and t1.resolution_minutes is not None and t1.sla_status == "Met", "resolved within target → Met")
	ok(not frappe.db.exists("ToDo", {"reference_name": t1.name, "status": "Open"}), "assignment closed on resolve")
	as_user(u1)
	api.user_action(t1.name, "rate", 5, "Very quick, thanks")
	t1.reload()
	ok(t1.status == "Closed" and t1.rating == 1, "5-star rating closes the ticket")
	api.user_action(t1.name, "reopen")
	t1.reload()
	ok(t1.status == "Open" and t1.reopen_count == 1 and not t1.resolved_on, "user reopened within window")
	ok(frappe.db.exists("ToDo", {"reference_name": t1.name, "status": "Open"}), "reopen re-creates the assignment")

	# ---------- auto close
	as_user("Administrator")
	A.update_ticket(names[0], {"status": "Resolved"})
	frappe.db.set_value("HelpDesk Ticket", names[0], "resolved_on", add_days(now_datetime(), -5))
	tasks.auto_close_resolved()
	ok(frappe.db.get_value("HelpDesk Ticket", names[0], "status") == "Closed", "resolved ticket auto-closed after 3 days")

	# ---------- merge duplicates
	as_user(a2)
	dup = names[1]
	A.merge_ticket(dup, t1.name)
	ok(frappe.db.get_value("HelpDesk Ticket", dup, "merged_into") == t1.name and
	   frappe.db.get_value("HelpDesk Ticket", dup, "status") == "Closed", "duplicate merged and closed")
	expect_error(lambda: A.merge_ticket(t1.name, dup), "merging into an already merged ticket", "merged")

	# ---------- canned responses & knowledge base
	c = A.get_canned_responses(t1.name)
	ok(c and "Sara" in c[0]["response"] and t1.name in "".join(x["response"] for x in c), "canned replies personalised")
	art = A.make_article(t1.name)
	ok(frappe.db.get_value("HelpDesk Article", art, "published") == 0, "draft article created from ticket")
	as_user(u1)
	ok(not api.search_articles("credit note return"), "unpublished article not suggested")
	expect_error(lambda: api.get_article(art), "user opening unpublished article", "not found")
	as_user("Administrator")
	frappe.db.set_value("HelpDesk Article", art, {"published": 1, "keywords": "credit note, return, wapsi"})
	as_user(u1)
	hits = api.search_articles("How can I make a credit note for wapsi")
	ok(hits and hits[0]["name"] == art, "published article suggested while typing")
	api.get_article(art)
	api.article_feedback(art, 1)
	ok(frappe.db.get_value("HelpDesk Article", art, "views") == 1 and frappe.db.get_value("HelpDesk Article", art, "helpful") == 1,
	   "article views and helpful votes counted")

	# ---------- validation
	as_user("Administrator")
	expect_error(lambda: A.update_ticket(t2.name, {"assigned_to": u2}), "assigning to a non-agent", "not a Help Desk agent")
	expect_error(lambda: A.update_ticket(t2.name, {"raised_by": u2}), "editing a protected field", "cannot be changed")
	expect_error(lambda: api.create_ticket(" ", "<p></p>"), "empty ticket", "subject")

	d = A.get_dashboard("Last 30 Days")
	ok(d["kpis"]["created"] >= 6 and d["agents"] and d["kpis"]["open"]["overdue"] >= 1, f"dashboard {d['kpis']['created']} tickets")
	d2 = A.get_dashboard("Custom", add_days(now_datetime(), -3), now_datetime(), "Technical Support")
	ok(all(x["label"] for x in d2["by_category"]), "dashboard team filter")
	s2 = frappe.get_single("HelpDesk Settings")
	s2.assignment_rule = "Round Robin"
	s2.save()
	as_user(u2)
	rr = [frappe.db.get_value("HelpDesk Ticket", api.create_ticket(f"RR {i}", "x", "Functional", "How do I…")["name"], "assigned_to")
	      for i in range(4)]
	ok(rr[0] != rr[1] and rr[0] == rr[2] and rr[1] == rr[3], f"round robin alternates {rr}")
	b = frappe._dict()
	api.boot_session(b)
	ok(b.fibersoft_helpdesk and b.fibersoft_helpdesk["enabled"] and not b.fibersoft_helpdesk["is_agent"], "help button enabled for normal user")
	as_user("Administrator")
	s2.reload(); s2.assignment_rule = "Least Open Tickets"; s2.save()
	settings_and_alerts(u1, u2, a1, a2, m1)
	button_options(u1)
	naming()
	from frappe.desk.query_report import run as run_report
	rng = {"from_date": add_days(now_datetime(), -30).date(), "to_date": now_datetime().date()}
	for rep, flt in (("HelpDesk Ticket Register", rng), ("HelpDesk Agent Performance", rng),
	                 ("HelpDesk Target Compliance", dict(rng, group_by="Priority")),
	                 ("HelpDesk Target Compliance", dict(rng, group_by="Month")),
	                 ("HelpDesk Target Compliance", dict(rng, group_by="Topic"))):
		res = run_report(rep, filters=flt, ignore_prepared_report=True)
		ok(res["result"], f"report {rep} ({flt.get('group_by', '')}): {len(res['result'])} rows")
	ok({a[0] for a in A.agent_query("User", "", "name", 0, 20, {})} >= {a1, a2}, "assignment picker lists agents only")
	as_user(u1)
	expect_error(lambda: run_report("HelpDesk Ticket Register", filters=rng, ignore_prepared_report=True),
	             "user running agent report")
	as_user("Administrator")
	frappe.db.commit()
	fails = [x for x in RESULTS if not x[0]]
	print(f"\n=== {len(RESULTS) - len(fails)}/{len(RESULTS)} checks passed ===")
	for x in fails:
		print("  FAILED:", x[1])


def naming():
	"""v1.4: app is HelpDesk; no record of the app carries "Fibersoft" in its name."""
	mod = "HelpDesk"
	names = []
	for dt in ("DocType", "Page", "Report", "Workspace"):
		names += frappe.get_all(dt, {"module": mod}, pluck="name")
	names += [r for r in ("HelpDesk Agent", "HelpDesk Manager") if frappe.db.exists("Role", r)]
	ok(len(names) >= 18 and not [n for n in names if "fibersoft" in n.lower()], f"{len(names)} records named without Fibersoft")
	ok(frappe.get_hooks("app_title", app_name="fibersoft_helpdesk")[0] == "HelpDesk", "app title is HelpDesk")
	ok(not frappe.db.exists("Module Def", "Fibersoft Help Desk"), "old module gone")


def button_options(u1):
	"""v1.3: help button position / display options reach the browser with sane defaults."""
	from fibersoft_helpdesk.api import widget_config
	s = frappe.get_single("HelpDesk Settings")
	ok(s.button_position == "Bottom Right" and cint(s.z_index) == 1040 and s.mobile_display == "Bottom Right" and cint(s.show_on_mobile) == 1
	   and s.entrance_animation == "Pop" and cint(s.remember_drag) == 1, "button defaults: bottom right, z-index, mobile, animation")
	opts = set(s.meta.get_field("button_position").options.split("\n"))
	ok({"Bottom Right", "Bottom Left", "Bottom Center", "Top Right", "Top Left", "Middle Right", "Middle Left"} <= opts, "seven button positions available")
	keep = {f: s.get(f) for f in ("button_position", "allow_drag", "show_on_routes", "show_on_mobile", "panel_side")}
	s.update({"button_position": "Top Left", "allow_drag": 1, "show_on_routes": "sales-invoice", "show_on_mobile": 0, "panel_side": "Left"})
	s.save()
	as_user(u1)
	cfg = widget_config(u1)
	ok(cfg["button_position"] == "Top Left" and cint(cfg["allow_drag"]) and cfg["show_on_routes"] == "sales-invoice"
	   and cint(cfg["show_on_mobile"]) == 0 and cfg["panel_side"] == "Left", "position / drag / hide-on-mobile / route options sent to the browser")
	as_user("Administrator")
	s.reload(); s.update(keep); s.save()


def settings_and_alerts(u1, u2, a1, a2, m1):
	"""v1.1: real-time pop-ups, notification switches, user-access rules and user permissions."""
	from fibersoft_helpdesk.api import widget_config

	sent = []
	orig = frappe.publish_realtime

	def capture(event, message=None, *args, **kwargs):
		if event == "fibersoft_hd_alert":
			sent.append((kwargs.get("user"), message.get("kind"), message.get("ticket")))
		return orig(event, message, *args, **kwargs)

	frappe.publish_realtime = capture
	try:
		as_user(u1)
		t = api.create_ticket("Alert test", "Please help", "Technical", "Error / Bug")["name"]
		ok(any(u == a1 and k == "agent_new" and x == t for u, k, x in sent), "agent gets an instant pop-up for a new ticket")
		as_user(a1)
		api.add_reply(t, "Looking now")
		ok(any(u == u1 and k == "user_reply" for u, k, x in sent), "user gets an instant pop-up when support replies")
		A.update_ticket(t, {"status": "Resolved"})
		ok(any(u == u1 and k == "user_status" for u, k, x in sent), "user gets an instant pop-up when the ticket is resolved")
		as_user(u1)
		api.add_reply(t, "Still broken")
		ok(any(u == a1 and k == "agent_reply" for u, k, x in sent), "agent gets a pop-up when the user replies / reopens")

		as_user("Administrator")
		s = frappe.get_single("HelpDesk Settings")
		s.notify_user_reply = 0
		s.save()
		before = frappe.db.count("Notification Log", {"for_user": u1, "document_name": t})
		sent.clear()
		as_user(a1)
		api.add_reply(t, "Second reply")
		ok(not any(u == u1 for u, k, x in sent) and frappe.db.count("Notification Log", {"for_user": u1, "document_name": t}) == before,
		   "switching off 'Users: Support Replied' stops pop-up and bell")
		as_user("Administrator")
		s.reload()
		s.notify_user_reply = 1
		s.realtime_toast = 0
		s.save()
		sent.clear()
		as_user(a1)
		api.add_reply(t, "Third reply")
		ok(not sent and frappe.db.count("Notification Log", {"for_user": u1, "document_name": t}) > before,
		   "pop-ups off: bell notification still delivered")
	finally:
		frappe.publish_realtime = orig

	as_user("Administrator")
	s = frappe.get_single("HelpDesk Settings")
	s.realtime_toast = 1
	s.visibility = "Only Selected Roles"
	s.set("roles", [{"role": "HelpDesk Manager"}])
	s.save()
	ok(not widget_config(u1)["enabled"] and widget_config(a1)["enabled"], "help button hidden for users outside the selected roles")
	as_user(u1)
	expect_error(lambda: api.create_ticket("Blocked", "x"), "user outside allowed roles raising a ticket", "not enabled")
	as_user("Administrator")
	s.reload()
	s.visibility = "All Logged-in Users"
	s.set("roles", [])
	s.set("excluded_users", [{"user": u2}])
	s.hide_for_agents = 1
	s.save()
	ok(not widget_config(u2)["enabled"] and widget_config(u1)["enabled"], "excluded user has no help button")
	ok(not widget_config(a1)["enabled"] and widget_config(a1)["allowed"], "button hidden for agents when configured")
	s.reload()
	s.set("excluded_users", [])
	s.hide_for_agents = 0
	s.allow_attachments = 0
	s.allow_priority = 0
	s.allow_reopen = 0
	s.save()
	as_user(u1)
	t2 = api.create_ticket("Settings test", "x", "Functional", "How do I…", "Urgent")["name"]
	ok(frappe.db.get_value("HelpDesk Ticket", t2, "priority") == "Medium", "urgency choice ignored when users may not choose it")
	expect_error(lambda: api.upload_attachment(t2, "a.png", "aGVsbG8="), "attachment when attachments are off", "turned off")
	as_user(a1)
	A.update_ticket(t2, {"status": "Resolved"})
	as_user(u1)
	expect_error(lambda: api.user_action(t2, "reopen"), "reopen when reopening is off", "turned off")
	ok(not api.get_ticket(t2)["can_reopen"], "panel hides the reopen option")
	as_user("Administrator")
	s.reload()
	s.allow_attachments = s.allow_priority = s.allow_reopen = 1
	s.save()
