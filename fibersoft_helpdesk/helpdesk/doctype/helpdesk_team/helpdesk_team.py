import frappe
from frappe import _
from frappe.model.document import Document

from fibersoft_helpdesk.permissions import is_agent


class HelpDeskTeam(Document):
	def validate(self):
		users = [m.user for m in self.members]
		if len(users) != len(set(users)):
			frappe.throw(_("An agent is listed twice"))
		for u in users:
			if not is_agent(u):
				user = frappe.get_doc("User", u)
				user.flags.ignore_permissions = True
				user.add_roles("HelpDesk Agent")
				frappe.msgprint(_("Role HelpDesk Agent given to {0}").format(u), alert=True)
