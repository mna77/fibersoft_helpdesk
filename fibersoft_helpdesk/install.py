import frappe

ROLES = ("HelpDesk Agent", "HelpDesk Manager")
CATEGORIES = [
	("How do I…", "lightbulb", "#F59E0B", "Functional", "Questions about using a screen or process"),
	("Sales & Invoicing", "receipt", "#3B82F6", "Both", "Quotations, orders, invoices, receipts"),
	("Purchase & Payables", "shopping-cart", "#8B5CF6", "Both", "Purchase orders, bills, supplier payments"),
	("Stock & Warehouse", "package", "#F97316", "Both", "Items, stock entries, warehouses, BOM"),
	("Accounts & Finance", "wallet", "#10B981", "Both", "Ledgers, journal entries, bank, taxes"),
	("HR & Payroll", "users", "#EC4899", "Both", "Employees, attendance, salary"),
	("Reports & Dashboards", "bar-chart", "#14B8A6", "Both", "Report figures, filters, exports"),
	("Error / Bug", "bug", "#EF4444", "Technical", "Error messages, something not working"),
	("Access & Permissions", "shield", "#64748B", "Technical", "Login, roles, cannot see a document"),
	("Printing & Email", "printer", "#0EA5E9", "Technical", "Print formats, PDFs, email not sending"),
	("New Requirement", "sparkles", "#A855F7", "Functional", "Request a new report, field or feature"),
]
SLA = [("Urgent", 1, 8), ("High", 4, 24), ("Medium", 8, 48), ("Low", 24, 120)]


def after_install():
	frappe.clear_cache()  # make freshly-synced DocTypes resolvable to this app's modules
	create_roles()
	setup_defaults()


def after_migrate():
	create_roles()


def create_roles():
	for r in ROLES:
		if not frappe.db.exists("Role", r):
			frappe.get_doc({"doctype": "Role", "role_name": r, "desk_access": 1}).insert(ignore_permissions=True)


@frappe.whitelist()
def setup_defaults():
	frappe.only_for(("System Manager", "HelpDesk Manager"))
	create_roles()
	for team, desc in (("Functional Support", "How-to questions, processes and training"),
	                   ("Technical Support", "Errors, bugs, permissions, printing and integrations")):
		if not frappe.db.exists("HelpDesk Team", team):
			t = frappe.get_doc({"doctype": "HelpDesk Team", "team_name": team, "description": desc,
			                    "members": [{"user": "Administrator", "is_lead": 1}]})
			t.insert(ignore_permissions=True)
	for name, icon, color, typ, desc in CATEGORIES:
		if not frappe.db.exists("HelpDesk Topic", name):
			team = "Technical Support" if typ == "Technical" else "Functional Support"
			frappe.get_doc({"doctype": "HelpDesk Topic", "category_name": name, "icon": icon, "color": color,
			                "ticket_type": typ,
			                "default_team": team, "description": desc,
			                "default_priority": "High" if name == "Error / Bug" else ""}).insert(ignore_permissions=True)
	s = frappe.get_single("HelpDesk Settings")
	apply_setting_defaults(s)
	if not s.sla_rules:
		for p, resp, res in SLA:
			s.append("sla_rules", {"priority": p, "response_hours": resp, "resolution_hours": res})
	s.default_team = s.default_team or "Functional Support"
	s.flags.ignore_permissions = True
	s.save()
	if not frappe.db.exists("HelpDesk Canned Response", "Thanks - looking into it"):
		for title, body in (
			("Thanks - looking into it", "<p>Dear {user_name},</p><p>Thank you for reporting this. We are looking into ticket {ticket} and will update you shortly.</p><p>{agent_name}</p>"),
			("Need more details", "<p>Dear {user_name},</p><p>Could you please share a screenshot and the exact steps you followed, so we can reproduce the issue?</p>"),
			("Resolved - please confirm", "<p>Dear {user_name},</p><p>The issue in {ticket} has been fixed. Please check and confirm. You can reopen the ticket if anything is still not right.</p>"),
		):
			frappe.get_doc({"doctype": "HelpDesk Canned Response", "title": title, "response": body}).insert(ignore_permissions=True)
	frappe.db.commit()
	return "ok"


def apply_setting_defaults(s):
	"""Give every empty setting its default (new options added by an upgrade start sensibly)."""
	for df in s.meta.fields:
		if df.default is not None and df.fieldtype not in ("Table", "Table MultiSelect", "HTML", "Section Break",
		                                                    "Column Break", "Tab Break") and s.get(df.fieldname) in (None, ""):
			s.set(df.fieldname, df.default)
