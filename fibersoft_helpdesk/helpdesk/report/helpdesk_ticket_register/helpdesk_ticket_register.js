frappe.query_reports["HelpDesk Ticket Register"] = {
	filters: [
		{ fieldname: "from_date", label: __("From"), fieldtype: "Date", reqd: 1, default: frappe.datetime.add_months(frappe.datetime.get_today(), -1) },
		{ fieldname: "to_date", label: __("To"), fieldtype: "Date", reqd: 1, default: frappe.datetime.get_today() },
		{ fieldname: "status", label: __("Status"), fieldtype: "Select", options: "\nOpen\nIn Progress\nWaiting on User\nResolved\nClosed" },
		{ fieldname: "priority", label: __("Priority"), fieldtype: "Select", options: "\nUrgent\nHigh\nMedium\nLow" },
		{ fieldname: "ticket_type", label: __("Type"), fieldtype: "Select", options: "\nFunctional\nTechnical" },
		{ fieldname: "team", label: __("Team"), fieldtype: "Link", options: "HelpDesk Team" },
		{ fieldname: "category", label: __("Topic"), fieldtype: "Link", options: "HelpDesk Topic" },
		{ fieldname: "assigned_to", label: __("Agent"), fieldtype: "Link", options: "User" },
		{ fieldname: "raised_by", label: __("Raised By"), fieldtype: "Link", options: "User" },
		{ fieldname: "sla_status", label: __("Target"), fieldtype: "Select", options: "\nOn Track\nMet\nBreached\nPaused" },
	],
	formatter(value, row, col, data, fmt) {
		value = fmt(value, row, col, data);
		if (!data) return value;
		if (col.fieldname === "status") return fibersoft_helpdesk.pill(data.status);
		if (col.fieldname === "priority") return fibersoft_helpdesk.prio(data.priority);
		if (col.fieldname === "sla_status") return fibersoft_helpdesk.sla(data.sla_status);
		return value;
	},
};
