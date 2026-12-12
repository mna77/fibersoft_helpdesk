"""Scheduled jobs: response-time tracking every 15 minutes, auto-close daily."""

import frappe
from frappe import _
from frappe.utils import add_days, cint, now_datetime

from fibersoft_helpdesk import engine


def update_sla_status():
	for t in frappe.get_all("HelpDesk Ticket", filters={"status": ["in", engine.OPEN_STATUSES]},
	                        fields=["name", "status", "priority", "response_by", "resolution_by", "first_responded_on",
	                                "resolved_on", "paused_on", "sla_status", "assigned_to", "team", "subject"]):
		new = engine.sla_status(t)
		if new != t.sla_status:
			frappe.db.set_value("HelpDesk Ticket", t.name, "sla_status", new, update_modified=False)
			if new == "Breached":
				users = [t.assigned_to] if t.assigned_to else engine.team_users(t.team)
				subject = _("Overdue: {0} ({1}) — {2}").format(t.name, _(t.priority), t.subject)
				engine.notify(users, subject, t.name, kind="agent_assign")
				engine.notify(engine.managers(), subject, t.name, kind="breach")
	frappe.db.commit()


def auto_close_resolved():
	days = cint(engine.settings().auto_close_days)
	if days <= 0:
		return
	cutoff = add_days(now_datetime(), -days)
	for name in frappe.get_all("HelpDesk Ticket", filters={"status": "Resolved", "resolved_on": ["<", cutoff]},
	                           pluck="name"):
		doc = frappe.get_doc("HelpDesk Ticket", name)
		if doc.last_reply_on and doc.last_reply_by == doc.raised_by and doc.last_reply_on > doc.resolved_on:
			continue
		doc.status = "Closed"
		doc.flags.skip_status_note = True
		doc.add_system_note(_("Closed automatically {0} days after resolution with no reply").format(days))
		doc.save(ignore_permissions=True)
	frappe.db.commit()
