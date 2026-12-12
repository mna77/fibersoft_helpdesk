// HelpDesk — icon set, theme engine, configurable help button, help panel and real-time alerts.
frappe.provide("fibersoft_helpdesk");

(function () {
	const API = "fibersoft_helpdesk.api.";
	const HD = fibersoft_helpdesk;

	// ------------------------------------------------------------------ icons (24px line icons, stroke = currentColor)
	const P = {
		"help-circle": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
		"message-circle": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
		"message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
		headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
		"life-buoy": '<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>',
		x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
		"eye-off": '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
		plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
		search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
		send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
		paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
		image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
		"file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
		"book-open": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
		inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
		user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
		users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
		"user-check": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
		clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
		hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
		"alert-triangle": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
		"alert-circle": '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
		"check-circle": '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
		check: '<path d="M20 6 9 17l-5-5"/>',
		"rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
		refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
		star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
		lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
		zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
		list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
		columns: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
		printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
		"bar-chart": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
		"pie-chart": '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
		"trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
		"trending-down": '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
		timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
		target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
		smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
		mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
		folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
		archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
		merge: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
		"external-link": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
		"map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
		monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
		lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
		wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
		"chevron-left": '<path d="m15 18-6-6 6-6"/>',
		"chevron-right": '<path d="m9 18 6-6-6-6"/>',
		"chevron-down": '<path d="m6 9 6 6 6-6"/>',
		bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
		tag: '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
		flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
		receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
		"shopping-cart": '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
		package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
		wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
		bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
		shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
		sparkles: '<path d="m12 3-1.91 5.81a2 2 0 0 1-1.28 1.28L3 12l5.81 1.91a2 2 0 0 1 1.28 1.28L12 21l1.91-5.81a2 2 0 0 1 1.28-1.28L21 12l-5.81-1.91a2 2 0 0 1-1.28-1.28L12 3Z"/>',
		calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
		settings: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
		truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
		factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
		"credit-card": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
		"thumbs-up": '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
		"thumbs-down": '<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
		maximize: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
		minimize: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
		activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
		"circle-dot": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
		layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
		"user-plus": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
	};
	HD.ICONS = P;
	HD.icon = (name, size = 16, extra = "") =>
		`<svg class="fhd-ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.tag}</svg>`;

	// ------------------------------------------------------------------ status helpers
	HD.STATUS = {
		Open: ["#EFF6FF", "#1D4ED8", "#3B82F6"],
		"In Progress": ["#F5F3FF", "#6D28D9", "#8B5CF6"],
		"Waiting on User": ["#FFFBEB", "#B45309", "#F59E0B"],
		Resolved: ["#ECFDF5", "#047857", "#10B981"],
		Closed: ["#F4F4F5", "#52525B", "#A1A1AA"],
	};
	HD.PRIORITY = { Urgent: "#EF4444", High: "#F97316", Medium: "#3B82F6", Low: "#A1A1AA" };
	HD.SLA = { "On Track": ["#ECFDF5", "#047857", "clock"], Met: ["#ECFDF5", "#047857", "check-circle"],
		Breached: ["#FEF2F2", "#B91C1C", "alert-triangle"], Paused: ["#FFFBEB", "#B45309", "hourglass"] };
	// route as text, never throws (frappe.get_route_str() fails while the router has no route yet, e.g. during a search)
	HD.route_str = () => {
		try {
			const r = frappe.get_route && frappe.get_route();
			if (Array.isArray(r)) return r.filter((x) => x != null).join("/");
		} catch (e) { /* ignore */ }
		return (window.location.pathname || "").replace(/^\/app\/?/, "");
	};
	HD.esc = (s) => frappe.utils.escape_html(s == null ? "" : String(s));
	HD.pill = (status) => {
		const c = HD.STATUS[status] || HD.STATUS.Closed;
		return `<span class="fhd-pill" style="background:${c[0]};color:${c[1]}"><i style="background:${c[2]}"></i>${__(status)}</span>`;
	};
	HD.prio = (p) => `<span class="fhd-pill fhd-pill-o" style="color:${HD.PRIORITY[p] || "#71717A"}">${HD.icon("flag", 11)}${__(p || "")}</span>`;
	HD.sla = (s) => {
		const c = HD.SLA[s] || HD.SLA["On Track"];
		return `<span class="fhd-pill" style="background:${c[0]};color:${c[1]}">${HD.icon(c[2], 11)}${__(s || "On Track")}</span>`;
	};
	HD.ago = (dt) => (dt ? comment_when(dt) : "");
	HD.mins = (m) => {
		m = cint(m);
		if (!m) return "—";
		if (m < 60) return m + "m";
		if (m < 1440) return Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "");
		return Math.floor(m / 1440) + "d " + Math.floor((m % 1440) / 60) + "h";
	};
	HD.due = (dt, done) => {
		if (!dt || done) return "";
		const diff = (frappe.datetime.str_to_obj(dt) - new Date()) / 60000;
		const cls = diff < 0 ? "late" : diff < 120 ? "soon" : "fine";
		return `<span class="fhd-due ${cls}">${HD.icon(diff < 0 ? "alert-circle" : "clock", 11)}${diff < 0 ? __("overdue {0}", [HD.mins(-diff)]) : __("due in {0}", [HD.mins(diff)])}</span>`;
	};
	HD.avatar = (name, agent) => {
		const n = (name || "?").trim();
		const init = n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
		return `<span class="fhd-av ${agent ? "agent" : ""}">${HD.esc(init)}</span>`;
	};
	HD.cat_icon = (icon, color, size = 14) => `<span class="fhd-cat-ic" style="color:${color || "var(--fhd-primary)"};background:${color || "#71717A"}14">${HD.icon(icon || "tag", size)}</span>`;
	HD.file_to_b64 = (file) => new Promise((res, rej) => {
		const r = new FileReader();
		r.onload = () => res(r.result);
		r.onerror = rej;
		r.readAsDataURL(file);
	});
	HD.upload = async (ticket, files) => {
		const limit = cint((frappe.boot.fibersoft_helpdesk || {}).max_attachment_mb) || 10;
		const out = [];
		for (const f of files) {
			if (f.size > limit * 1024 * 1024) {
				frappe.show_alert({ message: __("{0} is larger than {1} MB", [f.name, limit]), indicator: "red" });
				continue;
			}
			const data = await HD.file_to_b64(f);
			const r = await frappe.call(API + "upload_attachment", { ticket, filename: f.name || "screenshot.png", filedata: data });
			out.push(r.message);
		}
		return out;
	};
	HD.att = (f) => {
		const img = /\.(png|jpe?g|gif|webp)$/i.test(f.file_name || f.file_url || "");
		return img
			? `<a class="fhd-thumb" href="${HD.esc(f.file_url)}" target="_blank" title="${HD.esc(f.file_name)}"><img src="${HD.esc(f.file_url)}" alt=""></a>`
			: `<a class="fhd-att" href="${HD.esc(f.file_url)}" target="_blank">${HD.icon("paperclip", 12)}${HD.esc(f.file_name)}</a>`;
	};
	// Reply composer (agents) - same look and behaviour as the Support Desk: reply / internal note, canned replies,
	// attach or paste files, Ctrl + Enter, draft kept per ticket. Used on the ticket form.
	HD.mount_reply = ($wrap, ticket, opts = {}) => {
		const I = HD.icon, key = `fhd-reply-draft:${frappe.session.user}:${ticket.name}`;
		let kind = "reply", files = [];
		const draft = (() => { try { return localStorage.getItem(key) || ""; } catch (e) { return ""; } })();
		const $r = $(`<div class="fhd-reply fhd-reply-card">
			<div class="fhd-reply-top">
				<div class="fhd-seg"><button type="button" data-kind="reply" class="active">${I("message-circle", 14)}${__("Reply")}</button><button type="button" data-kind="note">${I("lock", 14)}${__("Internal note")}</button></div>
				<span class="fhd-reply-to">${__("To")}: <b>${HD.esc(ticket.raised_by_name || ticket.raised_by || "")}</b></span>
			</div>
			<div class="fhd-box-in"><textarea rows="3" placeholder="${__("Type your reply… (Ctrl + Enter to send)")}">${HD.esc(draft)}</textarea><div class="fhd-files"></div>
				<div class="fhd-reply-tools">
					<select class="fhd-select fhd-canned"><option value="">${__("Canned reply…")}</option></select>
					<button type="button" class="fhd-btn sm ghost" data-attach title="${__("Attach files")}">${I("paperclip", 14)}${__("Attach")}</button><input type="file" multiple hidden>
					<span class="fhd-reply-hint">${__("Paste a screenshot to attach it")}</span>
				</div>
			</div>
			<div class="fhd-reply-bar">
				<span class="fhd-reply-note-hint">${I("lock", 12)}${__("Only agents can see internal notes")}</span>
				<span style="flex:1"></span>
				<button type="button" class="fhd-btn sm" data-send="Waiting on User">${I("hourglass", 14)}${__("Send & wait")}</button>
				<button type="button" class="fhd-btn sm" data-send="Resolved">${I("check-circle", 14)}${__("Send & resolve")}</button>
				<button type="button" class="fhd-btn sm primary" data-send="">${I("send", 14)}<span class="fhd-send-lbl">${__("Send")}</span></button>
			</div></div>`).appendTo($wrap);
		const $ta = $r.find("textarea");
		const grow = () => { $ta[0].style.height = "auto"; $ta[0].style.height = Math.min(Math.max($ta[0].scrollHeight, 84), 320) + "px"; };
		const render_files = () => {
			const $f = $r.find(".fhd-files").empty();
			files.forEach((f, i) => $(`<span class="fhd-file">${I("file-text", 13)}<span>${HD.esc(f.name)}</span><button type="button">${I("x", 12)}</button></span>`)
				.appendTo($f).find("button").on("click", () => { files.splice(i, 1); render_files(); }));
		};
		$r.find("[data-kind]").on("click", (e) => {
			kind = $(e.currentTarget).data("kind");
			$r.find("[data-kind]").removeClass("active").filter(`[data-kind="${kind}"]`).addClass("active");
			$r.toggleClass("note", kind === "note");
			$r.find("[data-send]").not('[data-send=""]').toggle(kind === "reply");
			$r.find(".fhd-send-lbl").text(kind === "note" ? __("Add note") : __("Send"));
			$ta.attr("placeholder", kind === "note" ? __("Write a note for your team…") : __("Type your reply… (Ctrl + Enter to send)")).trigger("focus");
		});
		$ta.on("input", () => { grow(); try { localStorage.setItem(key, $ta.val()); } catch (e) { /* ignore */ } })
			.on("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send(""); })
			.on("paste", (e) => {
				const f = [...((e.originalEvent.clipboardData || {}).items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
				if (f.length) { e.preventDefault(); files.push(...f.map((x, i) => new File([x], `screenshot-${Date.now()}-${i}.png`, { type: x.type }))); render_files(); }
			});
		$r.find("[data-attach]").on("click", () => $r.find("input[type=file]")[0].click());
		$r.find("input[type=file]").on("change", (e) => { files.push(...e.target.files); e.target.value = ""; render_files(); });
		frappe.call("fibersoft_helpdesk.agent.get_canned_responses", { ticket: ticket.name }).then((res) => {
			const canned = res.message || [];
			if (!canned.length) return $r.find(".fhd-canned").remove();
			$r.find(".fhd-canned").append(canned.map((c, i) => `<option value="${i}">${HD.esc(c.title)}</option>`).join("")).on("change", (e) => {
				if (e.target.value === "") return;
				const c = canned[cint(e.target.value)];
				const text = $("<div>").html(c.response.replace(/<\/p>/g, "\n").replace(/<br\s*\/?>/g, "\n")).text().trim();
				$ta.val(($ta.val() ? $ta.val() + "\n" : "") + text).trigger("input").trigger("focus");
				e.target.value = "";
			});
		});
		const send = async (status) => {
			const msg = ($ta.val() || "").trim();
			if (!msg && !files.length) return frappe.show_alert({ message: __("Type a message first"), indicator: "orange" });
			$r.find("button").prop("disabled", true);
			try {
				const up = files.length ? await HD.upload(ticket.name, files) : [];
				await frappe.call({ method: API + "add_reply", freeze: true, args: { ticket: ticket.name, message: msg, internal: kind === "note" ? 1 : 0,
					attachments: JSON.stringify(up), status: kind === "reply" ? status || null : null } });
				try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
				frappe.show_alert({ message: kind === "note" ? __("Note added") : __("Reply sent"), indicator: "green" });
				opts.on_sent && opts.on_sent();
			} finally {
				$r.find("button").prop("disabled", false);
			}
		};
		$r.find("[data-send]").on("click", (e) => send($(e.currentTarget).data("send")));
		grow();
		return $r;
	};

	HD.thread_html = (replies, opts = {}) => {
		if (!replies.length) return `<div class="fhd-empty sm">${HD.icon("message-circle", 22)}<div>${__("No replies yet")}</div></div>`;
		return `<div class="fhd-thread">${replies.map((r) => {
			const atts = (r.attachments || []).map(HD.att).join("");
			if (r.reply_type === "System") return `<div class="fhd-sys">${HD.icon("activity", 12)}<span>${r.message}</span><span>· ${HD.ago(r.creation)}</span></div>`;
			const note = r.reply_type === "Internal Note";
			const mine = opts.agent_view ? !!r.is_agent : r.mine;
			const who = mine && !opts.agent_view ? __("You") : HD.esc(r.sender_name || r.sender);
			return `<div class="fhd-msg-row ${mine ? "mine" : ""} ${note ? "note" : ""}">${HD.avatar(r.sender_name || r.sender, r.is_agent)}
				<div class="fhd-msg"><div class="who">${note ? HD.icon("lock", 11) + " " + __("Internal note") + " · " : ""}${who}${r.is_agent && !note ? ` <span class="fhd-tagline">${__("Support")}</span>` : ""}<span>${HD.ago(r.creation)}</span></div>
				<div class="body">${r.message || ""}</div>${atts ? `<div class="fhd-atts">${atts}</div>` : ""}</div></div>`;
		}).join("")}</div>`;
	};

	// ------------------------------------------------------------------ theme engine
	const THEMES = {
		"Modern Neutral": ["#18181B", "#2563EB"], Violet: ["#7C3AED", "#DB2777"], Ocean: ["#0369A1", "#06B6D4"],
		Emerald: ["#047857", "#10B981"], Sunset: ["#EA580C", "#F59E0B"], Rose: ["#E11D48", "#F472B6"], Midnight: ["#1E293B", "#6366F1"],
	};
	const FONTS = { Inter: "Inter", Poppins: "Poppins", Roboto: "Roboto", Nunito: "Nunito", "Open Sans": "Open+Sans", Lato: "Lato" };
	HD.apply_theme = (cfg) => {
		cfg = cfg || frappe.boot.fibersoft_helpdesk || {};
		const [p, a] = cfg.theme_preset === "Custom" ? [cfg.primary_color || "#18181B", cfg.accent_color || cfg.primary_color || "#2563EB"] : THEMES[cfg.theme_preset] || THEMES["Modern Neutral"];
		const radius = { Sharp: "4px", Rounded: "10px", "Extra Rounded": "16px" }[cfg.corner_style] || "10px";
		const font = cfg.font_family && cfg.font_family !== "System Default" ? `"${cfg.font_family}", ` : "";
		if (font && cint(cfg.load_web_font) && FONTS[cfg.font_family] && !document.getElementById("fhd-font")) {
			$(`<link id="fhd-font" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${FONTS[cfg.font_family]}:wght@400;500;600;700&display=swap">`).appendTo("head");
		}
		$("#fhd-theme").remove();
		$(`<style id="fhd-theme">:root{--fhd-primary:${p};--fhd-accent:${a};--fhd-radius:${radius};--fhd-font:${font}var(--font-stack, Inter, system-ui, -apple-system, "Segoe UI", sans-serif);
			--fhd-gap:${cfg.density === "Compact" ? "8px" : "12px"};}</style>`).appendTo("head");
		return { primary: p, accent: a };
	};

	// ------------------------------------------------------------------ sounds & desktop alerts
	HD.play = (kind) => {
		try {
			const ctx = HD._ac || (HD._ac = new (window.AudioContext || window.webkitAudioContext)());
			const notes = { Chime: [[880, 0], [1320, 0.12]], Pop: [[620, 0]], Ding: [[1046, 0]] }[kind] || [[880, 0]];
			notes.forEach(([f, t]) => {
				const o = ctx.createOscillator(), g = ctx.createGain();
				o.type = "sine"; o.frequency.value = f;
				g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
				g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + t + 0.02);
				g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + (kind === "Pop" ? 0.12 : 0.45));
				o.connect(g).connect(ctx.destination);
				o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.5);
			});
		} catch (e) { /* audio not available */ }
	};
	HD.alert = (d) => {
		const cfg = frappe.boot.fibersoft_helpdesk || {};
		if (!cint(cfg.realtime_toast)) return;
		const icon = { user_status: "check-circle", user_reply: "message-circle", agent_new: "inbox", agent_reply: "message-circle",
			agent_assign: "user-check", breach: "alert-triangle" }[d.kind] || "bell";
		const open = () => {
			if (cfg.is_agent && d.kind !== "user_reply" && d.kind !== "user_status") frappe.set_route("helpdesk-support", { ticket: d.ticket });
			else if (HD.panel) { HD.panel.open("mine"); HD.panel.open_ticket(d.ticket); }
			else frappe.set_route("Form", "HelpDesk Ticket", d.ticket);
		};
		if (cint(cfg.play_sound)) HD.play(cfg.sound);
		if (document.hidden && cint(cfg.desktop_notifications) && window.Notification && Notification.permission === "granted") {
			const n = new Notification(d.title, { body: d.from ? __("From {0}", [d.from]) : "", tag: d.ticket });
			n.onclick = () => { window.focus(); open(); n.close(); };
		}
		const $stack = $(".fhd-toasts").length ? $(".fhd-toasts") : $('<div class="fhd-toasts"></div>').appendTo(document.body);
		const $t = $(`<div class="fhd-toast k-${d.kind || "info"}"><span class="ic">${HD.icon(icon, 18)}</span>
			<div class="tx"><b>${HD.esc(d.title)}</b>${d.from ? `<small>${HD.esc(d.from)} · ${__("just now")}</small>` : ""}</div>
			<button class="op">${__("Open")}</button><button class="cl" aria-label="${__("Dismiss")}">${HD.icon("x", 14)}</button></div>`).appendTo($stack);
		const kill = () => $t.addClass("out").delay(250).queue(() => $t.remove());
		$t.find(".op").on("click", () => { open(); kill(); });
		$t.find(".cl").on("click", kill);
		setTimeout(kill, (cint(cfg.toast_seconds) || 7) * 1000);
	};
	HD.ask_desktop_permission = ($where) => {
		const cfg = frappe.boot.fibersoft_helpdesk || {};
		if (!cint(cfg.desktop_notifications) || !window.Notification || Notification.permission !== "default" || localStorage.getItem("fhd-ask-off")) return;
		const $b = $(`<div class="fhd-perm">${HD.icon("bell", 15)}<span>${__("Get desktop alerts for replies?")}</span><button class="fhd-link">${__("Enable")}</button><button class="fhd-link muted">${__("Not now")}</button></div>`).prependTo($where);
		$b.find(".fhd-link").first().on("click", () => Notification.requestPermission().then(() => $b.remove()));
		$b.find(".muted").on("click", () => { localStorage.setItem("fhd-ask-off", 1); $b.remove(); });
	};

	// ------------------------------------------------------------------ help button + panel
	class HelpPanel {
		constructor(cfg) {
			this.cfg = cfg;
			this.form = this.blank();
			this.size = localStorage.getItem("fhd-panel-size") || cfg.panel_size || "Standard";
			this.make_button();
			this.make_panel();
			frappe.realtime.on("fibersoft_hd_ticket", (d) => { if (!this.dead) this.on_update(d); });
			if (frappe.router && frappe.router.on) frappe.router.on("change", () => setTimeout(() => { if (!this.dead) this.route_visibility(); }, 0));
			setTimeout(() => this.route_visibility(), 0);
			if (cint(cfg.keyboard_shortcut)) {
				$(document).on("keydown.hd", (e) => {
					if ((e.ctrlKey || e.metaKey) && e.key === "/") { e.preventDefault(); this.toggle(); }
				});
			}
		}
		blank() {
			return { ticket_type: "Functional", priority: this.cfg.default_priority || "Medium", files: [] };
		}
		make_button() {
			const c = this.cfg, label = HD.esc(c.button_label || __("Help"));
			const shape = { Circle: "circle", "Rounded Square": "square", "Pill with Label": "pill", "Side Tab": "tab" }[c.button_shape] || "circle";
			this.shape = shape;
			const logo = c.button_logo ? `<img src="${HD.esc(c.button_logo)}" alt="">` : `<span class="fhd-fab-ic"></span>`;
			this.$fab = $(`<button type="button" class="fhd-fab fhd-shape-${shape}" aria-label="${label}">${logo}
				${["pill", "tab"].includes(shape) ? `<span class="fhd-fab-lbl">${label}</span>` : ""}
				${cint(c.show_tooltip) && !["pill", "tab"].includes(shape) ? `<span class="fhd-tip">${label}${cint(c.keyboard_shortcut) ? " · Ctrl+/" : ""}</span>` : ""}
				${cint(c.user_can_dismiss) ? `<span class="fhd-fab-dismiss" role="button" title="${__("Hide until next login")}">${HD.icon("x", 11)}</span>` : ""}
				<span class="fhd-badge" style="display:none"></span></button>`).appendTo(document.body);
			this.$fab.on("click", (e) => {
				if ($(e.target).closest(".fhd-fab-dismiss").length) { e.stopPropagation(); this.dismiss(); return; }
				if (this.just_dragged) { this.just_dragged = false; return; }
				this.toggle();
			});
			this.place_button();
			$(window).on("resize.fhdfab", frappe.utils.debounce ? frappe.utils.debounce(() => this.place_button(), 120) : () => this.place_button());
			if (cint(c.allow_drag)) this.enable_drag();
			if (cint(c.hide_on_scroll)) this.enable_scroll_hide();
			this.set_badge(c.unread);
			// entrance: wait for the delay, then animate in
			const anim = { "Fade In": "fade", "Slide Up": "slide", Pop: "pop", Bounce: "bounce" }[c.entrance_animation] || "";
			this.$fab.addClass("fhd-hidden-init");
			setTimeout(() => {
				this.$fab.removeClass("fhd-hidden-init");
				if (anim) this.$fab.addClass("fhd-enter-" + anim);
			}, Math.max(0, cint(c.show_delay)) * 1000 + 50);
		}
		is_small() { return window.innerWidth < (cint(this.cfg.mobile_breakpoint) || 768); }
		place_button() {
			// every position property is set with !important, so no other stylesheet can move the button
			const c = this.cfg, small = this.is_small(), el = this.$fab[0];
			let pos = c.button_position || "Bottom Right", size = c.button_size || "Medium", ox = cint(c.offset_x), oy = cint(c.offset_y);
			if (c.offset_x === undefined || c.offset_x === null || c.offset_x === "") ox = 22;
			if (c.offset_y === undefined || c.offset_y === null || c.offset_y === "") oy = 22;
			this.mobile_hidden = false;
			if (small) {
				const md = c.mobile_display || "Bottom Right";
				if (md === "Hide" || cint(c.show_on_mobile === undefined ? 1 : c.show_on_mobile) === 0) this.mobile_hidden = true;
				else if (md !== "Same as Desktop") pos = md;
				if (c.mobile_size && c.mobile_size !== "Same as Desktop") size = c.mobile_size;
				const mo = c.mobile_offset === undefined || c.mobile_offset === null || c.mobile_offset === "" ? 14 : cint(c.mobile_offset);
				ox = oy = mo;
			}
			const px = { Small: 44, Medium: 54, Large: 64 }[size] || 54;
			const wide = this.shape === "pill" || this.shape === "tab";
			const side = pos.includes("Left") ? "left" : pos.includes("Center") ? "center" : "right";
			const vert = pos.startsWith("Top") ? "top" : pos.startsWith("Middle") ? "middle" : "bottom";
			this.side = side;
			const st = { top: "auto", bottom: "auto", left: "auto", right: "auto", transform: "none", width: wide ? "auto" : px + "px",
				height: (this.shape === "tab" ? 40 : px) + "px", opacity: (cint(c.button_opacity) || 100) / 100,
				"z-index": cint(c.z_index) || 1040, position: "fixed", margin: "0" };
			const saved = cint(c.allow_drag) && !small && this.saved_spot();
			if (saved) {
				st.left = saved.x + "px"; st.top = saved.y + "px"; this.side = saved.x > window.innerWidth / 2 ? "right" : "left";
			} else {
				if (side === "center") { st.left = "50%"; st.transform = "translateX(-50%)"; } else st[side] = ox + "px";
				if (vert === "middle") { st.top = "50%"; st.transform = st.transform === "none" ? "translateY(-50%)" : "translate(-50%, -50%)"; }
				else st[vert] = oy + "px";
				if (this.shape === "tab" && vert === "middle" && side !== "center") {   // side tab hugs the edge, rotated
					st[side] = "0px";
					st.transform = side === "right" ? "translateY(-50%) rotate(-90deg) translateY(-100%)" : "translateY(-50%) rotate(90deg) translateY(-100%)";
					st["transform-origin"] = side === "right" ? "top right" : "top left";
				}
			}
			Object.entries(st).forEach(([k, v]) => el.style.setProperty(k, String(v), "important"));
			this.$fab.removeClass("fhd-side-left fhd-side-right fhd-side-center fhd-v-top fhd-v-middle fhd-v-bottom")
				.addClass(`fhd-side-${this.side} fhd-v-${vert}`);
			if (!this.$fab.find("img").length) this.$fab.find(".fhd-fab-ic").html(HD.icon(c.button_icon || "help-circle", Math.round(px * 0.45)));
			this.apply_visibility();
			this.$p && this.place_panel();
		}
		place_panel() {
			const ps = this.cfg.panel_side || "Same Side as Button";
			const left = ps === "Left" || (ps === "Same Side as Button" && this.side === "left");
			this.$p.toggleClass("fhd-panel-left", left);
		}
		saved_spot() {
			if (!cint(this.cfg.remember_drag) && !this.session_spot) return null;
			let p = this.session_spot;
			if (!p) { try { p = JSON.parse(localStorage.getItem("fhd-fab-spot") || "null"); } catch (e) { p = null; } }
			if (!p) return null;
			const w = this.$fab.outerWidth() || 54, h = this.$fab.outerHeight() || 54;   // keep it on screen after a resize
			return { x: Math.min(Math.max(4, p.x), window.innerWidth - w - 4), y: Math.min(Math.max(4, p.y), window.innerHeight - h - 4) };
		}
		enable_drag() {
			const el = this.$fab[0];
			let start = null;
			el.addEventListener("pointerdown", (e) => {
				if (e.button !== 0 || this.is_small()) return;
				const r = el.getBoundingClientRect();
				start = { px: e.clientX, py: e.clientY, x: r.left, y: r.top, moved: false };
			});
			window.addEventListener("pointermove", (e) => {
				if (!start || this.dead) return;
				const dx = e.clientX - start.px, dy = e.clientY - start.py;
				if (!start.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
				start.moved = true;
				this.$fab.addClass("fhd-dragging");
				const w = el.offsetWidth, h = el.offsetHeight;
				const x = Math.min(Math.max(4, start.x + dx), window.innerWidth - w - 4), y = Math.min(Math.max(4, start.y + dy), window.innerHeight - h - 4);
				["right", "bottom"].forEach((k) => el.style.setProperty(k, "auto", "important"));
				el.style.setProperty("transform", "none", "important");
				el.style.setProperty("left", x + "px", "important");
				el.style.setProperty("top", y + "px", "important");
				start.last = { x, y };
			});
			window.addEventListener("pointerup", () => {
				if (!start) return;
				if (start.moved && start.last) {
					this.just_dragged = true;
					this.session_spot = start.last;
					if (cint(this.cfg.remember_drag)) localStorage.setItem("fhd-fab-spot", JSON.stringify(start.last));
					this.$fab.removeClass("fhd-dragging");
					this.place_button();
				}
				start = null;
			});
			this.$fab.on("dblclick", (e) => {   // back to the position set in Settings
				e.preventDefault();
				this.session_spot = null;
				localStorage.removeItem("fhd-fab-spot");
				this.close();
				this.place_button();
			});
		}
		enable_scroll_hide() {
			let last = window.scrollY, timer;
			$(window).on("scroll.fhdfab", () => {
				const y = window.scrollY;
				this.$fab.toggleClass("fhd-scroll-hidden", y > last + 4 && y > 120);
				last = y;
				clearTimeout(timer);
				timer = setTimeout(() => this.$fab.removeClass("fhd-scroll-hidden"), 900);
			});
		}
		dismiss() {
			sessionStorage.setItem("fhd-dismissed", 1);
			this.apply_visibility();
			frappe.show_alert({ message: __("Help button hidden until next login. Press Ctrl + / to open help."), indicator: "blue" });
		}
		route_visibility() {
			try { this.route = HD.route_str(); } catch (e) { this.route = ""; }
			this.apply_visibility();
		}
		apply_visibility() {
			if (!this.$fab) return;
			// match what people see in the address bar (sales-invoice, sales-invoice/ACC-0001, query-report/General Ledger)
			// and the internal route (Form/Sales Invoice/...), case-insensitive
			const norm = (x) => decodeURIComponent(x || "").trim().toLowerCase().replace(/^\/?(app\/)?/, "").replace(/\s+/g, "-");
			const list = (v) => (v || "").split(/\n|,/).map(norm).filter(Boolean);
			const here = [norm(window.location.pathname), norm(this.route)];
			const hit = (h) => here.some((r) => r === h || r.startsWith(h + "/") || r.startsWith(h));
			const hide = list(this.cfg.hide_on_routes), only = list(this.cfg.show_on_routes);
			let show = !hide.some(hit);
			if (only.length && !only.some(hit)) show = false;
			if (this.mobile_hidden || sessionStorage.getItem("fhd-dismissed")) show = false;
			this.$fab.toggleClass("fhd-off", !show);
		}
		set_badge(n) {
			n = cint(n);
			if (cint(this.cfg.show_badge)) this.$fab.find(".fhd-badge").text(n > 9 ? "9+" : n).toggle(n > 0);
			this.$fab.toggleClass("fhd-pulsing", n > 0 && !!cint(this.cfg.pulse_on_unread));
			this.$p && this.$p.find(".fhd-mc").text(n || "").toggle(n > 0);
		}
		make_panel() {
			const c = this.cfg, tabs = [["home", "life-buoy", __("Home")], ["new", "plus", __("New")], ["mine", "inbox", __("My tickets")]];
			if (cint(c.show_kb)) tabs.push(["kb", "book-open", __("Articles")]);
			this.$shade = $(`<div class="fhd-shade"></div>`).appendTo(document.body).on("click", () => this.close());
			this.$p = $(`<div class="fhd-panel fhd-head-${(c.header_style || "Light").toLowerCase()}" role="dialog" aria-label="${HD.esc(c.widget_title || __("Help"))}">
				<div class="fhd-head">
					<div class="fhd-head-row"><span class="fhd-logo">${c.button_logo ? `<img src="${HD.esc(c.button_logo)}" alt="">` : HD.icon(c.button_icon || "help-circle", 18)}</span>
						<div class="fhd-head-tx"><h3>${HD.esc(c.widget_title || __("How can we help?"))}</h3>${cint(c.show_welcome) && c.welcome_text ? `<p>${HD.esc(c.welcome_text)}</p>` : ""}</div>
						<button class="fhd-ib fhd-size" title="${__("Resize")}"></button><button class="fhd-ib fhd-x" title="${__("Close")} (Esc)">${HD.icon("x", 16)}</button></div>
					<div class="fhd-tabs">${tabs.map(([k, i, l]) => `<button data-tab="${k}">${HD.icon(i, 14)}<span>${l}</span>${k === "mine" ? '<b class="fhd-mc" style="display:none"></b>' : ""}</button>`).join("")}</div>
				</div><div class="fhd-body"></div><div class="fhd-foot" style="display:none"></div></div>`).appendTo(document.body);
			this.$body = this.$p.find(".fhd-body");
			this.$foot = this.$p.find(".fhd-foot");
			this.$p.on("click", ".fhd-x", () => this.close());
			this.$p.on("click", ".fhd-size", () => this.set_size(this.size === "Wide" || this.size === "Centered Window" ? "Standard" : "Wide"));
			this.$p.on("click", "[data-tab]", (e) => this.show($(e.currentTarget).data("tab")));
			$(document).on("keydown.hd", (e) => { if (e.key === "Escape" && this.$p.hasClass("open")) this.close(); });
			this.set_size(this.size, true);
			this.set_badge(c.unread);
			this.place_panel();
		}
		set_size(size, quiet) {
			this.size = size;
			if (!quiet) localStorage.setItem("fhd-panel-size", size);
			this.$p.removeClass("sz-compact sz-standard sz-wide sz-centered-window").addClass("sz-" + size.toLowerCase().replace(/ /g, "-"));
			this.$p.find(".fhd-size").html(HD.icon(size === "Wide" || size === "Centered Window" ? "minimize" : "maximize", 15));
		}
		toggle() { this.$p.hasClass("open") ? this.close() : this.open(); }
		lift(on) {
			const z = cint(this.cfg.z_index) || 1040;
			this.$fab[0].style.setProperty("z-index", String(on ? Math.max(z, 1058) : z), "important");
		}
		open(tab) {
			this.capture_context();
			this.lift(true);
			this.$p.addClass("open");
			this.$shade.addClass("open");
			const first = { "My Tickets": "mine", "Help Articles": "kb", "New Ticket": "new" }[this.cfg.default_tab] || "home";
			return frappe.call(API + "get_panel_data").then((r) => {
				this.data = r.message;
				this.set_badge(this.data.unread);
				this.show(tab || (this.data.unread ? "mine" : this.tab || first));
				HD.ask_desktop_permission(this.$body);
			});
		}
		close() { this.$p.removeClass("open"); this.$shade.removeClass("open"); this.lift(false); }
		capture_context() {
			this.context = null;
			if (!cint(this.cfg.capture_context)) return;
			let route = [];
			try { route = frappe.get_route() || []; } catch (e) { route = []; }
			this.context = { page_route: HD.route_str() };
			if (route[0] === "Form" && window.cur_frm && cur_frm.doc && !cur_frm.is_new()) {
				Object.assign(this.context, { reference_doctype: cur_frm.doctype, reference_name: cur_frm.docname, label: `${__(cur_frm.doctype)} · ${cur_frm.docname}` });
			} else if (route.length) {
				this.context.label = route.filter((x) => typeof x === "string").map((x) => __(x)).join(" › ");
			}
		}
		show(tab) {
			this.tab = tab;
			this.ticket = this.current = null;
			this.$p.find("[data-tab]").removeClass("active").filter(`[data-tab="${tab}"]`).addClass("active");
			this.$foot.hide().empty();
			if (tab === "home") this.render_home();
			else if (tab === "new") this.render_new();
			else if (tab === "mine") this.render_mine();
			else this.render_kb();
		}

		// ---------------- home
		render_home() {
			const d = this.data, I = HD.icon, esc = HD.esc;
			const h = new Date().getHours();
			const hello = h < 12 ? __("Good morning") : h < 17 ? __("Good afternoon") : __("Good evening");
			const active = ["Open", "In Progress", "Waiting on User"].reduce((a, k) => a + cint((d.counts || {})[k]), 0);
			const promise = d.typical_response ? __("We typically reply in about {0}", [HD.mins(d.typical_response)]) : __("Our team replies right here");
			const tiles = [
				["question", "lightbulb", __("Ask a question"), __("How do I… / process help"), "#F59E0B"],
				["problem", "bug", __("Report a problem"), __("Error, bug or not working"), "#EF4444"],
				["mine", "inbox", __("My tickets"), active ? __("{0} active", [active]) : __("No active tickets"), "#3B82F6"],
			];
			if (cint(this.cfg.show_kb)) tiles.push(["kb", "book-open", __("Browse answers"), __("Guides from our team"), "#10B981"]);
			this.$body.html(`<div class="fhd-home">
				<div class="fhd-hello"><h4>${hello}${d.first_name ? ", " + esc(d.first_name) : ""}</h4>
					<p><span class="fhd-live"></span>${promise}</p></div>
				${cint(this.cfg.show_kb) ? `<div class="fhd-search fhd-home-search">${I("search", 15)}<input placeholder="${__("Search for answers…")}"></div>` : ""}
				<div class="fhd-tiles">${tiles.map(([k, ic, t, sub, col]) => `<button class="fhd-tile" data-go="${k}"><span class="fhd-tile-ic" style="color:${col};background:${col}17">${I(ic, 18)}</span>
					<b>${t}</b><small>${sub}</small>${k === "mine" && d.unread ? `<span class="fhd-new">${d.unread}</span>` : ""}</button>`).join("")}</div>
				${(d.recent || []).length ? `<div class="fhd-sec-h">${__("Your open tickets")}</div><div class="fhd-recent">${d.recent.map((t) => `<div class="fhd-item" data-t="${esc(t.name)}"><span class="fhd-sdot" style="background:${(HD.STATUS[t.status] || [])[2]}"></span>
					<div class="fhd-item-main"><div class="t">${esc(t.subject)}</div><div class="m"><span>${t.name}</span><span>${__(t.status)}</span><span>${HD.ago(t.modified)}</span></div></div>
					${t.user_unread ? `<span class="fhd-new">${__("New reply")}</span>` : I("chevron-right", 15, "muted")}</div>`).join("")}</div>` : ""}
			</div>`);
			this.$body.find("[data-go]").on("click", (e) => {
				const go = $(e.currentTarget).data("go");
				if (go === "question" || go === "problem") { this.form.ticket_type = go === "problem" ? "Technical" : "Functional"; this._type_pick = true; this.show("new"); }
				else this.show(go);
			});
			this.$body.find("[data-t]").on("click", (e) => this.open_ticket($(e.currentTarget).data("t")));
			this.$body.find(".fhd-home-search input").on("keydown", (e) => {
				if (e.key === "Enter" && e.target.value.trim()) { const q = e.target.value.trim(); this.show("kb"); this.$body.find(".fhd-search input").val(q).trigger("input"); }
			});
		}

		// ---------------- new ticket
		draft_key() { return "fhd-draft-" + frappe.session.user; }
		save_draft() {
			const f = this.form;
			try { localStorage.setItem(this.draft_key(), JSON.stringify({ subject: f.subject, description: f.description, ticket_type: f.ticket_type, category: f.category, priority: f.priority })); } catch (e) { /* storage full or blocked */ }
		}
		restore_draft() {
			if (this.form.subject || this.form.description) return;
			try {
				const draft = JSON.parse(localStorage.getItem(this.draft_key()) || "{}");
				if (this._type_pick) delete draft.ticket_type;
				Object.assign(this.form, draft);
			} catch (e) { /* ignore */ }
			this._type_pick = false;
		}
		route_hint() {
			const f = this.form, d = this.data || {};
			const cat = (d.categories || []).find((x) => x.name === f.category);
			const team = (cat && cat.default_team) || d.default_team;
			const target = (d.targets || {})[f.priority || "Medium"];
			const parts = [];
			if (team) parts.push(`${HD.icon("users", 13)} ${__("Goes to")} <b>${HD.esc(team)}</b>`);
			if (target) parts.push(`${HD.icon("clock", 13)} ${__("reply within {0}", [HD.mins(target[0] * 60)])}`);
			return parts.join('<span class="fhd-dotsep"></span>');
		}
		render_new() {
			this.restore_draft();
			const f = this.form, esc = HD.esc, c = this.cfg;
			const cats = (this.data.categories || []).filter((x) => x.ticket_type === "Both" || x.ticket_type === f.ticket_type);
			const cur = cats.find((x) => x.name === f.category);
			const style = c.topic_style || "Dropdown";
			const topic = style === "Dropdown"
				? `<div class="fhd-dd"><button class="fhd-dd-btn" type="button">${cur ? HD.cat_icon(cur.icon, cur.color) + `<span>${esc(__(cur.name))}</span>` : `<span class="fhd-ph">${HD.icon("tag", 15)} ${__("Choose a topic (optional)")}</span>`}${HD.icon("chevron-down", 15, "fhd-caret")}</button>
					<div class="fhd-dd-menu"><div class="fhd-dd-search">${HD.icon("search", 14)}<input placeholder="${__("Search topics")}"></div>
					${cats.map((x) => `<a data-cat="${esc(x.name)}" class="${x.name === f.category ? "active" : ""}">${HD.cat_icon(x.icon, x.color)}<span><b>${esc(__(x.name))}</b><small>${esc(x.description || "")}</small></span>${x.name === f.category ? HD.icon("check", 14) : ""}</a>`).join("")}</div></div>`
				: `<div class="fhd-cats ${style === "Grid" ? "grid" : ""}">${cats.map((x) => `<button class="fhd-cat ${f.category === x.name ? "active" : ""}" data-cat="${esc(x.name)}" title="${esc(x.description || "")}">${HD.cat_icon(x.icon, x.color, 13)}<span>${esc(__(x.name))}</span></button>`).join("")}</div>`;
			const prioRow = cint(c.allow_priority) ? `<div class="fhd-urg">${["Low", "Medium", "High", "Urgent"].map((p) =>
				`<button data-prio="${p}" class="${f.priority === p ? "active" : ""}" title="${__(p)}"><i style="background:${HD.PRIORITY[p]}"></i>${__(p)}</button>`).join("")}</div>` : "";
			this.$body.html(`<div class="fhd-form">
				<div class="fhd-seg big">
					<button data-type="Functional" class="${f.ticket_type === "Functional" ? "active" : ""}">${HD.icon("lightbulb", 15)}<span><b>${__("Question")}</b><small>${__("How do I…")}</small></span></button>
					<button data-type="Technical" class="${f.ticket_type === "Technical" ? "active" : ""}">${HD.icon("wrench", 15)}<span><b>${__("Problem")}</b><small>${__("Error or bug")}</small></span></button>
				</div>
				<div class="fhd-field fhd-topic"><label>${__("Topic")}</label>${topic}</div>
				<div class="fhd-field"><label>${__("Subject")}</label><input class="fhd-input" data-f="subject" maxlength="140" placeholder="${f.ticket_type === "Technical" ? __("e.g. Error when submitting a Sales Invoice") : __("e.g. How do I cancel a submitted invoice?")}" value="${esc(f.subject || "")}"><div class="fhd-suggest"></div></div>
				<div class="fhd-field"><label>${__("Details")}</label>
					<div class="fhd-box-in"><textarea data-f="description" rows="5" placeholder="${f.ticket_type === "Technical" ? __("What were you doing, what did you expect, and what happened? Paste the error or a screenshot.") : __("Describe what you want to do. Paste a screenshot if it helps.")}">${esc(f.description || "")}</textarea>
					<div class="fhd-files"></div>
					<div class="fhd-box-tools">${cint(c.allow_attachments) ? `<button class="fhd-tool" data-attach type="button">${HD.icon("paperclip", 14)}<span>${__("Attach")}</span></button><span class="fhd-hint">${HD.icon("image", 13)} ${__("Paste screenshots with Ctrl+V")}</span><input type="file" multiple hidden>` : ""}<span class="fhd-count"></span></div></div></div>
				<div class="fhd-row2">${prioRow ? `<div class="fhd-field"><label>${__("Urgency")}</label>${prioRow}</div>` : ""}</div>
				${this.context && this.context.label && !f.drop_context ? `<div class="fhd-ctx">${HD.icon("map-pin", 13)}<span>${__("From")} <b>${esc(this.context.label)}</b></span><button data-noctx title="${__("Don't attach this screen")}">${HD.icon("x", 13)}</button></div>` : ""}
			</div>`);
			this.$foot.show().html(`<span class="fhd-hint fhd-route">${this.route_hint() || __("Ctrl + Enter to send")}</span><button class="fhd-btn primary fhd-submit" title="Ctrl + Enter">${HD.icon("send", 15)}<span>${__("Send to Support")}</span></button>`);
			this.render_files();
			this.bind_new(cats);
			this.suggest();
			this.count();
		}
		bind_new(cats) {
			const f = this.form, $b = this.$body;
			$b.find("[data-type]").on("click", (e) => { this.keep(); f.ticket_type = $(e.currentTarget).data("type"); f.category = null; this.render_new(); });
			const pick = (name) => {
				this.keep();
				f.category = f.category === name ? null : name;
				const c = cats.find((x) => x.name === name);
				if (c && c.default_priority && f.category && !f.priority_set) f.priority = c.default_priority;
				this.render_new();
			};
			$b.find(".fhd-dd-btn").on("click", (e) => { e.stopPropagation(); $b.find(".fhd-dd").toggleClass("open"); $b.find(".fhd-dd-search input").trigger("focus"); });
			$b.find(".fhd-dd-search input").on("input", (e) => {
				const q = e.target.value.toLowerCase();
				$b.find(".fhd-dd-menu a").each((_, el) => $(el).toggle($(el).text().toLowerCase().includes(q))).removeClass("kb");
				$b.find(".fhd-dd-menu a:visible").first().addClass("kb");
			}).on("click", (e) => e.stopPropagation()).on("keydown", (e) => {
				const $items = $b.find(".fhd-dd-menu a:visible");
				let i = $items.index($items.filter(".kb"));
				if (e.key === "ArrowDown" || e.key === "ArrowUp") {
					e.preventDefault();
					i = e.key === "ArrowDown" ? Math.min(i + 1, $items.length - 1) : Math.max(i - 1, 0);
					$items.removeClass("kb").eq(i).addClass("kb")[0].scrollIntoView({ block: "nearest" });
				} else if (e.key === "Enter" && i >= 0) { e.preventDefault(); pick($items.eq(i).data("cat")); }
				else if (e.key === "Escape") { e.stopPropagation(); $b.find(".fhd-dd").removeClass("open"); }
			});
			$(document).off("click.hddd").on("click.hddd", () => $b.find(".fhd-dd").removeClass("open"));
			$b.find("[data-cat]").on("click", (e) => pick($(e.currentTarget).data("cat")));
			$b.find("[data-prio]").on("click", (e) => { this.keep(); f.priority = $(e.currentTarget).data("prio"); f.priority_set = 1; this.render_new(); });
			$b.find("[data-noctx]").on("click", () => { this.keep(); f.drop_context = 1; this.render_new(); });
			$b.find("[data-f]").on("input", (e) => {
				f[$(e.currentTarget).data("f")] = e.currentTarget.value;
				if ($(e.currentTarget).data("f") === "subject") this.suggest();
				this.count();
				clearTimeout(this._dt);
				this._dt = setTimeout(() => this.save_draft(), 400);
			}).on("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) this.submit(); });
			$b.find("[data-attach]").on("click", () => $b.find("input[type=file]")[0].click());
			$b.find("input[type=file]").on("change", (e) => this.add_files(e.target.files));
			const $box = $b.find(".fhd-box-in");
			$box.on("dragover", (e) => { e.preventDefault(); $box.addClass("over"); }).on("dragleave", () => $box.removeClass("over"))
				.on("drop", (e) => { e.preventDefault(); $box.removeClass("over"); if (cint(this.cfg.allow_attachments)) this.add_files(e.originalEvent.dataTransfer.files); });
			$b.find("textarea, input.fhd-input").on("paste", (e) => {
				if (!cint(this.cfg.allow_attachments)) return;
				const files = [...((e.originalEvent.clipboardData || {}).items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
				if (files.length) { e.preventDefault(); this.add_files(files.map((x, i) => new File([x], `screenshot-${Date.now()}-${i}.png`, { type: x.type }))); }
			});
			this.$foot.find(".fhd-submit").on("click", () => this.submit());
		}
		count() {
			const n = (this.form.description || "").length;
			this.$body.find(".fhd-count").text(n ? n + " " + __("chars") : "");
		}
		keep() { this.$body.find("[data-f]").each((_, el) => (this.form[$(el).data("f")] = el.value)); }
		add_files(list) { [...list].forEach((f) => this.form.files.push(f)); this.render_files(); }
		render_files() {
			const $f = this.$body.find(".fhd-files").empty();
			this.form.files.forEach((file, i) => {
				const img = /^image\//.test(file.type);
				const $el = $(`<span class="fhd-file">${img ? "<img>" : HD.icon("file-text", 14)}<span>${HD.esc(file.name)}</span><button title="${__("Remove")}">${HD.icon("x", 12)}</button></span>`).appendTo($f);
				if (img) $el.find("img")[0].src = URL.createObjectURL(file);
				$el.find("button").on("click", () => { this.form.files.splice(i, 1); this.render_files(); });
			});
		}
		suggest() {
			clearTimeout(this._st);
			const text = this.form.subject || "";
			const $s = this.$body.find(".fhd-suggest");
			if (!cint(this.cfg.show_kb) || text.trim().length < 4) return $s.empty();
			this._st = setTimeout(() => frappe.call(API + "search_articles", { text }).then((r) => {
				const rows = r.message || [];
				$s.html(rows.length ? `<div class="fhd-sugg"><div class="fhd-sugg-h">${HD.icon("sparkles", 13)} ${__("Might already be answered")}</div>${rows.map((a) => `<a data-art="${HD.esc(a.name)}">${HD.icon("file-text", 13)}<span>${HD.esc(a.title)}</span>${HD.icon("chevron-right", 13)}</a>`).join("")}</div>` : "");
				$s.find("[data-art]").on("click", (e) => this.open_article($(e.currentTarget).data("art"), "new"));
			}), 400);
		}
		async submit() {
			this.keep();
			const f = this.form;
			if (!(f.subject || "").trim() || !(f.description || "").trim()) {
				frappe.show_alert({ message: __("Please add a subject and some details"), indicator: "orange" });
				this.$body.find((f.subject || "").trim() ? "textarea" : "input.fhd-input").trigger("focus");
				return;
			}
			const $btn = this.$foot.find(".fhd-submit").prop("disabled", true);
			$btn.find("span").text(__("Sending…"));
			try {
				const ctx = f.drop_context ? {} : this.context || {};
				const r = await frappe.call(API + "create_ticket", {
					subject: f.subject, description: f.description, ticket_type: f.ticket_type, category: f.category,
					priority: f.priority_set || f.category ? f.priority : null, page_route: ctx.page_route,
					reference_doctype: ctx.reference_doctype, reference_name: ctx.reference_name,
					client_info: `${navigator.userAgent.slice(0, 300)} · ${window.screen.width}x${window.screen.height}`,
				});
				const t = r.message;
				if (f.files.length) await HD.upload(t.name, f.files);
				this.form = this.blank();
				try { localStorage.removeItem(this.draft_key()); } catch (e) { /* ignore */ }
				this.$foot.hide();
				this.$body.html(`<div class="fhd-success"><span class="fhd-success-ic">${HD.icon("check", 28)}</span><h4>${__("Ticket {0} sent", [t.name])}</h4>
					<p>${HD.esc(this.cfg.success_message || "")}</p>
					<div class="fhd-success-meta">${t.assigned_to_name ? `<span>${HD.icon("user", 13)} ${HD.esc(t.assigned_to_name)}</span>` : ""}
					${t.response_by ? `<span>${HD.icon("clock", 13)} ${__("Reply expected by {0}", [frappe.datetime.str_to_user(t.response_by)])}</span>` : ""}</div>
					<div class="fhd-success-act"><button class="fhd-btn primary" data-open>${__("View ticket")}</button><button class="fhd-btn" data-again>${HD.icon("plus", 14)} ${__("New ticket")}</button></div></div>`);
				this.$body.find("[data-open]").on("click", () => this.open_ticket(t.name));
				this.$body.find("[data-again]").on("click", () => this.render_new());
			} finally {
				$btn.prop("disabled", false).find("span").text(__("Send to Support"));
			}
		}

		// ---------------- my tickets
		render_mine(filter) {
			this.filter = filter || this.filter || "Active";
			const counts = this.data.counts || {};
			const active = ["Open", "In Progress", "Waiting on User"].reduce((a, k) => a + cint(counts[k]), 0);
			this.$body.html(`<div class="fhd-mine-top"><div class="fhd-search">${HD.icon("search", 14)}<input placeholder="${__("Search my tickets")}"></div>
				<div class="fhd-chips">${[["Active", active], ["Resolved", counts.Resolved], ["Closed", counts.Closed], ["All", null]].map(([s, n]) =>
					`<button data-flt="${s}" class="${this.filter === s ? "active" : ""}">${__(s)}${n ? ` <b>${n}</b>` : ""}</button>`).join("")}</div></div><div class="fhd-list"></div>`);
			this.$body.find("[data-flt]").on("click", (e) => this.render_mine($(e.currentTarget).data("flt")));
			const load = (search) => frappe.call(API + "get_my_tickets", { status: this.filter, search }).then((r) => {
				const rows = r.message || [];
				const $l = this.$body.find(".fhd-list");
				if (!rows.length) return $l.html(`<div class="fhd-empty">${HD.icon("inbox", 30)}<div>${__("No tickets here")}</div><button class="fhd-btn primary" data-new>${HD.icon("plus", 14)} ${__("Raise a ticket")}</button></div>`)
					.find("[data-new]").on("click", () => this.show("new"));
				$l.html(rows.map((t) => `<div class="fhd-item" data-t="${HD.esc(t.name)}"><span class="fhd-sdot" style="background:${(HD.STATUS[t.status] || [])[2]}"></span>
					<div class="fhd-item-main"><div class="t">${HD.esc(t.subject)}</div>
					<div class="m"><span>${t.name}</span><span>${__(t.status)}</span><span>${HD.ago(t.modified)}</span>${t.assigned_to_name ? `<span>${HD.icon("user", 11)} ${HD.esc(t.assigned_to_name)}</span>` : ""}</div></div>
					${t.user_unread ? `<span class="fhd-new">${__("New reply")}</span>` : HD.icon("chevron-right", 15, "muted")}</div>`).join(""));
				$l.find("[data-t]").on("click", (e) => this.open_ticket($(e.currentTarget).data("t")));
			});
			let tm;
			this.$body.find(".fhd-search input").on("input", (e) => { clearTimeout(tm); tm = setTimeout(() => load(e.target.value), 300); });
			load();
		}
		open_ticket(name) {
			this.current = name;
			this.$p.find("[data-tab]").removeClass("active").filter('[data-tab="mine"]').addClass("active");
			return frappe.call(API + "get_ticket", { name }).then((r) => this.render_ticket(r.message));
		}
		render_ticket(t) {
			const esc = HD.esc;
			this.ticket = t;
			this.current = t.name;
			let banner = "";
			if (t.status === "Resolved" && t.is_owner) {
				banner = `<div class="fhd-banner ok">${HD.icon("check-circle", 18)}<div><b>${__("We think this is fixed.")}</b><span>${__("Is everything working now?")}</span>
					<div class="fhd-banner-act"><button class="fhd-btn primary sm" data-act="fixed">${HD.icon("check", 14)} ${__("Yes, it's fixed")}</button>${t.can_reopen ? `<button class="fhd-btn sm" data-act="reopen">${HD.icon("rotate-ccw", 14)} ${__("Still a problem")}</button>` : ""}</div></div></div>`;
			} else if (t.status === "Waiting on User") {
				banner = `<div class="fhd-banner wait">${HD.icon("hourglass", 18)}<div><b>${__("Waiting for your reply")}</b><span>${__("Support needs more information to continue.")}</span></div></div>`;
			}
			let rate = "";
			if (["Resolved", "Closed"].includes(t.status) && t.is_owner && !t.rating && t.can_rate) {
				rate = `<div class="fhd-rate"><b>${__("How was our support?")}</b><div class="fhd-stars">${[1, 2, 3, 4, 5].map((i) => `<span data-star="${i}">${HD.icon("star", 24)}</span>`).join("")}</div>
					<textarea class="fhd-input" rows="2" placeholder="${__("Anything we could do better? (optional)")}"></textarea><button class="fhd-btn primary sm" data-rate>${__("Submit rating")}</button></div>`;
			} else if (t.rating) {
				rate = `<div class="fhd-rated">${__("You rated")} <span>${HD.icon("star", 14).repeat(Math.round(t.rating * 5))}</span></div>`;
			}
			this.$body.html(`<div class="fhd-tview">
				<button class="fhd-back" data-back>${HD.icon("chevron-left", 15)} ${__("My tickets")}</button>
				<div class="fhd-tcard"><div class="fhd-tcard-top">${t.category ? HD.cat_icon(t.category_icon, t.category_color, 15) : ""}<div><div class="t">${esc(t.subject)}</div>
					<div class="m"><span>${t.name}</span><span>${__("opened")} ${HD.ago(t.opened_on)}</span>${t.assigned_to_name ? `<span>${HD.icon("user", 11)} ${esc(t.assigned_to_name)}</span>` : ""}</div></div></div>
					<div class="fhd-tcard-pills">${HD.pill(t.status)}${HD.prio(t.priority)}<span class="fhd-pill fhd-pill-o">${HD.icon(t.ticket_type === "Technical" ? "wrench" : "lightbulb", 11)}${__(t.ticket_type)}</span></div>
					<div class="fhd-desc">${t.description || ""}</div>${(t.files || []).length ? `<div class="fhd-atts">${t.files.map(HD.att).join("")}</div>` : ""}</div>
				${this.stepper(t)}${banner}${HD.thread_html(t.replies)}${rate}
				${t.status === "Closed" && t.can_reopen && t.is_owner && (t.rating || !t.can_rate) ? `<div class="fhd-center"><button class="fhd-btn sm" data-act="reopen">${HD.icon("rotate-ccw", 14)} ${__("Reopen ticket")}</button></div>` : ""}</div>`);
			const closedForGood = t.status === "Closed" && !t.can_reopen;
			this.$foot.show().html(closedForGood
				? `<div class="fhd-closed">${HD.icon("archive", 14)} ${__("This ticket is closed.")} <a data-new>${__("Raise a new ticket")}</a></div>`
				: `<div class="fhd-compose"><div class="fhd-files"></div><div class="fhd-compose-row">
					${cint(this.cfg.allow_attachments) ? `<button class="fhd-ib" data-attach title="${__("Attach")}">${HD.icon("paperclip", 16)}</button><input type="file" multiple hidden>` : ""}
					<textarea rows="1" placeholder="${__("Write a reply…")}"></textarea><button class="fhd-send" data-send title="${__("Send")} (Ctrl+Enter)">${HD.icon("send", 16)}</button></div></div>`);
			this.reply_files = [];
			this.$body.scrollTop(1e6);
			this.bind_ticket(t);
		}
		stepper(t) {
			const order = ["Open", "In Progress", "Resolved", "Closed"];
			const at = t.status === "Waiting on User" ? 1 : order.indexOf(t.status);
			const steps = [[__("Submitted"), t.opened_on], [t.status === "Waiting on User" ? __("Waiting on you") : __("In progress"), t.first_responded_on],
				[__("Resolved"), t.resolved_on], [__("Closed"), t.closed_on]];
			const final = ["Resolved", "Closed"].includes(t.status);
			const done = (i) => i < at || (i === at && final);
			return `<div class="fhd-steps">${steps.map(([l, dt], i) => `<div class="fhd-step ${done(i) ? "done" : i === at ? "cur" : ""} ${i === 1 && t.status === "Waiting on User" ? "wait" : ""}">
				<span class="b">${done(i) ? HD.icon("check", 11) : ""}</span><b>${l}</b><small>${dt && i <= at ? frappe.datetime.str_to_user(String(dt).slice(0, 10)) : ""}</small></div>`).join("")}</div>`;
		}
		bind_ticket(t) {
			this.$body.find("[data-back]").on("click", () => this.show("mine"));
			this.$body.find("[data-act]").on("click", (e) => this.action($(e.currentTarget).data("act")));
			let stars = 0;
			this.$body.find("[data-star]").on("click", (e) => {
				stars = cint($(e.currentTarget).data("star"));
				this.$body.find("[data-star]").each((_, el) => $(el).toggleClass("on", cint($(el).data("star")) <= stars));
			});
			this.$body.find("[data-rate]").on("click", () => {
				if (!stars) return frappe.show_alert({ message: __("Tap the stars to rate"), indicator: "orange" });
				frappe.call(API + "user_action", { ticket: t.name, action: "rate", rating: stars, feedback: this.$body.find(".fhd-rate textarea").val() })
					.then(() => { frappe.show_alert({ message: __("Thank you for your feedback!"), indicator: "green" }); this.open_ticket(t.name); });
			});
			this.$foot.find("[data-new]").on("click", () => this.show("new"));
			const $ta = this.$foot.find("textarea");
			$ta.on("input", () => { $ta[0].style.height = "auto"; $ta[0].style.height = Math.min($ta[0].scrollHeight, 140) + "px"; });
			this.$foot.find("[data-attach]").on("click", () => this.$foot.find("input[type=file]")[0].click());
			this.$foot.find("input[type=file]").on("change", (e) => { this.reply_files.push(...e.target.files); this.render_reply_files(); });
			$ta.on("paste", (e) => {
				const files = [...((e.originalEvent.clipboardData || {}).items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
				if (files.length && cint(this.cfg.allow_attachments)) { e.preventDefault(); this.reply_files.push(...files.map((x, i) => new File([x], `screenshot-${Date.now()}-${i}.png`, { type: x.type }))); this.render_reply_files(); }
			}).on("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) this.send_reply(); });
			this.$foot.find("[data-send]").on("click", () => this.send_reply());
		}
		render_reply_files() {
			const $f = this.$foot.find(".fhd-files").empty();
			this.reply_files.forEach((f, i) => $(`<span class="fhd-file">${HD.icon("file-text", 13)}<span>${HD.esc(f.name)}</span><button>${HD.icon("x", 12)}</button></span>`).appendTo($f)
				.find("button").on("click", () => { this.reply_files.splice(i, 1); this.render_reply_files(); }));
		}
		async send_reply() {
			const msg = (this.$foot.find("textarea").val() || "").trim();
			if (!msg && !this.reply_files.length) return;
			const $b = this.$foot.find("[data-send]").prop("disabled", true);
			try {
				const files = this.reply_files.length ? await HD.upload(this.ticket.name, this.reply_files) : [];
				await frappe.call(API + "add_reply", { ticket: this.ticket.name, message: msg, attachments: JSON.stringify(files) });
				this.open_ticket(this.ticket.name);
			} finally { $b.prop("disabled", false); }
		}
		action(act) {
			const t = this.ticket;
			if (act === "fixed") return frappe.call(API + "user_action", { ticket: t.name, action: "close" }).then(() => this.open_ticket(t.name));
			if (act === "reopen") {
				frappe.prompt({ fieldname: "msg", fieldtype: "Small Text", label: __("What is still not working?"), reqd: 1 }, (v) =>
					frappe.call(API + "user_action", { ticket: t.name, action: "reopen" })
						.then(() => frappe.call(API + "add_reply", { ticket: t.name, message: v.msg }))
						.then(() => this.open_ticket(t.name)), __("Reopen Ticket"), __("Reopen"));
			}
		}

		// ---------------- knowledge base
		render_kb() {
			this.$body.html(`<div class="fhd-search">${HD.icon("search", 14)}<input placeholder="${__("Search answers from our team")}"></div><div class="fhd-kb"></div>`);
			const $l = this.$body.find(".fhd-kb");
			const load = (text) => {
				if (!text || text.length < 3) return $l.html(`<div class="fhd-empty">${HD.icon("book-open", 30)}<div>${__("Type at least 3 letters to search help articles.")}</div></div>`);
				frappe.call(API + "search_articles", { text, limit: 15 }).then((r) => {
					const rows = r.message || [];
					$l.html(rows.length ? rows.map((a) => `<div class="fhd-item" data-art="${HD.esc(a.name)}"><span class="fhd-cat-ic">${HD.icon("file-text", 14)}</span><div class="fhd-item-main"><div class="t">${HD.esc(a.title)}</div><div class="m"><span>${HD.esc(a.category || "")}</span><span>${a.views || 0} ${__("views")}</span></div></div>${HD.icon("chevron-right", 15, "muted")}</div>`).join("")
						: `<div class="fhd-empty">${HD.icon("search", 26)}<div>${__("Nothing found.")}</div><button class="fhd-btn primary" data-new>${__("Ask our team")}</button></div>`);
					$l.find("[data-art]").on("click", (e) => this.open_article($(e.currentTarget).data("art"), "kb"));
					$l.find("[data-new]").on("click", () => { this.form.subject = text; this.show("new"); });
				});
			};
			let tm;
			this.$body.find(".fhd-search input").on("input", (e) => { clearTimeout(tm); tm = setTimeout(() => load(e.target.value.trim()), 300); });
			load("");
		}
		open_article(name, back) {
			if (back === "new") this.keep();
			frappe.call(API + "get_article", { name }).then((r) => {
				const a = r.message;
				this.$foot.hide();
				this.$body.html(`<button class="fhd-back" data-back>${HD.icon("chevron-left", 15)} ${__("Back")}</button>
					<article class="fhd-article"><h4>${HD.esc(a.title)}</h4>${a.content || ""}</article>
					<div class="fhd-helpful"><span>${__("Did this answer your question?")}</span><button class="fhd-btn sm" data-help="1">${HD.icon("thumbs-up", 14)} ${__("Yes")}</button><button class="fhd-btn sm" data-help="0">${HD.icon("thumbs-down", 14)} ${__("No, ask support")}</button></div>`);
				this.$body.find("[data-back]").on("click", () => this.show(back));
				this.$body.find("[data-help]").on("click", (e) => {
					const yes = cint($(e.currentTarget).data("help"));
					frappe.call(API + "article_feedback", { name, helpful: yes });
					if (yes) { frappe.show_alert({ message: __("Glad it helped!"), indicator: "green" }); this.close(); } else this.show("new");
				});
			});
		}
		on_update(d) {
			frappe.call(API + "get_config").then((r) => this.set_badge((r.message || {}).unread));
			if (!this.$p.hasClass("open")) return;
			if (this.current === d.name) this.open_ticket(d.name);
			else if (this.tab === "mine" && !this.current) this.render_mine();
		}
	}

	// Settings saved by an admin: rebuild the button for everyone who has the desk open
	HD.reload_config = () => frappe.call({ method: API + "get_config", type: "GET" }).then((r) => {
		try {
			const cfg = r.message;
			if (!cfg) return;
			frappe.boot.fibersoft_helpdesk = cfg;
			HD.apply_theme(cfg);
			if (HD.panel) {
				HD.panel.dead = true;
				HD.panel.$fab.remove(); HD.panel.$p.remove(); HD.panel.$shade.remove();
				$(window).off(".fhdfab"); $(document).off("keydown.hd");
				HD.panel = null;
			}
			if (cfg.enabled) { HD.panel = new HelpPanel(cfg); HD.open = (tab) => HD.panel.open(tab); }
		} catch (e) { console.warn("Help Desk:", e); }
	});

	// everything is guarded: a problem in the help widget must never stop the desk from working
	$(document).on("app_ready", () => {
		try {
			const cfg = frappe.boot && frappe.boot.fibersoft_helpdesk;
			if (!cfg || frappe.session.user === "Guest") return;
			HD.apply_theme(cfg);
			frappe.realtime.on("fibersoft_hd_alert", (d) => { try { HD.alert(d); } catch (e) { console.warn("Help Desk:", e); } });
			frappe.realtime.on("fibersoft_hd_settings", () => HD.reload_config());
			if (cfg.enabled && !HD.panel) {
				HD.panel = new HelpPanel(cfg);
				HD.open = (tab) => HD.panel.open(tab);
			}
		} catch (e) {
			console.warn("Help Desk widget could not start:", e);
		}
	});
})();
