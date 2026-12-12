"""v1.3: new help-button position / display options start with their defaults; button goes back to bottom right."""

import frappe

from fibersoft_helpdesk.install import apply_setting_defaults


def execute():
	frappe.reload_doc("helpdesk", "doctype", "helpdesk_settings")
	s = frappe.get_single("HelpDesk Settings")
	stored = set(frappe.db.sql_list("select field from `tabSingles` where doctype = 'HelpDesk Settings'"))
	skip = ("Table", "Table MultiSelect", "HTML", "Section Break", "Column Break", "Tab Break")
	for df in s.meta.fields:  # options that never had a value saved get their default (incl. switches that default on)
		if df.default is not None and df.fieldname not in stored and df.fieldtype not in skip:
			s.set(df.fieldname, df.default)
	if s.button_position not in (s.meta.get_field("button_position").options or "").split("\n"):
		s.button_position = "Bottom Right"
	apply_setting_defaults(s)
	s.flags.ignore_permissions = True
	s.save()
