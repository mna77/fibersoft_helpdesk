import frappe
from frappe import _
from frappe.utils import add_days, flt

from fibersoft_helpdesk.agent import require_agent


def execute(filters=None):
	require_agent()
	f = frappe._dict(filters or {})
	vals = dict(f, to=add_days(f.to_date, 1))
	team = " and team = %(team)s" if f.team else ""
	data = frappe.db.sql(f"""select assigned_to as agent, max(assigned_to_name) as agent_name,
		count(*) as handled,
		count(case when status in ('Resolved','Closed') then 1 end) as solved,
		count(case when status in ('Open','In Progress','Waiting on User') then 1 end) as open,
		avg(response_minutes) as avg_response, avg(case when resolution_minutes > 0 then resolution_minutes end) as avg_resolution,
		count(case when sla_status = 'Met' then 1 end) as met, count(case when sla_status = 'Breached' then 1 end) as missed,
		avg(case when rating > 0 then rating end) * 5 as rating, count(case when rating > 0 then 1 end) as ratings,
		count(case when reopen_count > 0 then 1 end) as reopened
		from `tabHelpDesk Ticket` where assigned_to is not null and assigned_to != ''
			and opened_on >= %(from_date)s and opened_on < %(to)s {team}
		group by assigned_to order by solved desc""", vals, as_dict=True)
	for d in data:
		d.target_met = flt(d.met / (d.met + d.missed) * 100, 1) if (d.met + d.missed) else None
		d.avg_response = flt(d.avg_response, 0)
		d.avg_resolution_hrs = flt(flt(d.avg_resolution) / 60, 1)
		d.rating = flt(d.rating, 1)
	cols = [
		{"label": _("Agent"), "fieldname": "agent_name", "fieldtype": "Data", "width": 160},
		{"label": _("Handled"), "fieldname": "handled", "fieldtype": "Int", "width": 80},
		{"label": _("Solved"), "fieldname": "solved", "fieldtype": "Int", "width": 80},
		{"label": _("Still Open"), "fieldname": "open", "fieldtype": "Int", "width": 90},
		{"label": _("Avg First Response (min)"), "fieldname": "avg_response", "fieldtype": "Float", "precision": 0, "width": 160},
		{"label": _("Avg Resolution (hrs)"), "fieldname": "avg_resolution_hrs", "fieldtype": "Float", "precision": 1, "width": 140},
		{"label": _("Targets Met %"), "fieldname": "target_met", "fieldtype": "Percent", "width": 110},
		{"label": _("Missed"), "fieldname": "missed", "fieldtype": "Int", "width": 70},
		{"label": _("Rating (of 5)"), "fieldname": "rating", "fieldtype": "Float", "precision": 1, "width": 80},
		{"label": _("Ratings"), "fieldname": "ratings", "fieldtype": "Int", "width": 70},
		{"label": _("Reopened"), "fieldname": "reopened", "fieldtype": "Int", "width": 80},
	]
	chart = {"data": {"labels": [d.agent_name or d.agent for d in data],
	                  "datasets": [{"name": _("Solved"), "values": [d.solved for d in data]},
	                               {"name": _("Still Open"), "values": [d.open for d in data]}]},
	         "type": "bar", "colors": ["#10B981", "#8B5CF6"]} if data else None
	return cols, data, None, chart
