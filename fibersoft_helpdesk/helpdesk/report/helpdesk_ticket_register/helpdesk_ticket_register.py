import frappe
from frappe import _
from frappe.utils import add_days, cint, flt

from fibersoft_helpdesk.agent import require_agent


def execute(filters=None):
	require_agent()
	f = frappe._dict(filters or {})
	cond, vals = ["opened_on >= %(from_date)s", "opened_on < %(to)s"], dict(f, to=add_days(f.to_date, 1))
	for k in ("status", "priority", "ticket_type", "team", "category", "assigned_to", "sla_status", "raised_by"):
		if f.get(k):
			cond.append(f"{k} = %({k})s")
	data = frappe.db.sql(f"""select name, opened_on, subject, ticket_type, category, priority, status, sla_status,
		raised_by_name, team, assigned_to_name, response_minutes, resolution_minutes, replies, reopen_count,
		rating * 5 as stars, resolved_on, reference_doctype, reference_name
		from `tabHelpDesk Ticket` where {' and '.join(cond)} order by opened_on desc""", vals, as_dict=True)
	cols = [
		{"label": _("Ticket"), "fieldname": "name", "fieldtype": "Link", "options": "HelpDesk Ticket", "width": 135},
		{"label": _("Opened"), "fieldname": "opened_on", "fieldtype": "Datetime", "width": 150},
		{"label": _("Subject"), "fieldname": "subject", "fieldtype": "Data", "width": 230},
		{"label": _("Type"), "fieldname": "ticket_type", "fieldtype": "Data", "width": 95},
		{"label": _("Topic"), "fieldname": "category", "fieldtype": "Link", "options": "HelpDesk Topic", "width": 140},
		{"label": _("Priority"), "fieldname": "priority", "fieldtype": "Data", "width": 80},
		{"label": _("Status"), "fieldname": "status", "fieldtype": "Data", "width": 115},
		{"label": _("Target"), "fieldname": "sla_status", "fieldtype": "Data", "width": 90},
		{"label": _("Raised By"), "fieldname": "raised_by_name", "fieldtype": "Data", "width": 130},
		{"label": _("Team"), "fieldname": "team", "fieldtype": "Link", "options": "HelpDesk Team", "width": 130},
		{"label": _("Agent"), "fieldname": "assigned_to_name", "fieldtype": "Data", "width": 120},
		{"label": _("First Response (min)"), "fieldname": "response_minutes", "fieldtype": "Int", "width": 135},
		{"label": _("Resolution (min)"), "fieldname": "resolution_minutes", "fieldtype": "Int", "width": 120},
		{"label": _("Replies"), "fieldname": "replies", "fieldtype": "Int", "width": 70},
		{"label": _("Reopened"), "fieldname": "reopen_count", "fieldtype": "Int", "width": 80},
		{"label": _("Rating"), "fieldname": "stars", "fieldtype": "Float", "precision": 1, "width": 70},
		{"label": _("Screen / Document"), "fieldname": "reference_name", "fieldtype": "Dynamic Link", "options": "reference_doctype", "width": 150},
	]
	solved = [d for d in data if d.status in ("Resolved", "Closed")]
	summary = [
		{"value": len(data), "label": _("Tickets"), "datatype": "Int", "indicator": "Blue"},
		{"value": len(solved), "label": _("Solved"), "datatype": "Int", "indicator": "Green"},
		{"value": len([d for d in data if d.sla_status == "Breached"]), "label": _("Targets Missed"), "datatype": "Int", "indicator": "Red"},
		{"value": flt(sum(cint(d.resolution_minutes) for d in solved) / len(solved) / 60, 1) if solved else 0,
		 "label": _("Avg Resolution (hrs)"), "datatype": "Float", "indicator": "Purple"},
	]
	by = {}
	for d in data:
		by[d.category or _("No topic")] = by.get(d.category or _("No topic"), 0) + 1
	chart = {"data": {"labels": list(by), "datasets": [{"name": _("Tickets"), "values": list(by.values())}]}, "type": "bar",
	         "colors": ["#8B5CF6"]} if by else None
	return cols, data, None, chart, summary
