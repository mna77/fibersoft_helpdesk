// Support Desk — agent workspace: queues, ticket pane with replies/notes/canned answers, kanban board.
const HDA = "fibersoft_helpdesk.agent.";
const HDU = "fibersoft_helpdesk.api.";

frappe.pages["helpdesk-support"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("Support Desk"), single_column: true });
	wrapper.desk = new SupportDesk(page);
};
frappe.pages["helpdesk-support"].on_page_show = (wrapper) => {
	const opts = frappe.route_options || {};
	frappe.route_options = null;
	const d = wrapper.desk;
	if (!d) return;
	if (opts.ticket) { d.selected = opts.ticket; d.mode = "list"; d.view = "all"; }
	if (opts.view) { d.view = opts.view; d.mode = "list"; }
	d.load();
};

class SupportDesk {
	constructor(page) {
		this.page = page;
		this.view = "mine";
		this.mode = "list";
		this.filters = {};
		this.checked = new Set();
		this.drafts = {};
		this.HD = fibersoft_helpdesk;
		this.HD.apply_theme && this.HD.apply_theme();
		this.make();
		frappe.realtime.on("fibersoft_hd_queue", (d) => {
			clearTimeout(this._rt);
			this._rt = setTimeout(() => { this.load(true); if (d.name === this.selected) this.open(d.name, true); }, 600);
		});
	}

	make() {
		const I = this.HD.icon;
		this.page.set_primary_action(__("New Ticket"), () => frappe.new_doc("HelpDesk Ticket"), "add");
		this.page.add_inner_button(__("Dashboard"), () => frappe.set_route("helpdesk-dashboard"));
		this.page.add_inner_button(__("Knowledge Base"), () => frappe.set_route("List", "HelpDesk Article"));
		this.page.add_menu_item(__("Settings"), () => frappe.set_route("Form", "HelpDesk Settings"));
		this.page.add_menu_item(__("Teams"), () => frappe.set_route("List", "HelpDesk Team"));
		this.page.add_menu_item(__("Canned Responses"), () => frappe.set_route("List", "HelpDesk Canned Response"));
		this.$el = $(`<div class="fhd-page">
			<div class="fhd-toolbar">
				<div class="fhd-seg"><button data-mode="list">${I("list", 14)}${__("Queue")}</button><button data-mode="board">${I("columns", 14)}${__("Board")}</button></div>
				<span class="fhd-hint fhd-bulkinfo"></span><span style="flex:1"></span>
				<select class="fhd-select fhd-bulk" style="display:none"><option value="">${__("Bulk action…")}</option><option value="me">${__("Assign to me")}</option>
					<option value="In Progress">${__("Mark In Progress")}</option><option value="Resolved">${__("Mark Resolved")}</option><option value="Closed">${__("Close")}</option></select>
				<button class="fhd-btn sm fhd-refresh" title="${__("Refresh")}">${I("refresh", 14)}</button>
			</div><div class="fhd-main"></div></div>`).appendTo(this.page.main);
		this.$el.on("click", "[data-mode]", (e) => { this.mode = $(e.currentTarget).data("mode"); this.load(); });
		this.$el.on("click", ".fhd-refresh", () => this.load());
		this.$el.on("change", ".fhd-bulk", (e) => this.bulk(e.target.value));
		frappe.call(HDA + "get_agents").then((r) => (this.agents = r.message || []));
		frappe.db.get_list("HelpDesk Team", { fields: ["name"], limit: 100 }).then((r) => (this.teams = r.map((x) => x.name)));
		this.HD.ask_desktop_permission && this.HD.ask_desktop_permission(this.$el);
		this.page.add_menu_item(__("Keyboard Shortcuts"), () => this.show_shortcuts());
		$(document).on("keydown.fhddesk", (e) => this.on_key(e));
	}

	on_key(e) {
		if ($(e.target).is("input, textarea, select, [contenteditable]")) return;   // typing (incl. the search bar) is never ours
		let here = "";
		try { here = (window.fibersoft_helpdesk && fibersoft_helpdesk.route_str ? fibersoft_helpdesk.route_str() : window.location.pathname) || ""; } catch (err) { return; }
		if (!here.includes("helpdesk-support")) return;
		if ($(e.target).is("input, textarea, select, [contenteditable]") || $(".modal.show").length || e.ctrlKey || e.metaKey || e.altKey) return;
		const rows = (this.data && this.data.tickets) || [];
		const i = rows.findIndex((t) => t.name === this.selected);
		const go = (j) => { if (rows[j]) { this.open(rows[j].name); this.$el.find(`.fhd-row[data-t="${rows[j].name}"]`)[0]?.scrollIntoView({ block: "nearest" }); } };
		const map = {
			j: () => go(Math.min(i + 1, rows.length - 1)), ArrowDown: () => go(Math.min(i + 1, rows.length - 1)),
			k: () => go(Math.max(i - 1, 0)), ArrowUp: () => go(Math.max(i - 1, 0)),
			r: () => this.$el.find('[data-kind="reply"]').trigger("click") && this.$el.find(".fhd-reply textarea").trigger("focus"),
			n: () => this.$el.find('[data-kind="note"]').trigger("click") && this.$el.find(".fhd-reply textarea").trigger("focus"),
			a: () => this.ticket && this.act("mine"),
			"/": () => this.$el.find(".fhd-q").trigger("focus"),
			"?": () => this.show_shortcuts(),
		};
		if (map[e.key] && this.mode === "list") { e.preventDefault(); map[e.key](); }
	}

	show_shortcuts() {
		const k = (x) => `<span class="fhd-kbd">${x}</span>`;
		frappe.msgprint({ title: __("Keyboard Shortcuts"), message: `<div class="fhd-shortcuts">
			<span>${k("J")} ${k("↓")}</span><span>${__("Next ticket")}</span><span>${k("K")} ${k("↑")}</span><span>${__("Previous ticket")}</span>
			<span>${k("R")}</span><span>${__("Reply to user")}</span><span>${k("N")}</span><span>${__("Write internal note")}</span>
			<span>${k("A")}</span><span>${__("Assign to me")}</span><span>${k("/")}</span><span>${__("Search")}</span>
			<span>${k("Ctrl")} + ${k("Enter")}</span><span>${__("Send reply")}</span><span>${k("?")}</span><span>${__("This help")}</span></div>` });
	}

	load(silent) {
		const board = this.mode === "board";
		frappe.call({ method: HDA + "get_queue", args: { view: board ? "all" : this.view, search: this.search, ...this.filters, page_len: board ? 200 : 80 } })
			.then((r) => { this.data = r.message; this.render(silent); });
	}

	render(silent) {
		this.$el.find("[data-mode]").removeClass("active").filter(`[data-mode="${this.mode}"]`).addClass("active");
		if (!this.data) return;
		if (this.mode === "board") return this.render_board();
		if (!silent || !this.$el.find(".fhd-desk").length) this.render_shell();
		this.render_nav();
		this.render_list();
		if (this.selected && !silent) this.open(this.selected);
	}

	render_shell() {
		const esc = this.HD.esc, I = this.HD.icon;
		const opt = (arr, label, cur) => `<option value="">${label}</option>` + arr.map((x) => `<option value="${esc(x.value)}" ${cur === x.value ? "selected" : ""}>${esc(x.label)}</option>`).join("");
		this.$el.find(".fhd-main").html(`<div class="fhd-desk">
			<div class="fhd-col"><div class="fhd-col-body"><div class="fhd-nav"></div>
				<div class="fhd-side-sec"><h6>${__("Filters")}</h6>
					<select class="fhd-select" data-flt="team">${opt((this.teams || []).map((t) => ({ value: t, label: t })), __("All teams"), this.filters.team)}</select>
					<select class="fhd-select" data-flt="priority">${opt(["Urgent", "High", "Medium", "Low"].map((p) => ({ value: p, label: __(p) })), __("Any priority"), this.filters.priority)}</select>
					<select class="fhd-select" data-flt="ticket_type">${opt(["Functional", "Technical"].map((p) => ({ value: p, label: __(p) })), __("Any type"), this.filters.ticket_type)}</select>
					<select class="fhd-select" data-flt="agent">${opt((this.agents || []).map((a) => ({ value: a.name, label: a.full_name || a.name })), __("Any agent"), this.filters.agent)}</select>
					<button class="fhd-link muted fhd-clear" style="align-self:flex-start;padding:0">${I("x", 12)} ${__("Clear filters")}</button></div></div></div>
			<div class="fhd-col"><div class="fhd-listhead"><input type="checkbox" class="fhd-all" title="${__("Select all")}">
				<div class="fhd-search">${I("search", 14)}<input class="fhd-q" placeholder="${__("Search subject, number, user")}" value="${esc(this.search || "")}"></div></div>
				<div class="fhd-col-body fhd-list"></div></div>
			<div class="fhd-col fhd-detail"><div class="fhd-empty" style="margin:auto">${I("headphones", 34)}<div>${__("Select a ticket to see the conversation")}</div></div></div></div>`);
		const $m = this.$el.find(".fhd-main");
		$m.on("change", "[data-flt]", (e) => { this.filters[$(e.currentTarget).data("flt")] = e.target.value || undefined; this.load(); });
		$m.on("click", ".fhd-clear", () => { this.filters = {}; this.render_shell(); this.load(); });
		let tm;
		$m.on("input", ".fhd-q", (e) => { clearTimeout(tm); tm = setTimeout(() => { this.search = e.target.value; this.load(true); }, 300); });
		$m.on("change", ".fhd-all", (e) => {
			(this.data.tickets || []).forEach((t) => (e.target.checked ? this.checked.add(t.name) : this.checked.delete(t.name)));
			this.render_list();
		});
	}

	render_nav() {
		const c = this.data.counts || {}, I = this.HD.icon;
		const items = [["mine", "user", __("My open tickets")], ["unassigned", "inbox", __("Unassigned")], ["open", "folder", __("All open")],
			["overdue", "alert-triangle", __("Overdue")], ["waiting", "hourglass", __("Waiting on user")], ["resolved", "check-circle", __("Resolved / closed")], ["all", "layers", __("Everything")]];
		this.$el.find(".fhd-nav").html(items.map(([k, ic, l]) => `<a data-view="${k}" class="${this.view === k ? "active" : ""} ${k === "overdue" && c[k] ? "warn" : ""}">
			${I(ic, 15)}<span class="l">${l}</span>${c[k] != null ? `<span class="c">${c[k]}</span>` : ""}</a>`).join(""))
			.find("[data-view]").on("click", (e) => { this.view = $(e.currentTarget).data("view"); this.checked.clear(); this.load(); });
	}

	render_list() {
		const HD = this.HD, esc = HD.esc, I = HD.icon;
		const rows = this.data.tickets || [];
		const $l = this.$el.find(".fhd-list");
		this.$el.find(".fhd-bulk").toggle(this.checked.size > 0);
		this.$el.find(".fhd-bulkinfo").text(this.checked.size ? __("{0} selected", [this.checked.size]) : "");
		if (!rows.length) return $l.html(`<div class="fhd-empty">${I("check-circle", 30)}<div>${__("All clear — nothing here")}</div></div>`);
		$l.html(rows.map((t) => {
			const done = ["Resolved", "Closed"].includes(t.status);
			const due = !t.first_responded_on ? HD.due(t.response_by, done) : HD.due(t.resolution_by, done || t.status === "Waiting on User");
			const target = !t.first_responded_on ? t.response_by : t.resolution_by;
			let bar = "";
			if (!done && target && t.opened_on) {
				const start = frappe.datetime.str_to_obj(t.opened_on), end = frappe.datetime.str_to_obj(target);
				const pct = Math.max(2, Math.min(100, ((Date.now() - start) / Math.max(end - start, 1)) * 100));
				const col = t.status === "Waiting on User" ? "#F59E0B" : pct >= 100 ? "#EF4444" : pct > 75 ? "#F97316" : "#10B981";
				bar = `<div class="fhd-sla" title="${__("Time used against the target")}"><div style="width:${pct}%;background:${col}"></div></div>`;
			}
			return `<div class="fhd-row ${t.name === this.selected ? "active" : ""}" data-t="${esc(t.name)}">
				<input type="checkbox" data-chk ${this.checked.has(t.name) ? "checked" : ""}>
				<div class="main"><div class="sub ${t.agent_unread ? "unread" : ""}">${t.agent_unread ? '<span class="fhd-udot"></span>' : ""}<span style="color:${HD.PRIORITY[t.priority]}">${I("flag", 12)}</span>${esc(t.subject)}</div>
				<div class="meta">${HD.pill(t.status)}<span>${t.name}</span><span>${I("user", 11)}${esc(t.raised_by_name || t.raised_by)}</span>${due}</div>
				<div class="meta"><span>${I(t.ticket_type === "Technical" ? "wrench" : "lightbulb", 11)}${__(t.ticket_type)}</span>${t.category ? `<span>${I("tag", 11)}${esc(t.category)}</span>` : ""}
				<span>${t.assigned_to_name ? I("user-check", 11) + esc(t.assigned_to_name) : `<b style="color:#ea580c">${__("Unassigned")}</b>`}</span><span>${HD.ago(t.modified)}</span></div>${bar}</div></div>`;
		}).join(""));
		$l.find("[data-chk]").on("click", (e) => {
			e.stopPropagation();
			const n = $(e.currentTarget).closest("[data-t]").data("t");
			e.target.checked ? this.checked.add(n) : this.checked.delete(n);
			this.render_list();
		});
		$l.find("[data-t]").on("click", (e) => this.open($(e.currentTarget).data("t")));
	}

	open(name, keepDraft) {
		this.selected = name;
		this.$el.find(".fhd-row").removeClass("active").filter(`[data-t="${name}"]`).addClass("active");
		if (this.ticket) this.drafts[this.ticket.name] = this.$el.find(".fhd-reply textarea").val() || "";
		const draft = keepDraft ? this.$el.find(".fhd-reply textarea").val() : this.drafts[name] || "";
		frappe.call(HDU + "get_ticket", { name }).then((r) => { this.render_detail(r.message, draft); this.load(true); });
	}

	render_detail(t, draft) {
		const HD = this.HD, esc = HD.esc, I = HD.icon;
		this.ticket = t;
		const sel = (field, options, cur) => `<select class="fhd-select" data-set="${field}">${options.map((o) => `<option value="${esc(o.value)}" ${o.value === (cur || "") ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
		const prop = (icon, label, html) => `<label class="fhd-prop"><small>${I(icon, 11)}${label}</small>${html}</label>`;
		const done = ["Resolved", "Closed"].includes(t.status);
		const ctx = t.reference_doctype && t.reference_name
			? `<a href="/app/${frappe.router.slug(t.reference_doctype)}/${encodeURIComponent(t.reference_name)}" target="_blank">${I("map-pin", 12)}${esc(__(t.reference_doctype))} ${esc(t.reference_name)}</a>`
			: t.page_route ? `<span class="ctx">${I("map-pin", 12)}${esc(t.page_route)}</span>` : "";
		const $d = this.$el.find(".fhd-detail").html(`
			<div class="fhd-detail-head"><h4>${esc(t.subject)}</h4>
				<div class="fhd-detail-meta">${HD.sla(t.sla_status)}<span>${t.name}</span><span>${I("user", 12)} <b>${esc(t.raised_by_name || t.raised_by)}</b> · ${HD.ago(t.opened_on)}</span>
					${!t.first_responded_on ? HD.due(t.response_by, done) : HD.due(t.resolution_by, done || t.status === "Waiting on User")}${ctx}</div>
				<div class="fhd-props">
					${prop("circle-dot", __("Status"), sel("status", ["Open", "In Progress", "Waiting on User", "Resolved", "Closed"].map((s) => ({ value: s, label: __(s) })), t.status))}
					${prop("flag", __("Priority"), sel("priority", ["Urgent", "High", "Medium", "Low"].map((s) => ({ value: s, label: __(s) })), t.priority))}
					${prop("user-check", __("Agent"), sel("assigned_to", [{ value: "", label: __("Unassigned") }].concat((this.agents || []).map((a) => ({ value: a.name, label: a.full_name || a.name }))), t.assigned_to))}
					${prop("users", __("Team"), sel("team", [{ value: "", label: __("No team") }].concat((this.teams || []).map((x) => ({ value: x, label: x }))), t.team))}
					${prop("layers", __("Type"), sel("ticket_type", ["Functional", "Technical"].map((s) => ({ value: s, label: __(s) })), t.ticket_type))}
				</div>
				${t.requester ? `<div class="fhd-req">${HD.avatar(t.raised_by_name || t.raised_by)}<div class="fhd-req-main"><b>${esc(t.raised_by_name || t.raised_by)}</b>
					<div class="m"><span>${I("mail", 11)} ${esc(t.requester.email || t.raised_by)}</span><span>${__("{0} tickets", [t.requester.total])}</span><span>${__("{0} open", [t.requester.open])}</span></div>
					${t.requester.others.length ? `<div class="fhd-req-others">${t.requester.others.map((o) => `<a data-open="${esc(o.name)}" title="${esc(o.subject)} · ${__(o.status)}"><i style="display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:4px;background:${(HD.STATUS[o.status] || [])[2]}"></i>${esc(o.subject)}</a>`).join("")}</div>` : ""}</div></div>` : ""}
				<div class="fhd-actions">
					${t.assigned_to !== frappe.session.user ? `<button class="fhd-btn sm" data-act="mine">${I("user-plus", 14)}${__("Take it")}</button>` : ""}
					<button class="fhd-btn sm" data-act="merge">${I("merge", 14)}${__("Merge")}</button>
					${done ? `<button class="fhd-btn sm" data-act="kb">${I("book-open", 14)}${t.kb_article ? __("Open article") : __("Save as article")}</button>` : ""}
					<button class="fhd-btn sm" data-act="form">${I("external-link", 14)}${__("Full view")}</button>
				</div></div>
			<div class="fhd-detail-body"><div class="fhd-thread">
				<div class="fhd-msg-row">${HD.avatar(t.raised_by_name || t.raised_by)}<div class="fhd-msg"><div class="who">${esc(t.raised_by_name || t.raised_by)} <span>${__("original request")} · ${HD.ago(t.opened_on)}</span></div>
					<div class="body">${t.description || ""}</div>${(t.files || []).length ? `<div class="fhd-atts">${t.files.map(HD.att).join("")}</div>` : ""}
					${t.client_info ? `<div class="fhd-hint" style="margin-top:6px">${I("monitor", 12)} ${esc(t.client_info)}</div>` : ""}</div></div></div>
				<div style="height:12px"></div>${HD.thread_html(t.replies, { agent_view: true })}
				${t.rating ? `<div class="fhd-rated" style="margin-top:12px">${__("User rating")} <span>${I("star", 13).repeat(Math.round(t.rating * 5))}</span> ${esc(t.feedback || "")}</div>` : ""}
				${t.merged_into ? `<div class="fhd-banner wait" style="margin-top:12px">${I("merge", 16)}<div>${__("Merged into")} <a data-open="${esc(t.merged_into)}">${esc(t.merged_into)}</a></div></div>` : ""}
			</div>
			<div class="fhd-reply"><div class="fhd-seg" style="width:260px;margin-bottom:8px"><button data-kind="reply" class="active">${I("message-circle", 14)}${__("Reply")}</button><button data-kind="note">${I("lock", 14)}${__("Internal note")}</button></div>
				<div class="fhd-box-in"><textarea placeholder="${__("Type your reply… (Ctrl+Enter to send)")}">${esc(draft || "")}</textarea><div class="fhd-files"></div></div>
				<div class="fhd-reply-bar">
					<select class="fhd-select fhd-canned" style="max-width:210px"><option value="">${__("Insert canned reply…")}</option></select>
					<button class="fhd-btn sm" data-attach title="${__("Attach")}">${I("paperclip", 14)}</button><input type="file" multiple hidden>
					<span style="flex:1"></span>
					<button class="fhd-btn sm" data-send="Waiting on User">${I("hourglass", 14)}${__("Send & wait")}</button>
					<button class="fhd-btn sm" data-send="Resolved">${I("check-circle", 14)}${__("Send & resolve")}</button>
					<button class="fhd-btn sm primary" data-send="">${I("send", 14)}${__("Send")}</button></div></div>`);
		this.kind = "reply";
		this.files = [];
		$d.find(".fhd-detail-body").scrollTop(1e6);
		$d.find("[data-set]").on("change", (e) => this.update({ [$(e.currentTarget).data("set")]: e.target.value }));
		$d.find("[data-act]").on("click", (e) => this.act($(e.currentTarget).data("act")));
		$d.find("[data-open]").on("click", (e) => this.open($(e.currentTarget).data("open")));
		$d.find(".fhd-actions").append(`<span style="flex:1"></span><button class="fhd-btn sm" data-keys title="${__("Keyboard shortcuts")}">${I("zap", 14)}<span class="fhd-kbd">?</span></button>`);
		$d.find("[data-keys]").on("click", () => this.show_shortcuts());
		$d.find("[data-kind]").on("click", (e) => {
			this.kind = $(e.currentTarget).data("kind");
			$d.find("[data-kind]").removeClass("active").filter(`[data-kind="${this.kind}"]`).addClass("active");
			$d.find(".fhd-reply").toggleClass("note", this.kind === "note");
			$d.find("[data-send]").not('[data-send=""]').toggle(this.kind === "reply");
		});
		frappe.call(HDA + "get_canned_responses", { ticket: t.name }).then((r) => {
			this.canned = r.message || [];
			$d.find(".fhd-canned").append(this.canned.map((c, i) => `<option value="${i}">${c.match ? "• " : ""}${esc(c.title)}</option>`).join(""))
				.on("change", (e) => {
					if (e.target.value === "") return;
					const c = this.canned[cint(e.target.value)];
					const $ta = $d.find(".fhd-reply textarea");
					const text = $("<div>").html(c.response.replace(/<\/p>/g, "\n").replace(/<br\s*\/?>/g, "\n")).text().trim();
					$ta.val(($ta.val() ? $ta.val() + "\n" : "") + text).trigger("focus");
					e.target.value = "";
				});
		});
		$d.find("[data-attach]").on("click", () => $d.find(".fhd-reply input[type=file]")[0].click());
		$d.find(".fhd-reply input[type=file]").on("change", (e) => { this.files.push(...e.target.files); this.render_files(); });
		$d.find(".fhd-reply textarea").on("input", (e) => (this.drafts[t.name] = e.target.value)).on("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) this.send(""); })
			.on("paste", (e) => {
				const f = [...((e.originalEvent.clipboardData || {}).items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
				if (f.length) { e.preventDefault(); this.files.push(...f.map((x, i) => new File([x], `screenshot-${Date.now()}-${i}.png`, { type: x.type }))); this.render_files(); }
			});
		$d.find("[data-send]").on("click", (e) => this.send($(e.currentTarget).data("send")));
	}

	render_files() {
		const I = this.HD.icon;
		const $f = this.$el.find(".fhd-reply .fhd-files").empty();
		this.files.forEach((f, i) => $(`<span class="fhd-file">${I("file-text", 13)}<span>${this.HD.esc(f.name)}</span><button>${I("x", 12)}</button></span>`).appendTo($f)
			.find("button").on("click", () => { this.files.splice(i, 1); this.render_files(); }));
	}

	async send(status) {
		const msg = (this.$el.find(".fhd-reply textarea").val() || "").trim();
		if (!msg && !this.files.length) return frappe.show_alert({ message: __("Type a message first"), indicator: "orange" });
		const resolution = status === "Resolved" && this.kind === "reply" && !this.ticket.resolution_details ? msg : null;
		const files = this.files.length ? await this.HD.upload(this.ticket.name, this.files) : [];
		await frappe.call({ method: HDU + "add_reply", freeze: true, args: { ticket: this.ticket.name, message: msg, internal: this.kind === "note" ? 1 : 0,
			attachments: JSON.stringify(files), status: this.kind === "reply" ? status || null : null } });
		if (resolution) await frappe.call(HDA + "update_ticket", { name: this.ticket.name, values: { resolution_details: resolution } });
		this.drafts[this.ticket.name] = "";
		this.$el.find(".fhd-reply textarea").val("");
		frappe.show_alert({ message: this.kind === "note" ? __("Note added") : __("Reply sent"), indicator: "green" });
		this.open(this.ticket.name);
	}

	update(values) {
		frappe.call({ method: HDA + "update_ticket", args: { name: this.ticket.name, values } }).then(() => {
			frappe.show_alert({ message: __("Updated"), indicator: "green" });
			this.open(this.ticket.name);
		}, () => this.open(this.ticket.name));
	}

	act(a) {
		const t = this.ticket;
		if (a === "mine") return frappe.call(HDA + "assign_to_me", { name: t.name }).then(() => this.open(t.name));
		if (a === "form") return frappe.set_route("Form", "HelpDesk Ticket", t.name);
		if (a === "kb") {
			if (t.kb_article) return frappe.set_route("Form", "HelpDesk Article", t.kb_article);
			return frappe.call(HDA + "make_article", { ticket: t.name }).then((r) => frappe.set_route("Form", "HelpDesk Article", r.message));
		}
		if (a === "merge") {
			frappe.prompt({ fieldname: "target", fieldtype: "Link", options: "HelpDesk Ticket", label: __("Merge into ticket"), reqd: 1,
				get_query: () => ({ filters: { name: ["!=", t.name], merged_into: ["is", "not set"] } }),
				description: __("This ticket's conversation moves to the chosen ticket and this one is closed.") },
			(v) => frappe.call({ method: HDA + "merge_ticket", args: { source: t.name, target: v.target }, freeze: true }).then(() => this.open(v.target)),
			__("Merge Duplicate Ticket"), __("Merge"));
		}
	}

	bulk(action) {
		if (!action) return;
		const names = [...this.checked];
		const values = action === "me" ? { assigned_to: frappe.session.user } : { status: action };
		frappe.confirm(__("Apply to {0} tickets?", [names.length]), () =>
			frappe.call({ method: HDA + "bulk_update", args: { names: JSON.stringify(names), values }, freeze: true }).then((r) => {
				frappe.show_alert({ message: __("{0} tickets updated", [r.message]), indicator: "green" });
				this.checked.clear();
				this.load();
			}));
		this.$el.find(".fhd-bulk").val("");
	}

	render_board() {
		const HD = this.HD, esc = HD.esc, I = HD.icon;
		const cols = ["Open", "In Progress", "Waiting on User", "Resolved", "Closed"];
		const rows = this.data.tickets || [];
		this.$el.find(".fhd-main").html(`<div class="fhd-kanban">${cols.map((c) => {
			const items = rows.filter((t) => t.status === c);
			return `<div class="fhd-kcol" data-col="${c}"><h5>${HD.pill(c)}<span class="fhd-hint">${items.length}</span></h5>
				${items.map((t) => `<div class="fhd-kcard" draggable="true" data-t="${esc(t.name)}">
					<b>${t.agent_unread ? '<span class="fhd-udot" style="margin-top:6px"></span>' : ""}<span style="color:${HD.PRIORITY[t.priority]}">${I("flag", 12)}</span>${esc(t.subject)}</b>
					<div class="meta"><span>${t.name}</span><span>${I("user", 11)} ${esc(t.raised_by_name || "")}</span></div>
					<div class="meta">${t.assigned_to_name ? HD.avatar(t.assigned_to_name, true) + esc(t.assigned_to_name) : `<span>${__("Unassigned")}</span>`} ${HD.due(t.resolution_by, ["Resolved", "Closed"].includes(t.status))}</div></div>`).join("")}</div>`;
		}).join("")}</div>`);
		const $k = this.$el.find(".fhd-kanban");
		$k.find(".fhd-kcard .fhd-av").css({ width: "20px", height: "20px", fontSize: "9px" });
		$k.on("click", ".fhd-kcard", (e) => { this.selected = $(e.currentTarget).data("t"); this.mode = "list"; this.view = "all"; this.load(); });
		$k.on("dragstart", ".fhd-kcard", (e) => e.originalEvent.dataTransfer.setData("text/plain", $(e.currentTarget).data("t")));
		$k.on("dragover", ".fhd-kcol", (e) => { e.preventDefault(); $(e.currentTarget).addClass("over"); });
		$k.on("dragleave", ".fhd-kcol", (e) => $(e.currentTarget).removeClass("over"));
		$k.on("drop", ".fhd-kcol", (e) => {
			e.preventDefault();
			$(e.currentTarget).removeClass("over");
			const name = e.originalEvent.dataTransfer.getData("text/plain");
			const status = $(e.currentTarget).data("col");
			frappe.call(HDA + "update_ticket", { name, values: { status } }).then(() => {
				frappe.show_alert({ message: __("{0} → {1}", [name, __(status)]), indicator: "green" });
				this.load();
			});
		});
	}
}
