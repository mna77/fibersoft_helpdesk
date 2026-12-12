"""APIs used by the floating help panel (every user) and shared by the agent workspace."""

import base64
import json
import re

import frappe
from frappe import _
from frappe.utils import add_days, cint, escape_html, getdate, now_datetime, nowdate, strip_html

from fibersoft_helpdesk import engine
from fibersoft_helpdesk.permissions import can_use_helpdesk, is_agent

MAX_FILE_MB = 10
CONFIG_FIELDS = (
	"button_icon", "button_logo", "button_label", "button_shape", "button_size", "button_position", "offset_x", "offset_y",
	"button_opacity", "show_badge", "pulse_on_unread", "show_tooltip", "keyboard_shortcut", "hide_on_routes",
	"allow_attachments", "max_attachment_mb", "allow_priority", "allow_reopen", "allow_rating", "show_kb",
	"theme_preset", "primary_color", "accent_color", "header_style", "font_family", "load_web_font", "corner_style",
	"panel_size", "density", "topic_style", "widget_title", "welcome_text", "show_welcome", "default_tab",
	"capture_context", "success_message", "default_priority", "realtime_toast", "play_sound", "sound",
	"desktop_notifications", "toast_seconds",
	"z_index", "panel_side", "show_on_mobile", "allow_drag", "remember_drag", "mobile_display", "mobile_breakpoint", "mobile_size",
	"mobile_offset", "entrance_animation", "show_delay", "hide_on_scroll", "user_can_dismiss", "show_on_routes",
)


def widget_config(user=None):
	"""Everything the help button and panel need, already resolved for this user."""
	s = engine.settings()
	user = user or frappe.session.user
	agent = is_agent(user)
	cfg = {f: s.get(f) for f in CONFIG_FIELDS}
	cfg.update({
		"enabled": bool(cint(s.enable_widget) and can_use_helpdesk(user) and not (agent and cint(s.hide_for_agents))),
		"allowed": can_use_helpdesk(user),
		"is_agent": agent,
		"unread": frappe.db.count("HelpDesk Ticket", {"raised_by": user, "user_unread": 1}),
		"agent_unread": frappe.db.count("HelpDesk Ticket", {"assigned_to": user, "agent_unread": 1,
		                                                      "status": ["in", engine.OPEN_STATUSES]}) if agent else 0,
	})
	return cfg


def require_access():
	if not can_use_helpdesk():
		frappe.throw(_("The help desk is not enabled for your account"), frappe.PermissionError)
LIST_FIELDS = ["name", "subject", "status", "priority", "ticket_type", "category", "creation", "modified",
               "last_reply_on", "user_unread", "agent_unread", "assigned_to_name", "raised_by", "raised_by_name",
               "sla_status", "rating", "replies"]


def boot_session(bootinfo):
	if frappe.session.user == "Guest" or not frappe.db.exists("DocType", "HelpDesk Settings"):
		return
	bootinfo.fibersoft_helpdesk = widget_config()


def get_ticket_doc(name, for_write=False):
	"""Ticket the current user may see: agents → any, users → their own."""
	doc = frappe.get_doc("HelpDesk Ticket", name)
	if not is_agent() and frappe.session.user not in (doc.raised_by, doc.owner):
		frappe.throw(_("You can only access your own tickets"), frappe.PermissionError)
	return doc


def text_to_html(text):
	text = (text or "").strip()
	if "<" in text and ">" in text:  # already HTML from a rich editor (sanitised on save)
		return text
	return "<p>" + escape_html(text).replace("\n\n", "</p><p>").replace("\n", "<br>") + "</p>"


# ---------------------------------------------------------------------------- help panel
@frappe.whitelist()
def get_config():
	return widget_config()


@frappe.whitelist()
def get_panel_data():
	require_access()
	s = engine.settings()
	user = frappe.session.user
	counts = dict(frappe.db.sql(
		"""select status, count(*) from `tabHelpDesk Ticket` where raised_by = %s group by status""", user))
	return {
		"title": s.widget_title, "welcome": s.welcome_text, "is_agent": is_agent(),
		"categories": frappe.get_all("HelpDesk Topic", filters={"is_active": 1},
		                             fields=["name", "icon", "color", "ticket_type", "description", "default_priority", "default_team"],
		                             order_by="category_name asc"),
		"counts": counts,
		"unread": frappe.db.count("HelpDesk Ticket", {"raised_by": user, "user_unread": 1}),
		"first_name": frappe.db.get_value("User", user, "first_name") or "",
		"typical_response": typical_response_minutes(),
		"targets": {r.priority: [r.response_hours, r.resolution_hours] for r in s.sla_rules or []},
		"default_team": s.default_team,
		"recent": frappe.get_all("HelpDesk Ticket", filters={"raised_by": user, "status": ["in", engine.OPEN_STATUSES]},
		                         fields=["name", "subject", "status", "modified", "user_unread", "assigned_to_name"],
		                         order_by="modified desc", limit=3, ignore_permissions=True),
	}


def typical_response_minutes():
	"""Median-like typical first-response time over the last 30 days (cached for 10 minutes)."""
	key = "fibersoft_hd_typical_response"
	cache = frappe.cache() if callable(frappe.cache) else frappe.cache  # works with both cache styles (v15 / v16)
	cached = cache.get_value(key)
	if cached is not None:
		return cached
	rows = frappe.db.sql_list(
		"""select response_minutes from `tabHelpDesk Ticket`
		where response_minutes is not null and opened_on >= %s order by response_minutes""",
		frappe.utils.add_days(frappe.utils.nowdate(), -30))
	value = cint(rows[len(rows) // 2]) if rows else None
	cache.set_value(key, value, expires_in_sec=600)
	return value


@frappe.whitelist()
def create_ticket(subject, description, ticket_type="Functional", category=None, priority=None, page_route=None,
                  reference_doctype=None, reference_name=None, client_info=None):
	require_access()
	if not cint(engine.settings().allow_priority) and not is_agent():
		priority = None
	if not (subject or "").strip() or not strip_html(description or "").strip():
		frappe.throw(_("Please enter a subject and describe your query"))
	if reference_doctype and not frappe.db.exists("DocType", reference_doctype):
		reference_doctype = reference_name = None
	if reference_doctype and reference_name and not frappe.db.exists(reference_doctype, reference_name):
		reference_name = None
	doc = frappe.get_doc({
		"doctype": "HelpDesk Ticket",
		"subject": subject.strip()[:140],
		"description": text_to_html(description),
		"ticket_type": ticket_type if ticket_type in ("Functional", "Technical") else "Functional",
		"category": category or None,
		"priority": priority or None,
		"page_route": (page_route or "")[:140],
		"reference_doctype": reference_doctype or None,
		"reference_name": reference_name or None,
		"client_info": (client_info or "")[:500],
		"via_widget": 1,
	})
	doc.flags.priority_set = bool(priority)
	doc.insert()
	return {"name": doc.name, "assigned_to_name": doc.assigned_to_name, "response_by": doc.response_by}


@frappe.whitelist()
def upload_attachment(ticket, filename, filedata):
	"""Attach a screenshot/file (base64) to a ticket the user can access. Returns the file URL."""
	doc = get_ticket_doc(ticket)
	s = engine.settings()
	if not cint(s.allow_attachments) and not is_agent():
		frappe.throw(_("Attachments are turned off"))
	limit = cint(s.max_attachment_mb) or MAX_FILE_MB
	if "," in filedata:
		filedata = filedata.split(",", 1)[1]
	content = base64.b64decode(filedata)
	if len(content) > limit * 1024 * 1024:
		frappe.throw(_("File is larger than {0} MB").format(limit))
	f = frappe.get_doc({"doctype": "File", "file_name": re.sub(r"[^\w.\- ]", "_", filename)[:120],
	                    "attached_to_doctype": "HelpDesk Ticket", "attached_to_name": doc.name,
	                    "is_private": 1, "content": content})
	f.insert(ignore_permissions=True)
	return {"file_url": f.file_url, "file_name": f.file_name}


@frappe.whitelist()
def get_my_tickets(status=None, search=None):
	filters = {"raised_by": frappe.session.user}
	if status == "Active":
		filters["status"] = ["in", engine.OPEN_STATUSES]
	elif status in ("Resolved", "Closed"):
		filters["status"] = status
	or_filters = None
	if search:
		or_filters = {"subject": ["like", f"%{search}%"], "name": ["like", f"%{search}%"]}
	return frappe.get_all("HelpDesk Ticket", filters=filters, or_filters=or_filters, fields=LIST_FIELDS,
	                      order_by="user_unread desc, modified desc", limit=100, ignore_permissions=True)


@frappe.whitelist()
def get_ticket(name):
	doc = get_ticket_doc(name)
	agent = is_agent()
	user = frappe.session.user
	replies = frappe.get_all("HelpDesk Ticket Reply", filters={"ticket": name},
	                         fields=["name", "reply_type", "sender", "sender_name", "is_agent", "message",
	                                 "attachments", "creation"], order_by="creation asc")
	if not agent:
		replies = [r for r in replies if r.reply_type != "Internal Note"]
	for r in replies:
		r.attachments = json.loads(r.attachments) if r.attachments else []
		r.mine = r.sender == user
	files = frappe.get_all("File", filters={"attached_to_doctype": "HelpDesk Ticket", "attached_to_name": name},
	                       fields=["file_name", "file_url", "creation"], order_by="creation asc")
	if user == doc.raised_by and doc.user_unread:
		doc.db_set("user_unread", 0, update_modified=False)
	if agent and user == doc.assigned_to and doc.agent_unread:
		doc.db_set("agent_unread", 0, update_modified=False)
	s = engine.settings()
	can_reopen = doc.status in ("Resolved", "Closed") and (agent or cint(s.allow_reopen)) and (
		agent or not doc.resolved_on or getdate(add_days(doc.resolved_on, cint(s.reopen_days) or 7)) >= getdate(nowdate()))
	data = doc.as_dict()
	for k in ("paused_on", "paused_minutes") if not agent else ():
		data.pop(k, None)
	if agent:
		data["requester"] = {
			"total": frappe.db.count("HelpDesk Ticket", {"raised_by": doc.raised_by}),
			"open": frappe.db.count("HelpDesk Ticket", {"raised_by": doc.raised_by, "status": ["in", engine.OPEN_STATUSES]}),
			"email": frappe.db.get_value("User", doc.raised_by, "email"),
			"others": frappe.get_all("HelpDesk Ticket", filters={"raised_by": doc.raised_by, "name": ["!=", doc.name]},
			                         fields=["name", "subject", "status", "modified"], order_by="modified desc", limit=5),
		}
	data.update({"replies": replies, "files": files, "is_agent": agent, "can_reopen": can_reopen,
	             "can_rate": bool(cint(s.allow_rating)),
	             "category_color": frappe.db.get_value("HelpDesk Topic", doc.category, "color") if doc.category else "",
	             "is_owner": user == doc.raised_by, "category_icon": frappe.db.get_value("HelpDesk Topic", doc.category, "icon") if doc.category else ""})
	return data


@frappe.whitelist()
def add_reply(ticket, message, internal=0, attachments=None, status=None):
	doc = get_ticket_doc(ticket)
	agent = is_agent()
	user = frappe.session.user
	internal = cint(internal) and agent
	if not strip_html(message or "").strip() and not attachments:
		frappe.throw(_("Write a message or attach a file"))
	s = engine.settings()
	if doc.status == "Closed" and not agent:
		if not doc.resolved_on or getdate(add_days(doc.resolved_on, cint(s.reopen_days) or 7)) < getdate(nowdate()):
			frappe.throw(_("This ticket is closed. Please raise a new ticket."))
	files = json.loads(attachments) if isinstance(attachments, str) and attachments else (attachments or [])
	from_team = agent and user != doc.raised_by
	reply = frappe.get_doc({
		"doctype": "HelpDesk Ticket Reply", "ticket": doc.name,
		"reply_type": "Internal Note" if internal else "Reply",
		"sender": user, "is_agent": 1 if from_team else 0,
		"message": text_to_html(message) if strip_html(message or "").strip() else "<p>" + _("Attachment") + "</p>",
		"attachments": json.dumps(files) if files else None,
	})
	reply.insert(ignore_permissions=True)

	now = now_datetime()
	if not internal:
		doc.last_reply_on, doc.last_reply_by = now, user
		doc.replies = cint(doc.replies) + 1
		if from_team:
			doc.user_unread, doc.agent_unread = 1, 0
			if not doc.first_responded_on:
				doc.first_responded_on = now
				doc.response_minutes = engine.minutes_between(doc.opened_on, now)
			if doc.status == "Open":
				doc.status = "In Progress"
		else:
			doc.agent_unread = 1
			if doc.status in ("Waiting on User", "Resolved", "Closed"):
				doc.status = "In Progress" if doc.status == "Waiting on User" else "Open"
	if agent and status and status in ("Open", "In Progress", "Waiting on User", "Resolved", "Closed"):
		doc.status = status
	doc.flags.skip_status_note = True
	doc.save(ignore_permissions=True)

	snippet = strip_html(message or "")[:140]
	if not internal:
		if from_team:
			engine.notify([doc.raised_by], _("{0} replied on {1}: {2}").format(
				frappe.utils.get_fullname(user), doc.name, snippet), doc.name, reply.message, kind="user_reply")
		else:
			engine.notify([doc.assigned_to] if doc.assigned_to else engine.team_users(doc.team),
			              _("{0} replied on {1}: {2}").format(frappe.utils.get_fullname(user), doc.name, snippet),
			              doc.name, reply.message, kind="agent_reply")
	return {"reply": reply.name, "status": doc.status}


@frappe.whitelist()
def user_action(ticket, action, rating=None, feedback=None):
	"""Raiser actions from the help panel: confirm/close, reopen, rate."""
	doc = get_ticket_doc(ticket)
	if frappe.session.user != doc.raised_by and not is_agent():
		frappe.throw(_("Only the person who raised the ticket can do this"), frappe.PermissionError)
	s = engine.settings()
	if action == "close":
		doc.status = "Closed"
	elif action == "reopen":
		if doc.status not in ("Resolved", "Closed"):
			frappe.throw(_("Ticket is already open"))
		if not is_agent() and not cint(s.allow_reopen):
			frappe.throw(_("Reopening is turned off. Please raise a new ticket."))
		if not is_agent() and doc.resolved_on and getdate(add_days(doc.resolved_on, cint(s.reopen_days) or 7)) < getdate(nowdate()):
			frappe.throw(_("The reopen period has passed. Please raise a new ticket."))
		doc.status = "Open"
	elif action == "rate":
		r = float(rating or 0)
		r = r / 5 if r > 1 else r  # accept 1–5 stars or 0–1
		if not 0 < r <= 1:
			frappe.throw(_("Choose a rating"))
		doc.rating = r
		doc.feedback = (feedback or "")[:1000]
		if doc.status == "Resolved":
			doc.status = "Closed"
		if doc.assigned_to:
			engine.notify([doc.assigned_to], _("{0} rated ticket {1}: {2} of 5").format(
				doc.raised_by_name or doc.raised_by, doc.name, round(r * 5)), doc.name, feedback, kind="agent_reply")
	else:
		frappe.throw(_("Unknown action"))
	doc.save(ignore_permissions=True)
	return doc.status


# ---------------------------------------------------------------------------- knowledge base
@frappe.whitelist()
def search_articles(text, limit=5):
	words = [w for w in re.findall(r"[\w']{3,}", (text or "").lower())][:8]
	if not words:
		return []
	cond, score, vals = [], [], {}
	for i, w in enumerate(words):
		vals[f"w{i}"] = f"%{w}%"
		cond.append(f"(title like %(w{i})s or keywords like %(w{i})s or content like %(w{i})s)")
		score.append(f"(case when title like %(w{i})s then 3 else 0 end) + (case when keywords like %(w{i})s then 2 else 0 end)"
		             f" + (case when content like %(w{i})s then 1 else 0 end)")
	rows = frappe.db.sql(
		f"""select name, title, category, views, ({' + '.join(score)}) as score
		from `tabHelpDesk Article` where published = 1 and ({' or '.join(cond)})
		order by score desc, helpful desc, views desc limit {cint(limit)}""", vals, as_dict=True)
	return rows


@frappe.whitelist()
def get_article(name):
	a = frappe.get_doc("HelpDesk Article", name)
	if not a.published and not is_agent():
		frappe.throw(_("Article not found"), frappe.DoesNotExistError)
	frappe.db.set_value("HelpDesk Article", name, "views", cint(a.views) + 1, update_modified=False)
	return {"name": a.name, "title": a.title, "content": a.content, "category": a.category}


@frappe.whitelist()
def article_feedback(name, helpful):
	field = "helpful" if cint(helpful) else "not_helpful"
	cur = cint(frappe.db.get_value("HelpDesk Article", {"name": name, "published": 1}, field))
	frappe.db.set_value("HelpDesk Article", name, field, cur + 1, update_modified=False)
	return True
