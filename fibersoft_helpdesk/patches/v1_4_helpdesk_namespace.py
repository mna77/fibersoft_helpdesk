"""v1.4: the app is called HelpDesk and no record name carries "Fibersoft" any more.
Renames in place (DocTypes, roles, module), so tickets, replies, settings, teams, articles, assignments,
attachments and notifications are kept. Old pages / reports / workspace are removed; the new ones are synced."""

import frappe

APP = "fibersoft_helpdesk"
OLD_MODULE, NEW_MODULE = "Fibersoft Help Desk", "HelpDesk"
NOUNS = ("Ticket", "Ticket Reply", "Team", "Team Member", "Topic", "Settings", "Response Target",
	"Allowed Role", "Excluded User", "Canned Response", "Article")
DOCTYPES = {f"Fibersoft Help Desk {n}": f"HelpDesk {n}" for n in NOUNS}
ROLES = {"Fibersoft Help Desk Agent": "HelpDesk Agent", "Fibersoft Help Desk Manager": "HelpDesk Manager"}
OLD_PAGES = ("fibersoft-support-desk", "fibersoft-helpdesk-dashboard")
OLD_REPORTS = ("Fibersoft Help Desk Ticket Register", "Fibersoft Help Desk Agent Performance", "Fibersoft Help Desk Target Compliance")


def execute():
	# only touch records this app created
	if frappe.db.get_value("Module Def", OLD_MODULE, "app_name") != APP:
		return rename_module("Help Desk")  # an early v1.4 build named the module "Help Desk"
	for old, new in DOCTYPES.items():
		if frappe.db.exists("DocType", old) and not frappe.db.exists("DocType", new) \
				and frappe.db.get_value("DocType", old, "module") == OLD_MODULE:
			frappe.rename_doc("DocType", old, new, force=True, show_alert=False)
	# child rows of a single DocType carry the DocType name as their parent; renaming does not update them
	for old, new in DOCTYPES.items():
		if frappe.db.exists("DocType", new) and frappe.db.get_value("DocType", new, "issingle"):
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


def rename_module(old):
	if frappe.db.get_value("Module Def", old, "app_name") != APP or not frappe.db.exists("DocType", "HelpDesk Ticket"):
		return
	if frappe.db.get_value("DocType", "HelpDesk Ticket", "module") != old:
		return
	if not frappe.db.exists("Module Def", NEW_MODULE):
		frappe.rename_doc("Module Def", old, NEW_MODULE, force=True, show_alert=False)
	else:
		for dt in ("DocType", "Page", "Report", "Workspace"):
			frappe.db.sql(f"update `tab{dt}` set module = %s where module = %s", (NEW_MODULE, old))
		frappe.delete_doc("Module Def", old, force=True, ignore_permissions=True)
	frappe.clear_cache()
