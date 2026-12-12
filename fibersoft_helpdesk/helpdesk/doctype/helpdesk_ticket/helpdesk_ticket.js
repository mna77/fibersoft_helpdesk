// Ticket form: summary card + full conversation with reply box (agents) or link to the help panel (users).
frappe.ui.form.on("HelpDesk Ticket", {
	setup(frm) {
		frm.set_query("assigned_to", () => ({ query: "fibersoft_helpdesk.agent.agent_query" }));
		frm.set_query("category", () => ({ filters: { is_active: 1 } }));
	},
	refresh(frm) {
		const HD = fibersoft_helpdesk;
		HD.apply_theme && HD.apply_theme();
		const agent = frm.doc.__onload && frm.doc.__onload.is_agent;
		if (frm.is_new()) return;
		const d = frm.doc, done = ["Resolved", "Closed"].includes(d.status);
		frm.get_field("summary_html").$wrapper.html(`<div class="fhd-tcard"><div class="fhd-tcard-pills" style="margin:0;align-items:center;font-size:12px;color:var(--fhd-muted)">${HD.pill(d.status)} ${HD.prio(d.priority)} ${HD.sla(d.sla_status)}
			<span>${__("First response")}: <b>${d.first_responded_on ? HD.mins(d.response_minutes) : HD.due(d.response_by, done) || "—"}</b></span>
			<span>${__("Resolution")}: <b>${d.resolved_on ? HD.mins(d.resolution_minutes) : HD.due(d.resolution_by, done || d.status === "Waiting on User") || "—"}</b></span>
			${d.assigned_to_name ? `<span>${HD.icon("user-check", 12)} ${HD.esc(d.assigned_to_name)}</span>` : ""}${d.reopen_count ? `<span>${HD.icon("rotate-ccw", 12)} ${__("reopened {0}×", [d.reopen_count])}</span>` : ""}</div></div>`);
		frappe.call("fibersoft_helpdesk.api.get_ticket", { name: d.name }).then((r) => {
			const t = r.message, $w = frm.get_field("conversation_html").$wrapper;
			const count = (t.replies || []).length;
			$w.html(`<div class="fhd-conv">
				<div class="fhd-conv-head">${HD.icon("message-circle", 15)}<b>${__("Conversation")}</b>
					<span class="fhd-conv-count">${count === 1 ? __("1 reply") : __("{0} replies", [count])}</span><span style="flex:1"></span>
					${HD.pill(d.status)}</div>
				<div class="fhd-conv-body">
					<div class="fhd-msg-row">${HD.avatar(t.raised_by_name || t.raised_by)}<div class="fhd-msg"><div class="who">${HD.esc(t.raised_by_name || t.raised_by)} <span>${__("original request")} · ${HD.ago(t.opened_on)}</span></div>
						<div class="body">${t.description || ""}</div></div></div>
					${count ? `<div style="height:12px"></div>${HD.thread_html(t.replies, { agent_view: agent })}` : `<div class="fhd-conv-empty">${HD.icon("clock", 14)}${__("No replies yet")}</div>`}
					${(t.files || []).length ? `<div class="fhd-conv-files"><span>${HD.icon("paperclip", 13)}${__("Attachments")}</span><div class="fhd-atts">${t.files.map(HD.att).join("")}</div></div>` : ""}
				</div></div>`);
			if (agent && !["Closed"].includes(d.status)) {
				HD.mount_reply($w, t, { on_sent: () => frm.reload_doc() });
			} else if (!agent && HD.panel) {
				$(`<div class="fhd-conv-foot">${HD.icon("message-circle", 14)}<span>${__("Want to add something?")}</span><button class="fhd-btn sm primary">${__("Reply in Help Panel")}</button></div>`)
					.appendTo($w).find("button").on("click", () => { HD.panel.open("mine"); HD.panel.open_ticket(d.name); });
			}
			const body = $w.find(".fhd-conv-body")[0];
			if (body) body.scrollTop = body.scrollHeight;
		});
		if (agent) {
			frm.add_custom_button(__("Open in Support Desk"), () => frappe.set_route("helpdesk-support", { ticket: d.name }));
			if (d.assigned_to !== frappe.session.user && !done) {
				frm.add_custom_button(__("Take it"), () => frappe.call("fibersoft_helpdesk.agent.assign_to_me", { name: d.name }).then(() => frm.reload_doc()));
			}
			if (done) {
				frm.add_custom_button(d.kb_article ? __("Open Article") : __("Save as Article"), () =>
					d.kb_article ? frappe.set_route("Form", "HelpDesk Article", d.kb_article)
						: frappe.call("fibersoft_helpdesk.agent.make_article", { ticket: d.name }).then((r) => frappe.set_route("Form", "HelpDesk Article", r.message)));
			}
			if (d.reference_doctype && d.reference_name) {
				frm.add_custom_button(__("Open {0}", [__(d.reference_doctype)]), () => frappe.set_route("Form", d.reference_doctype, d.reference_name));
			}
		} else if (fibersoft_helpdesk.panel) {
			frm.add_custom_button(__("Reply in Help Panel"), () => { fibersoft_helpdesk.panel.open("mine"); fibersoft_helpdesk.panel.open_ticket(d.name); });
		}
	},
});
