import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt


class HelpDeskSettings(Document):
	def validate(self):
		seen = set()
		for r in self.sla_rules:
			if r.priority in seen:
				frappe.throw(_("Priority {0} has more than one target row").format(r.priority))
			seen.add(r.priority)
			if flt(r.response_hours) <= 0 or flt(r.resolution_hours) < flt(r.response_hours):
				frappe.throw(_("Row {0}: resolution time must be at least the first-response time and above zero").format(r.idx))

	def on_update(self):
		frappe.clear_document_cache("HelpDesk Settings", "HelpDesk Settings")
		# the button settings travel in each user's cached boot data: drop it so every user gets the new look on next load
		cache = frappe.cache() if callable(frappe.cache) else frappe.cache
		cache.delete_key("bootinfo")
		frappe.publish_realtime("fibersoft_hd_settings", {"modified": str(self.modified)}, after_commit=True)
