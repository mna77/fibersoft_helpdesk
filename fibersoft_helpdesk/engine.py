"""Help Desk engine: response-time targets, auto-assignment, notifications and live updates."""

from datetime import timedelta

import frappe
from frappe.utils import cint, flt, get_datetime, now_datetime

OPEN_STATUSES = ("Open", "In Progress", "Waiting on User")
DEFAULT_SLA = {"Urgent": (1, 8), "High": (4, 24), "Medium": (8, 48), "Low": (24, 120)}


def settings():
	return frappe.get_cached_doc("HelpDesk Settings")


# ---------------------------------------------------------------------------- targets
def sla_hours(priority):
	for r in settings().sla_rules or []:
		if r.priority == priority:
			return flt(r.response_hours), flt(r.resolution_hours)
	return DEFAULT_SLA.get(priority, (8, 48))


def set_deadlines(doc):
	resp, res = sla_hours(doc.priority)
	base = get_datetime(doc.opened_on)
	doc.response_by = base + timedelta(hours=resp)
	doc.resolution_by = base + timedelta(hours=res, minutes=cint(doc.paused_minutes))


def sla_status(doc, now=None):
	now = get_datetime(now or now_datetime())
	if doc.status == "Waiting on User" and doc.paused_on:
		return "Paused"
	resp_by, res_by = get_datetime(doc.response_by), get_datetime(doc.resolution_by)
	if not (resp_by and res_by):
		return "On Track"
	done = doc.status in ("Resolved", "Closed")
	first = get_datetime(doc.first_responded_on) if doc.first_responded_on else None
	resolved = get_datetime(doc.resolved_on) if doc.resolved_on else None
	breached = (
		(first and first > resp_by)
		or (not first and not done and now > resp_by)
		or (resolved and resolved > res_by)
		or (not resolved and not done and now > res_by)
	)
	if breached:
		return "Breached"
	return "Met" if done else "On Track"


def minutes_between(a, b):
	return max(int((get_datetime(b) - get_datetime(a)).total_seconds() // 60), 0)


# ---------------------------------------------------------------------------- assignment
def pick_agent(team_name):
	s = settings()
	if not team_name or not cint(s.auto_assign):
		return None
	team = frappe.get_doc("HelpDesk Team", team_name)
	if not cint(team.is_active) or not cint(team.auto_assign):
		return None
	members = [m.user for m in team.members if cint(m.is_active)
	           and frappe.db.get_value("User", m.user, "enabled")]
	if not members:
		return None
	if s.assignment_rule == "Round Robin":
		nxt = members[0]
		if team.last_assigned in members:
			nxt = members[(members.index(team.last_assigned) + 1) % len(members)]
	else:
		load = dict(frappe.db.sql(
			"""select assigned_to, count(*) from `tabHelpDesk Ticket`
			where status in %(st)s and assigned_to in %(m)s group by assigned_to""",
			{"st": OPEN_STATUSES, "m": tuple(members)}))
		nxt = min(members, key=lambda u: (cint(load.get(u)), members.index(u)))
	frappe.db.set_value("HelpDesk Team", team_name, "last_assigned", nxt, update_modified=False)
	return nxt


def sync_assignment(doc, old_agent):
	"""Keep the standard 'Assigned To' (ToDo) in step with the ticket's agent (plain ToDo records work the
	same on every supported version)."""
	if old_agent and old_agent != doc.assigned_to:
		for todo in frappe.get_all("ToDo", filters={"reference_type": doc.doctype, "reference_name": doc.name,
		                                             "allocated_to": old_agent, "status": "Open"}, pluck="name"):
			t = frappe.get_doc("ToDo", todo)
			t.status = "Cancelled"
			t.save(ignore_permissions=True)
	if doc.assigned_to and doc.assigned_to != old_agent and doc.status in OPEN_STATUSES:
		if not frappe.db.exists("ToDo", {"reference_type": doc.doctype, "reference_name": doc.name,
		                                 "allocated_to": doc.assigned_to, "status": "Open"}):
			frappe.get_doc({"doctype": "ToDo", "allocated_to": doc.assigned_to, "reference_type": doc.doctype,
			                "reference_name": doc.name, "description": f"{doc.name}: {doc.subject}",
			                "priority": "High" if doc.priority in ("High", "Urgent") else "Medium",
			                "assigned_by": frappe.session.user}).insert(ignore_permissions=True)


def close_assignments(doc):
	for todo in frappe.get_all("ToDo", filters={"reference_type": doc.doctype, "reference_name": doc.name,
	                                             "status": "Open"}, pluck="name"):
		t = frappe.get_doc("ToDo", todo)
		t.status = "Closed"
		t.save(ignore_permissions=True)


# ---------------------------------------------------------------------------- notifications
def team_users(team):
	if not team:
		return []
	return frappe.get_all("HelpDesk Team Member", filters={"parent": team, "parenttype": "HelpDesk Team",
	                                                       "is_active": 1}, pluck="user")


def managers():
	users = frappe.get_all("Has Role", filters={"role": "HelpDesk Manager", "parenttype": "User"}, pluck="parent")
	return [u for u in users if u not in ("Guest",) and frappe.db.get_value("User", u, "enabled")]


KIND_SETTING = {
	"agent_new": "notify_agents_new", "agent_reply": "notify_agents_reply", "agent_assign": "notify_agents_assign",
	"user_reply": "notify_user_reply", "user_status": "notify_user_status", "breach": "notify_managers_on_breach",
}


def notify(users, subject, ticket, message=None, kind=None):
	"""Bell notification + instant pop-up (and optional email) for each user, honouring the settings switches."""
	actor = frappe.session.user
	s = settings()
	switch = KIND_SETTING.get(kind)
	if switch and not cint(s.get(switch)):
		return
	for user in set(u for u in users if u and u != actor and u != "Guest"):
		try:
			frappe.get_doc({"doctype": "Notification Log", "for_user": user, "type": "Alert",
			                "subject": subject, "email_content": message or subject,
			                "document_type": "HelpDesk Ticket", "document_name": ticket,
			                "from_user": actor}).insert(ignore_permissions=True)
		except Exception:
			frappe.log_error(title="Help Desk notification failed")
		if cint(s.realtime_toast):
			frappe.publish_realtime("fibersoft_hd_alert", {"ticket": ticket, "title": subject, "kind": kind or "info",
			                                           "from": frappe.utils.get_fullname(actor)},
			                        user=user, after_commit=True)
		if cint(s.notify_email):
			email = frappe.db.get_value("User", user, "email")
			if email:
				frappe.sendmail(recipients=[email], subject=subject, message=message or subject,
				                reference_doctype="HelpDesk Ticket", reference_name=ticket, delayed=True)


def publish(doc):
	"""Live refresh for the raiser's help panel and every open agent workspace."""
	payload = {"name": doc.name, "status": doc.status, "assigned_to": doc.assigned_to}
	frappe.publish_realtime("fibersoft_hd_ticket", payload, user=doc.raised_by, after_commit=True)
	frappe.publish_realtime("fibersoft_hd_queue", payload, after_commit=True)
