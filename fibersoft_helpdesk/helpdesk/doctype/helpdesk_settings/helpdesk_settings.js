// HelpDesk Settings: live preview of the help button + panel header, test buttons, setup status.
const HD_PREVIEW_FIELDS = ["button_icon", "button_logo", "button_label", "button_shape", "button_size", "button_position", "button_opacity",
	"theme_preset", "primary_color", "accent_color", "header_style", "font_family", "corner_style", "widget_title", "welcome_text", "show_welcome",
	"show_badge", "pulse_on_unread", "panel_size", "density", "offset_x", "offset_y", "panel_side", "show_on_mobile", "mobile_display", "mobile_size", "mobile_offset"];

// tiny screen map: where the button sits (and which side the panel opens) on a desktop and on a phone
function fhd_screen_map(d, mobile) {
	const HD = fibersoft_helpdesk;
	let pos = d.button_position || "Bottom Right";
	if (mobile) {
		const md = d.mobile_display || "Bottom Right";
		if (md === "Hide" || !cint(d.show_on_mobile)) return `<div class="fhd-map fhd-map-phone"><div class="fhd-map-off">${HD.icon("eye-off", 16)}<span>${__("Hidden")}</span></div><small>${__("Phone")}</small></div>`;
		if (md !== "Same as Desktop") pos = md;
	}
	const side = pos.includes("Left") ? "left" : pos.includes("Center") ? "center" : "right";
	const vert = pos.startsWith("Top") ? "top" : pos.startsWith("Middle") ? "middle" : "bottom";
	const W = mobile ? 74 : 200, H = mobile ? 130 : 124, scale = mobile ? 0.5 : 0.3;
	const off = Math.max(3, Math.round((mobile ? cint(d.mobile_offset || 14) : cint(d.offset_x || 22)) * scale));
	const offy = Math.max(3, Math.round((mobile ? cint(d.mobile_offset || 14) : cint(d.offset_y || 22)) * scale));
	const dot = { position: "absolute" };
	if (side === "center") { dot.left = "50%"; dot.transform = "translateX(-50%)"; } else dot[side] = off + "px";
	if (vert === "middle") { dot.top = "50%"; dot.transform = (dot.transform ? "translate(-50%,-50%)" : "translateY(-50%)"); } else dot[vert] = offy + "px";
	const ps = d.panel_side || "Same Side as Button";
	const pleft = ps === "Left" || (ps === "Same Side as Button" && side === "left");
	const css = Object.entries(dot).map(([k, v]) => `${k}:${v}`).join(";");
	return `<div class="fhd-map ${mobile ? "fhd-map-phone" : ""}"><div class="fhd-map-scr" style="width:${W}px;height:${H}px">
		<i class="fhd-map-bar"></i>${mobile ? "" : `<i class="fhd-map-pan" style="${pleft ? "left" : "right"}:4px"></i>`}
		<i class="fhd-map-dot" style="${css}"></i></div><small>${mobile ? __("Phone") : __("Desktop")} · ${__(pos)}</small></div>`;
}

frappe.ui.form.on("HelpDesk Settings", {
	refresh(frm) {
		const HD = fibersoft_helpdesk;
		frm.add_custom_button(__("Create Default Teams & Topics"), () => frappe.call({ method: "fibersoft_helpdesk.install.setup_defaults", freeze: true })
			.then(() => { frappe.show_alert({ message: __("Defaults ready"), indicator: "green" }); frm.reload_doc(); }), __("Tools"));
		frm.add_custom_button(__("Test Pop-up Alert"), () => {
			const keep = frappe.boot.fibersoft_helpdesk;
			frappe.boot.fibersoft_helpdesk = Object.assign({}, keep, frm.doc, { realtime_toast: 1 });
			HD.alert({ ticket: "HD-TEST", title: __("Your ticket HD-TEST is resolved — please confirm and rate"), kind: "user_status", from: frappe.session.user_fullname });
			frappe.boot.fibersoft_helpdesk = keep;
		}, __("Tools"));
		frm.add_custom_button(__("Test Sound"), () => HD.play(frm.doc.sound), __("Tools"));
		frm.add_custom_button(__("Reset My Button Position"), () => {
			localStorage.removeItem("fhd-fab-spot");
			sessionStorage.removeItem("fhd-dismissed");
			if (HD.panel) { HD.panel.session_spot = null; HD.panel.place_button(); }
			frappe.show_alert({ message: __("Help button is back in its default place"), indicator: "green" });
		}, __("Tools"));
		frm.add_custom_button(__("Support Desk"), () => frappe.set_route("helpdesk-support"));
		frm.trigger("preview");
		Promise.all([frappe.db.count("HelpDesk Team"), frappe.db.count("HelpDesk Topic"), frappe.db.count("Has Role", { filters: { role: "HelpDesk Agent" } })])
			.then(([teams, cats, agents]) => {
				const chip = (ok, t) => `<span class="fhd-pill" style="background:${ok ? "#ECFDF5" : "#FEF2F2"};color:${ok ? "#047857" : "#B91C1C"}">${HD.icon(ok ? "check" : "x", 11)}${t}</span>`;
				frm.get_field("setup_html").$wrapper.html(`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
					${chip(teams, __("{0} teams", [teams]))}${chip(cats, __("{0} topics", [cats]))}${chip(agents, __("{0} agents", [agents]))}${chip((frm.doc.sla_rules || []).length, __("Response targets"))}</div>`);
			});
	},
	preview(frm) {
		const HD = fibersoft_helpdesk, d = frm.doc;
		const colors = HD.apply_theme(Object.assign({}, frappe.boot.fibersoft_helpdesk, d));
		const size = { Small: 44, Medium: 54, Large: 64 }[d.button_size] || 54;
		const shape = { Circle: "circle", "Rounded Square": "square", "Pill with Label": "pill", "Side Tab": "pill" }[d.button_shape] || "circle";
		const logo = d.button_logo ? `<img src="${HD.esc(d.button_logo)}" alt="">` : HD.icon(d.button_icon || "help-circle", Math.round(size * 0.45));
		const head = (d.header_style || "Light").toLowerCase();
		frm.get_field("preview_html").$wrapper.html(`<div style="display:flex;gap:24px;align-items:flex-end;flex-wrap:wrap;background:var(--fhd-canvas);border:1px dashed var(--fhd-line);border-radius:12px;padding:18px;">
			<div class="fhd-panel open fhd-head-${head}" style="position:relative;inset:auto;transform:none;width:340px;height:auto;opacity:1;pointer-events:none">
				<div class="fhd-head"><div class="fhd-head-row"><span class="fhd-logo">${d.button_logo ? `<img src="${HD.esc(d.button_logo)}">` : HD.icon(d.button_icon || "help-circle", 18)}</span>
				<div class="fhd-head-tx"><h3>${HD.esc(d.widget_title || "")}</h3>${cint(d.show_welcome) ? `<p>${HD.esc(d.welcome_text || "")}</p>` : ""}</div><span class="fhd-ib">${HD.icon("x", 16)}</span></div>
				<div class="fhd-tabs"><button class="active">${HD.icon("plus", 14)}${__("New")}</button><button>${HD.icon("inbox", 14)}${__("My tickets")}</button><button>${HD.icon("book-open", 14)}${__("Articles")}</button></div></div>
				<div class="fhd-body" style="padding:12px"><div class="fhd-seg big"><button class="active">${HD.icon("lightbulb", 15)}<span><b>${__("Question")}</b><small>${__("How do I…")}</small></span></button><button>${HD.icon("wrench", 15)}<span><b>${__("Problem")}</b><small>${__("Error or bug")}</small></span></button></div></div>
				<div class="fhd-foot"><span class="fhd-hint">${__("Ctrl + Enter to send")}</span><span class="fhd-btn primary">${HD.icon("send", 15)}${__("Send to Support")}</span></div></div>
			<div style="display:flex;flex-direction:column;gap:12px;align-items:center">
				<div style="display:flex;gap:12px;align-items:flex-end">${fhd_screen_map(d, false)}${fhd_screen_map(d, true)}</div>
				<span class="fhd-fab fhd-shape-${shape} ${cint(d.pulse_on_unread) ? "fhd-pulsing" : ""}" style="position:relative;width:${shape === "pill" ? "auto" : size + "px"};height:${size}px;opacity:${(cint(d.button_opacity) || 100) / 100}">${logo}
				${shape === "pill" ? `<span class="fhd-fab-lbl">${HD.esc(d.button_label || __("Help"))}</span>` : ""}${cint(d.show_badge) ? '<span class="fhd-badge">2</span>' : ""}</span>
				<div class="fhd-hint" style="margin-top:8px;justify-content:center">${__("Theme")}: ${HD.esc(d.theme_preset || "")} · <i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${colors.primary}"></i><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${colors.accent}"></i></div>
			</div></div>`);
	},
});
HD_PREVIEW_FIELDS.forEach((f) => frappe.ui.form.on("HelpDesk Settings", f, (frm) => frm.trigger("preview")));
