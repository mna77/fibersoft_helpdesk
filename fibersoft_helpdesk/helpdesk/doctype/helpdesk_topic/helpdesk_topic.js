frappe.ui.form.on("HelpDesk Topic", {
	refresh: (frm) => frm.trigger("icon_preview"),
	icon: (frm) => frm.trigger("icon_preview"),
	color: (frm) => frm.trigger("icon_preview"),
	icon_preview(frm) {
		const HD = fibersoft_helpdesk;
		frm.dashboard.clear_headline();
		frm.dashboard.set_headline(`<span style="display:inline-flex;align-items:center;gap:8px">${HD.cat_icon(frm.doc.icon, frm.doc.color, 16)} ${__("Preview")}: <b>${HD.esc(frm.doc.category_name || "")}</b></span>`);
	},
});
