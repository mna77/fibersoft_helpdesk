frappe.listview_settings["HelpDesk Ticket"] = {
	add_fields: ["status", "priority", "sla_status", "agent_unread"],
	get_indicator(doc) {
		const map = { Open: "blue", "In Progress": "purple", "Waiting on User": "orange", Resolved: "green", Closed: "gray" };
		if (doc.sla_status === "Breached" && !["Resolved", "Closed"].includes(doc.status)) return [__("Overdue"), "red", "sla_status,=,Breached"];
		return [__(doc.status), map[doc.status] || "gray", "status,=," + doc.status];
	},
	formatters: {
		priority(v) { return fibersoft_helpdesk.prio ? fibersoft_helpdesk.prio(v) : v; },
		subject(v, df, doc) { return (doc.agent_unread ? '<span class="fhd-dot"></span> ' : "") + frappe.utils.escape_html(v || ""); },
	},
	onload(listview) {
		listview.page.add_inner_button(__("Support Desk"), () => frappe.set_route("helpdesk-support"));
		listview.page.add_inner_button(__("Dashboard"), () => frappe.set_route("helpdesk-dashboard"));
	},
};
