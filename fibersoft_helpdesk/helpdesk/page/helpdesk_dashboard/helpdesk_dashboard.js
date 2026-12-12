// Help Desk Dashboard — modern KPI cards (icon tiles, trends, sparklines, rings), switchable charts, workload and quality lists.
frappe.pages["helpdesk-dashboard"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("Help Desk Dashboard"), single_column: true });
	wrapper.dash = new HelpDeskDashboard(page);
};
frappe.pages["helpdesk-dashboard"].on_page_show = (w) => w.dash && w.dash.refresh();

const HD_COLORS = ["#6366F1", "#EC4899", "#F59E0B", "#14B8A6", "#8B5CF6", "#3B82F6", "#10B981", "#EF4444", "#64748B", "#F97316"];

class HelpDeskDashboard {
	constructor(page) {
		this.page = page;
		this.HD = fibersoft_helpdesk;
		this.HD.apply_theme && this.HD.apply_theme();
		this.period = "Last 30 Days";
		this.team = "";
		this.modes = { trend: "line", cat: "bar", type: "donut", prio: "pie", status: "bar" };
		const I = this.HD.icon;
		this.page.set_primary_action(__("Support Desk"), () => frappe.set_route("helpdesk-support"));
		this.$el = $(`<div class="fhd-page">
			<div class="fhd-toolbar">
				<select class="fhd-select p">${["Today", "Last 7 Days", "Last 30 Days", "Last 90 Days", "This Year", "Custom"].map((p) => `<option value="${p}" ${p === this.period ? "selected" : ""}>${__(p)}</option>`).join("")}</select>
				<input type="date" class="fhd-select f" style="display:none"><input type="date" class="fhd-select t" style="display:none">
				<select class="fhd-select tm"><option value="">${__("All teams")}</option></select>
				<span class="fhd-hint rng"></span><span style="flex:1"></span>
				<button class="fhd-btn sm r">${I("refresh", 14)}${__("Refresh")}</button><button class="fhd-btn sm pr">${I("printer", 14)}${__("Print")}</button></div>
			<div class="fhd-kpis"></div>
			<div class="fhd-grid">
				${this.box("s8", "activity", __("Created vs solved"), "trend", ["line", "bar"])}
				${this.box("s4", "pie-chart", __("Questions vs problems"), "type", ["donut", "pie", "bar"])}
				${this.box("s6", "tag", __("Top topics"), "cat", ["bar", "pie"])}
				${this.box("s3", "flag", __("Priority"), "prio", ["pie", "bar"])}
				${this.box("s3", "circle-dot", __("Status"), "status", ["bar", "pie"])}
				<div class="fhd-box s12"><div class="fhd-box-head"><span class="fhd-box-ic">${I("users", 14)}</span><h4>${__("Agent workload & performance")}</h4></div><div data-l="agents" style="overflow:auto"></div></div>
				<div class="fhd-box s6"><div class="fhd-box-head"><span class="fhd-box-ic" style="color:#dc2626">${I("alert-triangle", 14)}</span><h4>${__("Needs attention")}</h4></div><div data-l="urgent" style="max-height:360px;overflow:auto"></div></div>
				<div class="fhd-box s6"><div class="fhd-box-head"><span class="fhd-box-ic" style="color:#d97706">${I("star", 14)}</span><h4>${__("Low ratings to review")}</h4></div><div data-l="low" style="max-height:360px;overflow:auto"></div></div>
			</div></div>`).appendTo(page.main);
		frappe.db.get_list("HelpDesk Team", { fields: ["name"], limit: 100 }).then((r) => r.forEach((x) =>
			this.$el.find(".tm").append(`<option>${this.HD.esc(x.name)}</option>`)));
		this.$el.on("change", ".p", (e) => { this.period = e.target.value; this.$el.find(".f,.t").toggle(this.period === "Custom"); if (this.period !== "Custom") this.refresh(); });
		this.$el.on("change", ".f,.t", () => this.refresh());
		this.$el.on("change", ".tm", (e) => { this.team = e.target.value; this.refresh(); });
		this.$el.on("click", ".r", () => this.refresh());
		this.$el.on("click", ".pr", () => window.print());
		this.$el.on("click", "[data-m] button", (e) => { this.modes[$(e.currentTarget).parent().data("m")] = $(e.currentTarget).data("v"); this.charts(); });
	}
	box(span, icon, title, key, opts) {
		return `<div class="fhd-box ${span}"><div class="fhd-box-head"><span class="fhd-box-ic">${this.HD.icon(icon, 14)}</span><h4>${title}</h4>
			<div class="fhd-seg" data-m="${key}">${opts.map((o) => `<button data-v="${o}">${__(o.charAt(0).toUpperCase() + o.slice(1))}</button>`).join("")}</div></div><div data-c="${key}"></div></div>`;
	}
	refresh() {
		const args = { period: this.period, team: this.team };
		if (this.period === "Custom") {
			args.from_date = this.$el.find(".f").val(); args.to_date = this.$el.find(".t").val();
			if (!args.from_date || !args.to_date) return;
		}
		frappe.call("fibersoft_helpdesk.agent.get_dashboard", args).then((r) => {
			this.d = r.message;
			this.$el.find(".rng").html(`${this.HD.icon("calendar", 13)} ${frappe.datetime.str_to_user(this.d.from_date)} – ${frappe.datetime.str_to_user(this.d.to_date)}`);
			this.kpis(); this.charts(); this.lists();
		});
	}
	spark(values, color) {
		if (!values.length || !values.some((v) => v)) return "";
		const w = 90, h = 32, max = Math.max(...values, 1);
		const pts = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * w},${h - 2 - (v / max) * (h - 6)}`).join(" ");
		return `<svg class="fhd-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="0,${h} ${pts} ${w},${h}" fill="${color}" fill-opacity=".12" stroke="none"/>
			<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
	}
	ring(pct, color) {
		if (pct == null) return "";
		const r = 16, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, pct));
		return `<svg class="fhd-ring" width="42" height="42" viewBox="0 0 42 42"><circle cx="21" cy="21" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".1" stroke-width="5"/>
			<circle cx="21" cy="21" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(v / 100) * c} ${c}" transform="rotate(-90 21 21)"/></svg>`;
	}
	kpis() {
		const k = this.d.kpis, HD = this.HD, I = HD.icon, o = k.open;
		const tr = (t, lowerIsBetter) => {
			if (t == null) return "";
			const good = lowerIsBetter ? t <= 0 : t >= 0;
			return `<span class="fhd-trend ${good ? "up" : "down"}">${I(t >= 0 ? "trending-up" : "trending-down", 12)}${Math.abs(t)}%</span>`;
		};
		const cmp = (cur, prev) => (!prev || !cur ? "" : tr(Math.round((cur - prev) / prev * 100), true));
		const range = [this.d.from_date, this.d.to_date];
		const desk = (view) => () => frappe.set_route("helpdesk-support", { view });
		const created = this.d.daily.map((x) => x.created), solved = this.d.daily.map((x) => x.solved);
		const cards = [
			{ l: __("Open tickets"), v: o.open, ic: "folder", c: "#6366F1", side: "", s: `<span><b>${o.unassigned}</b> ${__("unassigned")}</span><span><b>${o.waiting}</b> ${__("waiting")}</span><span><b>${o.unread}</b> ${__("unread")}</span>`, go: desk("open") },
			{ l: __("Overdue"), v: o.overdue, ic: "alert-triangle", c: "#EF4444", side: "", s: `<span><b>${o.high}</b> ${__("high / urgent open")}</span>`, go: desk("overdue") },
			{ l: __("Created"), v: k.created, ic: "inbox", c: "#3B82F6", side: this.spark(created, "#3B82F6"), s: `${tr(k.created_trend, true)}<span>${__("vs previous period")}</span>`, go: () => frappe.set_route("List", "HelpDesk Ticket", { opened_on: ["between", range] }) },
			{ l: __("Solved"), v: k.solved, ic: "check-circle", c: "#10B981", side: this.spark(solved, "#10B981"), s: `${tr(k.solved_trend)}<span><b>${k.created ? Math.round((k.solved / k.created) * 100) : 0}%</b> ${__("of created")}</span>`, go: () => frappe.set_route("List", "HelpDesk Ticket", { status: ["in", ["Resolved", "Closed"]] }) },
			{ l: __("Avg first response"), v: HD.mins(k.avg_response), ic: "zap", c: "#F59E0B", side: "", s: `${cmp(k.avg_response, k.avg_response_prev)}<span>${__("previous")} ${HD.mins(k.avg_response_prev)}</span>`, go: () => frappe.set_route("query-report", "HelpDesk Agent Performance") },
			{ l: __("Avg resolution"), v: HD.mins(k.avg_resolution), ic: "timer", c: "#14B8A6", side: "", s: `${cmp(k.avg_resolution, k.avg_resolution_prev)}<span>${__("previous")} ${HD.mins(k.avg_resolution_prev)}</span>`, go: () => frappe.set_route("query-report", "HelpDesk Agent Performance") },
			{ l: __("Targets met"), v: k.sla_met == null ? "—" : k.sla_met + "%", ic: "target", c: "#EC4899", side: this.ring(k.sla_met, "#EC4899"), s: `<span><b>${k.breached}</b> ${__("missed")}</span>`, go: () => frappe.set_route("query-report", "HelpDesk Target Compliance") },
			{ l: __("Satisfaction"), v: k.rated ? k.rating + " / 5" : "—", ic: "smile", c: "#8B5CF6", side: k.rated ? this.ring(k.rating * 20, "#8B5CF6") : "", s: `<span><b>${k.rated}</b> ${__("ratings")}</span><span><b>${k.reopened}</b> ${__("reopened")}</span>`, go: () => frappe.set_route("List", "HelpDesk Ticket", { rating: [">", 0] }) },
		];
		const $k = this.$el.find(".fhd-kpis").empty();
		cards.forEach((c) => $(`<div class="fhd-kpi" style="--k:${c.c}"><div class="fhd-kpi-top"><span class="fhd-kpi-ic" style="background:${c.c}17;color:${c.c}">${I(c.ic, 16)}</span>
			<span class="fhd-kpi-lbl">${c.l}</span>${I("chevron-right", 14, "muted")}</div>
			<div class="fhd-kpi-row"><div class="fhd-kpi-val">${c.v}</div>${c.side}</div><div class="fhd-kpi-sub">${c.s}</div></div>`).on("click", c.go).appendTo($k));
	}
	chart(key, type, labels, datasets, colors) {
		const $c = this.$el.find(`[data-c="${key}"]`).empty();
		if (!labels.length || !datasets.some((d) => d.values.some((v) => v))) return $c.html(`<div class="fhd-empty sm">${this.HD.icon("bar-chart", 24)}<div>${__("No data for this period")}</div></div>`);
		new frappe.Chart($c[0], { type, height: 250, colors: colors || HD_COLORS, data: { labels, datasets }, axisOptions: { xIsSeries: 1 },
			lineOptions: { regionFill: 1, hideDots: 1, spline: 1 }, barOptions: { spaceRatio: 0.45 } });
	}
	charts() {
		if (!this.d) return;
		const d = this.d, m = this.modes;
		this.$el.find("[data-m]").each((_, el) => $(el).find("button").removeClass("active").filter(`[data-v="${m[$(el).data("m")]}"]`).addClass("active"));
		this.chart("trend", m.trend, d.daily.map((x) => frappe.datetime.str_to_user(x.date).slice(0, 5)),
			[{ name: __("Created"), values: d.daily.map((x) => x.created) }, { name: __("Solved"), values: d.daily.map((x) => x.solved) }], ["#3B82F6", "#10B981"]);
		const one = (rows, key) => [rows.map((r) => __(r.label)), [{ name: __("Tickets"), values: rows.map((r) => r[key]) }]];
		this.chart("type", m.type, ...one(d.by_type, "total"), ["#F59E0B", "#6366F1"]);
		this.chart("cat", m.cat, d.by_category.map((r) => r.label), m.cat === "pie" ? one(d.by_category, "total")[1]
			: [{ name: __("Total"), values: d.by_category.map((r) => r.total) }, { name: __("Still open"), values: d.by_category.map((r) => r.open) }]);
		const pc = d.by_priority.map((r) => this.HD.PRIORITY[r.label] || "#A1A1AA");
		this.chart("prio", m.prio, ...one(d.by_priority, "total"), m.prio === "pie" ? pc : ["#6366F1"]);
		const sc = d.by_status.map((r) => (this.HD.STATUS[r.label] || [])[2] || "#A1A1AA");
		this.chart("status", m.status, ...one(d.by_status, "total"), m.status === "pie" ? sc : ["#14B8A6"]);
	}
	lists() {
		const d = this.d, HD = this.HD, esc = HD.esc, I = HD.icon;
		const max = Math.max(1, ...d.agents.map((a) => a.open));
		this.$el.find('[data-l="agents"]').html(d.agents.length ? `<table class="fhd-table"><thead><tr><th>${__("Agent")}</th><th>${__("Open load")}</th><th class="n">${__("Open")}</th>
			<th class="n">${__("Overdue")}</th><th class="n">${__("Solved")}</th><th class="n">${__("Avg first response")}</th><th class="n">${__("Avg resolution")}</th><th class="n">${__("Rating")}</th></tr></thead><tbody>
			${d.agents.map((a) => `<tr><td><span class="fhd-agent">${HD.avatar(a.name || a.agent, true)}<b>${esc(a.name || a.agent)}</b></span></td><td><div class="fhd-meter"><div style="width:${(a.open / max) * 100}%"></div></div></td>
			<td class="n">${a.open}</td><td class="n" style="color:${a.overdue ? "#dc2626" : ""}">${a.overdue}</td><td class="n">${a.solved}</td>
			<td class="n">${HD.mins(a.avg_response)}</td><td class="n">${HD.mins(a.avg_resolution)}</td><td class="n">${a.rating ? `<span style="color:#f59e0b">${I("star", 12)}</span> ${flt(a.rating, 1)}` : "—"}</td></tr>`).join("")}</tbody></table>`
			: `<div class="fhd-empty sm">${I("users", 24)}<div>${__("No assigned tickets yet")}</div></div>`);
		this.$el.find('[data-l="urgent"]').html(d.urgent.length ? `<table class="fhd-table"><tbody>${d.urgent.map((t) => `<tr data-name="${esc(t.name)}">
			<td style="width:26px;color:${HD.PRIORITY[t.priority]}">${I("flag", 14)}</td><td><b>${esc(t.subject)}</b><div class="fhd-hint">${t.name} · ${esc(t.raised_by_name || "")} · ${t.assigned_to_name ? esc(t.assigned_to_name) : __("Unassigned")}</div></td>
			<td class="n">${HD.sla(t.sla_status)}<div>${HD.due(t.first_responded_on ? t.resolution_by : t.response_by)}</div></td></tr>`).join("")}</tbody></table>`
			: `<div class="fhd-empty sm">${I("check-circle", 24)}<div>${__("Nothing overdue")}</div></div>`);
		this.$el.find('[data-l="low"]').html(d.low_rated.length ? `<table class="fhd-table"><tbody>${d.low_rated.map((t) => `<tr data-name="${esc(t.name)}">
			<td style="color:#f59e0b;white-space:nowrap">${I("star", 12).repeat(Math.round(t.rating * 5))}</td><td><b>${esc(t.subject)}</b><div class="fhd-hint">${esc(t.feedback || "")}</div></td><td class="fhd-hint">${esc(t.assigned_to_name || "")}</td></tr>`).join("")}</tbody></table>`
			: `<div class="fhd-empty sm">${I("thumbs-up", 24)}<div>${__("No low ratings")}</div></div>`);
		this.$el.find("tr[data-name]").on("click", (e) => frappe.set_route("helpdesk-support", { ticket: $(e.currentTarget).data("name") }));
	}
}
