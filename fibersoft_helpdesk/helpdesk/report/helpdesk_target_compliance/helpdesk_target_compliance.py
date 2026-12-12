import frappe
from frappe import _
from frappe.utils import add_days, flt

from fibersoft_helpdesk.agent import require_agent

GROUPS = {"Priority": "priority", "Type": "ticket_type", "Topic": "category", "Team": "team", "Month": "month"}


def execute(filters=None):
	require_agent()
	f = frappe._dict(filters or {})
	field = GROUPS.get(f.group_by or "Priority", "priority")
	expr = "date_format(opened_on, '%%Y-%%m')" if field == "month" else f"ifnull({field}, 'Not set')"
	data = frappe.db.sql(f"""select {expr} as grp, count(*) as total,
		count(case when first_responded_on is not null and first_responded_on <= response_by then 1 end) as resp_met,
		count(case when first_responded_on > response_by or (first_responded_on is null and response_by < now()) then 1 end) as resp_missed,
		count(case when resolved_on is not null and resolved_on <= resolution_by then 1 end) as res_met,
		count(case when resolved_on > resolution_by or (resolved_on is null and resolution_by < now()
			and status in ('Open','In Progress')) then 1 end) as res_missed,
		avg(response_minutes) as avg_response, avg(case when resolution_minutes > 0 then resolution_minutes end) as avg_resolution
		from `tabHelpDesk Ticket` where opened_on >= %(from_date)s and opened_on < %(to)s and merged_into is null
		group by grp order by total desc""", dict(f, to=add_days(f.to_date, 1)), as_dict=True)
	for d in data:
		d.resp_pct = flt(d.resp_met / (d.resp_met + d.resp_missed) * 100, 1) if (d.resp_met + d.resp_missed) else None
		d.res_pct = flt(d.res_met / (d.res_met + d.res_missed) * 100, 1) if (d.res_met + d.res_missed) else None
		d.avg_resolution_hrs = flt(flt(d.avg_resolution) / 60, 1)
	cols = [
		{"label": _(f.group_by or "Priority"), "fieldname": "grp", "fieldtype": "Data", "width": 150},
		{"label": _("Tickets"), "fieldname": "total", "fieldtype": "Int", "width": 80},
		{"label": _("Response Met"), "fieldname": "resp_met", "fieldtype": "Int", "width": 110},
		{"label": _("Response Missed"), "fieldname": "resp_missed", "fieldtype": "Int", "width": 120},
		{"label": _("Response %"), "fieldname": "resp_pct", "fieldtype": "Percent", "width": 100},
		{"label": _("Resolution Met"), "fieldname": "res_met", "fieldtype": "Int", "width": 115},
		{"label": _("Resolution Missed"), "fieldname": "res_missed", "fieldtype": "Int", "width": 130},
		{"label": _("Resolution %"), "fieldname": "res_pct", "fieldtype": "Percent", "width": 105},
		{"label": _("Avg First Response (min)"), "fieldname": "avg_response", "fieldtype": "Float", "precision": 0, "width": 165},
		{"label": _("Avg Resolution (hrs)"), "fieldname": "avg_resolution_hrs", "fieldtype": "Float", "precision": 1, "width": 140},
	]
	chart = {"data": {"labels": [d.grp for d in data],
	                  "datasets": [{"name": _("Response %"), "values": [d.resp_pct or 0 for d in data]},
	                               {"name": _("Resolution %"), "values": [d.res_pct or 0 for d in data]}]},
	         "type": "bar", "colors": ["#14B8A6", "#EC4899"]} if data else None
	return cols, data, None, chart
