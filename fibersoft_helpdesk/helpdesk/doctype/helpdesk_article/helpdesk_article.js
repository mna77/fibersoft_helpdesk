frappe.ui.form.on("HelpDesk Article", {
	refresh(frm) {
		const I = fibersoft_helpdesk.icon;
		if (frm.doc.source_ticket) frm.add_custom_button(__("Source Ticket"), () => frappe.set_route("Form", "HelpDesk Ticket", frm.doc.source_ticket));
		if (!frm.is_new()) {
			frm.dashboard.set_headline(`<span style="display:inline-flex;gap:14px;align-items:center">${I("monitor", 14)} ${frm.doc.views || 0} ${__("views")}
				${I("thumbs-up", 14)} ${frm.doc.helpful || 0} ${I("thumbs-down", 14)} ${frm.doc.not_helpful || 0}</span>`);
		}
	},
});
