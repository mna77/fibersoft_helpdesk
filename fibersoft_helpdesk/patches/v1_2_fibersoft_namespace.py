"""v1.2: move every record of this app into the unique "Fibersoft Help Desk" namespace so nothing can clash
with other apps on the site. Renames in place, so tickets, replies, settings, teams and articles are kept."""

import frappe

APP = "fibersoft_helpdesk"
OLD_MODULE, NEW_MODULE = "Help Desk", "Fibersoft Help Desk"
DOCTYPES = {
	"Help Desk Ticket": "Fibersoft Help Desk Ticket",
	"Help Desk Ticket Reply": "Fibersoft Help Desk Ticket Reply",
	"Help Desk Team": "Fibersoft Help Desk Team",
	"Help Desk Team Member": "Fibersoft Help Desk Team Member",
	"Help Desk Category": "Fibersoft Help Desk Topic",
	"Help Desk Settings": "Fibersoft Help Desk Settings",
	"Help Desk SLA Rule": "Fibersoft Help Desk Response Target",
	"Help Desk Settings Role": "Fibersoft Help Desk Allowed Role",
	"Help Desk Settings User": "Fibersoft Help Desk Excluded User",
	"Help Desk Canned Response": "Fibersoft Help Desk Canned Response",
	"Help Desk Article": "Fibersoft Help Desk Article",
}
ROLES = {"Help Desk Agent": "Fibersoft Help Desk Agent", "Help Desk Manager": "Fibersoft Help Desk Manager"}
OLD_PAGES = ("support-desk", "helpdesk-dashboard")
OLD_REPORTS = ("Help Desk Ticket Register", "Help Desk Agent Performance", "Help Desk Target Compliance")


def execute():
	# only touch records that this app created (module "Help Desk" registered to fibersoft_helpdesk)
	if frappe.db.get_value("Module Def", OLD_MODULE, "app_name") != APP:
		return
	# a genuine v1.0 / v1.1 site still has the original ticket table (v1.4+ uses "HelpDesk …" and module "Help Desk")
	if not frappe.db.exists("DocType", "Help Desk Ticket"):
		return
	for old, new in DOCTYPES.items():
		if frappe.db.exists("DocType", old) and not frappe.db.exists("DocType", new) \
				and frappe.db.get_value("DocType", old, "module") == OLD_MODULE:
			frappe.rename_doc("DocType", old, new, force=True, show_alert=False)
	# child rows of a single DocType carry the DocType name as their parent; renaming does not update them
	for old, new in DOCTYPES.items():
		if frappe.db.get_value("DocType", new, "issingle"):
			for df in frappe.get_meta(new).get_table_fields():
				frappe.db.sql(f"update `tab{df.options}` set parent = %s where parenttype = %s and parent = %s", (new, new, old))
	for old, new in ROLES.items():
		if frappe.db.exists("Role", old) and not frappe.db.exists("Role", new):
			frappe.rename_doc("Role", old, new, force=True, show_alert=False)
	for page in OLD_PAGES:
		if frappe.db.get_value("Page", page, "module") == OLD_MODULE:
			frappe.delete_doc("Page", page, force=True, ignore_permissions=True)
	for report in OLD_REPORTS:
		if frappe.db.get_value("Report", report, "module") == OLD_MODULE:
			frappe.delete_doc("Report", report, force=True, ignore_permissions=True)
	if frappe.db.get_value("Workspace", OLD_MODULE, "module") == OLD_MODULE:
		frappe.delete_doc("Workspace", OLD_MODULE, force=True, ignore_permissions=True)
	if not frappe.db.exists("Module Def", NEW_MODULE):
		frappe.rename_doc("Module Def", OLD_MODULE, NEW_MODULE, force=True, show_alert=False)
	else:
		for dt in ("DocType", "Page", "Report", "Workspace"):
			frappe.db.sql(f"update `tab{dt}` set module = %s where module = %s", (NEW_MODULE, OLD_MODULE))
		frappe.delete_doc("Module Def", OLD_MODULE, force=True, ignore_permissions=True)
	frappe.clear_cache()
