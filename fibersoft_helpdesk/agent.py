"""Agent workspace APIs: queues, updates, assignment, merge, canned replies, knowledge base, dashboard."""


import frappe
from frappe import _
from frappe.utils import add_days, cint, flt, getdate, now_datetime, nowdate, strip_html

from fibersoft_helpdesk import engine
from fibersoft_helpdesk.api import LIST_FIELDS
from fibersoft_helpdesk.permissions import is_agent

EDITABLE = ("status", "priority", "team", "assigned_to", "category", "ticket_type", "resolution_details", "subject")
VIEWS = ("mine", "unassigned", "open", "overdue", "waiting", "resolved", "all")


def require_agent():
	if not is_agent():
		frappe.throw(_("Only the support team can do this"), frappe.PermissionError)


def view_filters(view):
	user = frappe.session.user
	f = []
	if view == "mine":
		f = [["assigned_to", "=", user], ["status", "in", engine.OPEN_STATUSES]]
	elif view == "unassigned":
		f = [["assigned_to", "is", "not set"], ["status", "in", engine.OPEN_STATUSES]]
	elif view == "open":
		f = [["status", "in", engine.OPEN_STATUSES]]
	elif view == "overdue":
		f = [["sla_status", "=", "Breached"], ["status", "in", engine.OPEN_STATUSES]]
	elif view == "waiting":
		f = [["status", "=", "Waiting on User"]]
	elif view == "resolved":
		f = [["status", "in", ["Resolved", "Closed"]]]
	return f


@frappe.whitelist()
def get_queue(view="open", team=None, priority=None, ticket_type=None, agent=None, search=None, start=0, page_len=50):
	require_agent()
	filters = view_filters(view if view in VIEWS else "open")
	for field, val in (("team", team), ("priority", priority), ("ticket_type", ticket_type), ("assigned_to", agent)):
		if val:
			filters.append([field, "=", val])
	or_filters = None
	if search:
		or_filters = [["subject", "like", f"%{search}%"], ["name", "like", f"%{search}%"],
		              ["raised_by_name", "like", f"%{search}%"]]
	fields = LIST_FIELDS + ["team", "assigned_to", "response_by", "resolution_by", "first_responded_on", "opened_on"]
	rows = frappe.get_all("HelpDesk Ticket", filters=filters, or_filters=or_filters, fields=fields,
	                      order_by="modified desc", start=cint(start), page_length=cint(page_len) or 50)
	rank = {"Urgent": 0, "High": 1, "Medium": 2, "Low": 3}
	if view not in ("resolved", "all"):  # most urgent and unread first; stable within each group
		rows.sort(key=lambda r: (rank.get(r.priority, 4), -cint(r.agent_unread), 0 if r.sla_status == "Breached" else 1))
	counts = {v: frappe.db.count("HelpDesk Ticket", filters=view_filters(v)) for v in VIEWS if v != "all"}
	return {"tickets": rows, "counts": counts, "now": now_datetime()}


@frappe.whitelist()
def update_ticket(name, values):
	require_agent()
	values = frappe.parse_json(values) or {}
	doc = frappe.get_doc("HelpDesk Ticket", name)
	for k, v in values.items():
		if k not in EDITABLE:
			frappe.throw(_("Field {0} cannot be changed here").format(k))
		doc.set(k, v or None if k in ("team", "assigned_to", "category") else v)
	doc.save()
	return {"status": doc.status, "assigned_to": doc.assigned_to, "sla_status": doc.sla_status}


@frappe.whitelist()
def assign_to_me(name):
	return update_ticket(name, {"assigned_to": frappe.session.user})


@frappe.whitelist()
def bulk_update(names, values):
	require_agent()
	names = frappe.parse_json(names) or []
	done = 0
	for n in names:
		update_ticket(n, values)
		done += 1
	return done


@frappe.whitelist()
def get_agents():
	require_agent()
	users = set(frappe.get_all("Has Role", filters={"role": ["in", ["HelpDesk Agent", "HelpDesk Manager"]],
	                                                  "parenttype": "User"}, pluck="parent"))
	users |= set(frappe.get_all("HelpDesk Team Member", pluck="user"))
	users.add("Administrator")
	rows = frappe.get_all("User", filters={"name": ["in", list(users)], "enabled": 1}, fields=["name", "full_name"])
	return sorted(rows, key=lambda r: (r.full_name or r.name).lower())


@frappe.whitelist()
def get_canned_responses(ticket):
	require_agent()
	doc = frappe.get_doc("HelpDesk Ticket", ticket)
	data = {"user_name": doc.raised_by_name or doc.raised_by, "ticket": doc.name, "subject": doc.subject,
	        "agent_name": frappe.utils.get_fullname(frappe.session.user)}
	out = []
	for r in frappe.get_all("HelpDesk Canned Response", fields=["title", "category", "response"], order_by="title"):
		text = r.response or ""
		for k, v in data.items():
			text = text.replace("{" + k + "}", frappe.utils.escape_html(v or ""))
		out.append({"title": r.title, "category": r.category, "response": text,
		            "match": 1 if r.category and r.category == doc.category else 0})
	return sorted(out, key=lambda r: -r["match"])


@frappe.whitelist()
def merge_ticket(source, target):
	"""Move the conversation of a duplicate into the main ticket and close the duplicate."""
	require_agent()
	if source == target:
		frappe.throw(_("Choose a different ticket to merge into"))
	src = frappe.get_doc("HelpDesk Ticket", source)
	tgt = frappe.get_doc("HelpDesk Ticket", target)
	if tgt.merged_into:
		frappe.throw(_("{0} is itself merged into {1}").format(target, tgt.merged_into))
	frappe.db.sql("update `tabHelpDesk Ticket Reply` set ticket = %s where ticket = %s", (target, source))
	frappe.db.sql("""update `tabFile` set attached_to_name = %s
		where attached_to_doctype = 'HelpDesk Ticket' and attached_to_name = %s""", (target, source))
	frappe.get_doc({"doctype": "HelpDesk Ticket Reply", "ticket": target, "reply_type": "System", "is_agent": 1,
	                "sender": frappe.session.user,
	                "message": _("Ticket {0} from {1} was merged into this ticket: {2}<br>{3}").format(
		                src.name, src.raised_by_name or src.raised_by, frappe.utils.escape_html(src.subject),
		                src.description or "")}).insert(ignore_permissions=True)
	src.merged_into = target
	src.status = "Closed"
	src.flags.skip_status_note = True
	src.save()
	tgt.replies = frappe.db.count("HelpDesk Ticket Reply", {"ticket": target, "reply_type": "Reply"})
	tgt.save()
	if src.raised_by != tgt.raised_by:
		engine.notify([src.raised_by], _("Your ticket {0} is being handled together with {1}").format(src.name, target), target,
		              kind="user_status")
	return target


@frappe.whitelist()
def make_article(ticket):
	"""Draft a knowledge-base article from a solved ticket."""
	require_agent()
	doc = frappe.get_doc("HelpDesk Ticket", ticket)
	if doc.kb_article and frappe.db.exists("HelpDesk Article", doc.kb_article):
		return doc.kb_article
	solution = doc.resolution_details
	if not strip_html(solution or "").strip():
		last = frappe.get_all("HelpDesk Ticket Reply", filters={"ticket": ticket, "reply_type": "Reply", "is_agent": 1},
		                      fields=["message"], order_by="creation desc", limit=1)
		solution = last[0].message if last else ""
	art = frappe.get_doc({"doctype": "HelpDesk Article", "title": doc.subject, "category": doc.category,
	                      "published": 0, "source_ticket": doc.name,
	                      "content": f"<h4>{_('Question')}</h4>{doc.description or ''}<h4>{_('Answer')}</h4>{solution or ''}"})
	art.insert(ignore_permissions=True)
	doc.db_set("kb_article", art.name)
	return art.name


# ---------------------------------------------------------------------------- dashboard
def _range(period, from_date=None, to_date=None):
	today = getdate(nowdate())
	if period == "Custom" and from_date and to_date:
		return getdate(from_date), getdate(to_date)
	days = {"Today": 0, "Last 7 Days": 6, "Last 30 Days": 29, "Last 90 Days": 89, "This Year": (today - getdate(f"{today.year}-01-01")).days}
	return add_days(today, -days.get(period, 29)), today


@frappe.whitelist()
def get_dashboard(period="Last 30 Days", from_date=None, to_date=None, team=None):
	require_agent()
	f, t = _range(period, from_date, to_date)
	span = (t - f).days + 1
	pf, pt = add_days(f, -span), add_days(f, -1)
	cond = " and team = %(team)s" if team else ""
	args = {"f": f, "t": add_days(t, 1), "pf": pf, "pt": add_days(pt, 1), "team": team, "open": engine.OPEN_STATUSES}

	def stats(a, b):
		return frappe.db.sql(f"""select count(*) as created,
			count(case when status in ('Resolved','Closed') then 1 end) as solved,
			avg(response_minutes) as avg_response, avg(case when resolution_minutes > 0 then resolution_minutes end) as avg_resolution,
			count(case when sla_status = 'Breached' then 1 end) as breached,
			count(case when sla_status in ('Met','Breached') then 1 end) as measured,
			avg(case when rating > 0 then rating end) as rating, count(case when rating > 0 then 1 end) as rated,
			count(case when reopen_count > 0 then 1 end) as reopened
			from `tabHelpDesk Ticket` where opened_on >= %({a})s and opened_on < %({b})s and merged_into is null {cond}""",
		                     args, as_dict=True)[0]

	cur, prev = stats("f", "t"), stats("pf", "pt")
	live = frappe.db.sql(f"""select count(*) as open,
		count(case when sla_status = 'Breached' then 1 end) as overdue,
		count(case when assigned_to is null or assigned_to = '' then 1 end) as unassigned,
		count(case when status = 'Waiting on User' then 1 end) as waiting,
		count(case when priority in ('Urgent','High') then 1 end) as high,
		count(case when agent_unread = 1 then 1 end) as unread
		from `tabHelpDesk Ticket` where status in %(open)s {cond}""", args, as_dict=True)[0]

	def trend(c, p):
		return None if not flt(p) else flt((flt(c) - flt(p)) / flt(p) * 100, 1)

	sla_met = flt((cint(cur.measured) - cint(cur.breached)) / cint(cur.measured) * 100, 1) if cint(cur.measured) else None
	kpis = {
		"open": dict(live), "created": cint(cur.created), "created_trend": trend(cur.created, prev.created),
		"solved": cint(cur.solved), "solved_trend": trend(cur.solved, prev.solved),
		"avg_response": flt(cur.avg_response, 0), "avg_response_prev": flt(prev.avg_response, 0),
		"avg_resolution": flt(cur.avg_resolution, 0), "avg_resolution_prev": flt(prev.avg_resolution, 0),
		"sla_met": sla_met, "breached": cint(cur.breached),
		"rating": flt(flt(cur.rating) * 5, 1), "rated": cint(cur.rated), "reopened": cint(cur.reopened),
	}
	daily = {str(add_days(f, i)): {"created": 0, "solved": 0} for i in range(span)} if span <= 120 else {}
	if daily:
		for r in frappe.db.sql(f"""select date(opened_on) as d, count(*) from `tabHelpDesk Ticket`
			where opened_on >= %(f)s and opened_on < %(t)s {cond} group by d""", args):
			if str(r[0]) in daily:
				daily[str(r[0])]["created"] = r[1]
		for r in frappe.db.sql(f"""select date(resolved_on) as d, count(*) from `tabHelpDesk Ticket`
			where resolved_on >= %(f)s and resolved_on < %(t)s {cond} group by d""", args):
			if str(r[0]) in daily:
				daily[str(r[0])]["solved"] = r[1]

	def group(field):
		return frappe.db.sql(f"""select ifnull({field}, 'Not set') as label, count(*) as total,
			count(case when status in %(open)s then 1 end) as open
			from `tabHelpDesk Ticket` where opened_on >= %(f)s and opened_on < %(t)s {cond}
			group by {field} order by total desc limit 12""", args, as_dict=True)

	agents = frappe.db.sql(f"""select assigned_to as agent, max(assigned_to_name) as name,
		count(case when status in %(open)s then 1 end) as open,
		count(case when status in ('Resolved','Closed') and resolved_on >= %(f)s and resolved_on < %(t)s then 1 end) as solved,
		avg(case when resolved_on >= %(f)s then response_minutes end) as avg_response,
		avg(case when resolved_on >= %(f)s and resolution_minutes > 0 then resolution_minutes end) as avg_resolution,
		count(case when sla_status = 'Breached' and status in %(open)s then 1 end) as overdue,
		avg(case when rating > 0 then rating end) * 5 as rating
		from `tabHelpDesk Ticket` where assigned_to is not null and assigned_to != '' {cond}
		group by assigned_to order by open desc""", args, as_dict=True)
	urgent = frappe.get_all("HelpDesk Ticket", filters={"status": ["in", engine.OPEN_STATUSES],
	                        **({"team": team} if team else {})},
	                        or_filters={"sla_status": "Breached", "priority": ["in", ["Urgent", "High"]]},
	                        fields=["name", "subject", "priority", "status", "sla_status", "raised_by_name",
	                                "assigned_to_name", "resolution_by", "response_by", "first_responded_on"],
	                        order_by="resolution_by asc", limit=15)
	low_rated = frappe.get_all("HelpDesk Ticket", filters=[["rating", ">", 0], ["rating", "<=", 0.6]],
	                           fields=["name", "subject", "rating", "feedback", "assigned_to_name"],
	                           order_by="modified desc", limit=8)
	return {"from_date": str(f), "to_date": str(t), "kpis": kpis,
	        "daily": [dict(v, date=k) for k, v in daily.items()],
	        "by_type": group("ticket_type"), "by_category": group("category"), "by_priority": group("priority"),
	        "by_status": group("status"), "agents": agents, "urgent": urgent, "low_rated": low_rated,
	        "now": now_datetime()}


@frappe.whitelist()
@frappe.validate_and_sanitize_search_inputs
def agent_query(doctype, txt, searchfield, start, page_len, filters):
	"""Link search for 'Assigned To': only enabled Help Desk agents."""
	rows = [a for a in get_agents() if not txt or txt.lower() in (a.name + " " + (a.full_name or "")).lower()]
	return [(a.name, a.full_name) for a in rows[cint(start): cint(start) + cint(page_len)]]
