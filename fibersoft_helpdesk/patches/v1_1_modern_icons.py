"""v1.1: defaults for the new settings and line icons instead of emoji on topics."""

import frappe

from fibersoft_helpdesk.install import CATEGORIES, apply_setting_defaults

EMOJI = {"💡": "lightbulb", "🧾": "receipt", "🛒": "shopping-cart", "📦": "package", "💰": "wallet", "👥": "users",
         "📊": "bar-chart", "🐞": "bug", "🔐": "shield", "🖨": "printer", "✨": "sparkles"}


def execute():
	frappe.reload_doc("helpdesk", "doctype", "helpdesk_settings")
	frappe.reload_doc("helpdesk", "doctype", "helpdesk_topic")
	s = frappe.get_single("HelpDesk Settings")
	stored = set(frappe.db.sql_list("select field from `tabSingles` where doctype = 'HelpDesk Settings'"))
	for df in s.meta.fields:  # options that never had a value saved get their default (incl. switches that default on)
		if df.default is not None and df.fieldname not in stored and df.fieldtype not in ("Table", "Table MultiSelect"):
			s.set(df.fieldname, df.default)
	apply_setting_defaults(s)
	s.flags.ignore_permissions = True
	s.save()
	defaults = {c[0]: (c[1], c[2]) for c in CATEGORIES}
	icons = set(frappe.get_meta("HelpDesk Topic").get_field("icon").options.split("\\n"))
	for c in frappe.get_all("HelpDesk Topic", fields=["name", "icon", "color"]):
		icon = c.icon if c.icon in icons else EMOJI.get((c.icon or "").strip(), (defaults.get(c.name) or ("tag",))[0])
		color = c.color or (defaults.get(c.name) or (None, "#64748B"))[1]
		frappe.db.set_value("HelpDesk Topic", c.name, {"icon": icon, "color": color}, update_modified=False)
