# Copyright (c) 2026, Fibersoft and contributors

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import cint, now_datetime

from fibersoft_helpdesk import engine
from fibersoft_helpdesk.permissions import is_agent

FINAL = ("Resolved", "Closed")


class HelpDeskTicket(Document):
	def onload(self):
		self.set_onload("is_agent", is_agent())

	def validate(self):
		s = engine.settings()
		agent = is_agent()
		if self.is_new():
			self.opened_on = self.opened_on or now_datetime()
			if not agent:  # users raise tickets only for themselves and cannot pre-assign
				self.raised_by = frappe.session.user
				self.status, self.assigned_to = "Open", None
			self.raised_by = self.raised_by or frappe.session.user
			cat = frappe.db.get_value("HelpDesk Topic", self.category,
			                          ["default_team", "default_priority"], as_dict=True) if self.category else None
			if not self.team:
				self.team = (cat and cat.default_team) or s.default_team
			if cat and cat.default_priority and not self.flags.priority_set:
				if self.priority in (None, "", s.default_priority or "Medium"):
					self.priority = cat.default_priority
			self.priority = self.priority or s.default_priority or "Medium"
			engine.set_deadlines(self)
		else:
			self.track_status_change(s)
			if self.has_value_changed("priority"):
				engine.set_deadlines(self)
				self.add_system_note(_("Priority changed to {0}; targets recalculated").format(self.priority))
		if self.assigned_to and not is_agent(self.assigned_to):
			frappe.throw(_("{0} is not a Help Desk agent").format(self.assigned_to))
		self.sla_status = engine.sla_status(self)

	def track_status_change(self, s):
		if not self.has_value_changed("status"):
			return
		before = self.get_doc_before_save()
		old = before.status if before else None
		now = now_datetime()
		if old == "Waiting on User" and self.paused_on:  # resume the clock
			self.paused_minutes = cint(self.paused_minutes) + engine.minutes_between(self.paused_on, now)
			self.paused_on = None
			engine.set_deadlines(self)
		if self.status == "Waiting on User" and cint(s.pause_sla_on_waiting):
			self.paused_on = now
		if self.status in FINAL and old not in FINAL:
			self.resolved_on = self.resolved_on or now
			self.resolution_minutes = engine.minutes_between(self.opened_on, self.resolved_on) - cint(self.paused_minutes)
		if self.status == "Closed":
			self.closed_on = now
		if self.status not in FINAL and old in FINAL:  # reopened
			self.resolved_on = self.closed_on = None
			self.reopen_count = cint(self.reopen_count) + 1
		self.flags.status_changed_from = old

	def after_insert(self):
		agent = engine.pick_agent(self.team) if not self.assigned_to else None
		if agent:
			self.db_set("assigned_to", agent, update_modified=False)
			self.db_set("assigned_to_name", frappe.db.get_value("User", agent, "full_name"), update_modified=False)
		engine.sync_assignment(self, None)
		targets = [self.assigned_to] if self.assigned_to else engine.team_users(self.team)
		engine.notify(targets, _("New {0} ticket {1}: {2}").format(_(self.ticket_type), self.name, self.subject),
		              self.name, self.description, kind="agent_new")
		engine.publish(self)

	def on_update(self):
		if self.flags.in_insert:
			return
		before = self.get_doc_before_save()
		if before and before.assigned_to != self.assigned_to:
			engine.sync_assignment(self, before.assigned_to)
			if self.assigned_to:
				engine.notify([self.assigned_to], _("Ticket {0} assigned to you: {1}").format(self.name, self.subject), self.name,
				              kind="agent_assign")
		old = self.flags.status_changed_from
		if old is not None:
			if self.status in FINAL:
				engine.close_assignments(self)
			if self.status == "Resolved":
				engine.notify([self.raised_by], _("Your ticket {0} is resolved — please confirm and rate").format(self.name),
				              self.name, self.resolution_details, kind="user_status")
			elif self.status == "Waiting on User":
				engine.notify([self.raised_by], _("Support needs your reply on {0}").format(self.name), self.name,
				              kind="user_status")
			elif old in FINAL:
				engine.sync_assignment(self, None)
				engine.notify([self.assigned_to] if self.assigned_to else engine.team_users(self.team),
				              _("Ticket {0} was reopened").format(self.name), self.name, kind="agent_reply")
			if not self.flags.skip_status_note:
				self.add_system_note(_("Status changed from {0} to {1}").format(_(old), _(self.status)))
		engine.publish(self)

	def add_system_note(self, text):
		if self.is_new():
			return
		frappe.get_doc({"doctype": "HelpDesk Ticket Reply", "ticket": self.name, "reply_type": "System",
		                "sender": frappe.session.user, "is_agent": 1, "message": text}).insert(ignore_permissions=True)

	def on_trash(self):
		frappe.db.delete("HelpDesk Ticket Reply", {"ticket": self.name})
