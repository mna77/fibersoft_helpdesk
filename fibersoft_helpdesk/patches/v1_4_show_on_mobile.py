"""v1.4: a clear "Show Help Button on Mobile" switch replaces the old "Hide" choice of On Small Screens."""

import frappe

DT = "HelpDesk Settings"


def execute():
	stored = set(frappe.db.sql_list("select field from `tabSingles` where doctype = %s", DT))
	if "show_on_mobile" not in stored:
		frappe.db.set_single_value(DT, "show_on_mobile", 1)
	if frappe.db.get_single_value(DT, "mobile_display") == "Hide":
		frappe.db.set_single_value(DT, "show_on_mobile", 0)
		frappe.db.set_single_value(DT, "mobile_display", "Bottom Right")
	frappe.cache.delete_key("bootinfo")
