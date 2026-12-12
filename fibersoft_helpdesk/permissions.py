"""Row-level access: users see only their own tickets; agents and managers see everything."""

import frappe

AGENT_ROLES = ("HelpDesk Agent", "HelpDesk Manager", "System Manager")


def is_agent(user=None):
	user = user or frappe.session.user
	if user == "Administrator":
		return True
	return bool(set(frappe.get_roles(user)) & set(AGENT_ROLES))


def is_manager(user=None):
	user = user or frappe.session.user
	return user == "Administrator" or bool({"HelpDesk Manager", "System Manager"} & set(frappe.get_roles(user)))


def ticket_query(user=None):
	user = user or frappe.session.user
	if is_agent(user):
		return ""
	u = frappe.db.escape(user)
	return f"(`tabHelpDesk Ticket`.raised_by = {u} or `tabHelpDesk Ticket`.owner = {u})"


def ticket_has_permission(doc, ptype=None, user=None, *args, **kwargs):
	user = user or frappe.session.user
	if is_agent(user):
		return True
	if ptype in ("create",) or doc.is_new():
		return True
	own = user in (doc.raised_by, doc.owner)
	if ptype in ("read", "print", "email", "share", "report", "export", None):
		return own
	return False  # users act through the help panel APIs, never edit the record directly


def article_query(user=None):
	if is_agent(user):
		return ""
	return "`tabHelpDesk Article`.published = 1"


def article_has_permission(doc, ptype=None, user=None, *args, **kwargs):
	if is_agent(user):
		return True
	return bool(doc.published) and ptype in ("read", "print", None)


def can_use_helpdesk(user=None):
	"""Visibility rules from HelpDesk Settings › User Access. Agents can always use it."""
	user = user or frappe.session.user
	if user == "Guest":
		return False
	if is_agent(user):
		return True
	s = frappe.get_cached_doc("HelpDesk Settings")
	if user in {r.user for r in s.excluded_users or []}:
		return False
	selected = {r.role for r in s.roles or []}
	roles = set(frappe.get_roles(user))
	if s.visibility == "Only Selected Roles":
		return bool(roles & selected)
	if s.visibility == "Everyone Except Selected Roles":
		return not (roles & selected)
	return True
