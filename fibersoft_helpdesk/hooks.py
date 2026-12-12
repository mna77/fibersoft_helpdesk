app_name = "fibersoft_helpdesk"
app_title = "HelpDesk"
app_publisher = "Fibersoft"
app_description = "Help Desk: users raise functional and technical queries, the support team resolves them"
app_email = "info@fibersoft.online"
app_license = "mit"

app_include_css = ["/assets/fibersoft_helpdesk/css/fibersoft_helpdesk.css"]
app_include_js = ["/assets/fibersoft_helpdesk/js/fibersoft_helpdesk.js"]

boot_session = "fibersoft_helpdesk.api.boot_session"
before_install = "fibersoft_helpdesk.preflight.before_install"
after_install = "fibersoft_helpdesk.install.after_install"
after_migrate = "fibersoft_helpdesk.install.after_migrate"

permission_query_conditions = {
	"HelpDesk Ticket": "fibersoft_helpdesk.permissions.ticket_query",
	"HelpDesk Article": "fibersoft_helpdesk.permissions.article_query",
}
has_permission = {
	"HelpDesk Ticket": "fibersoft_helpdesk.permissions.ticket_has_permission",
	"HelpDesk Article": "fibersoft_helpdesk.permissions.article_has_permission",
}

scheduler_events = {
	"cron": {"*/15 * * * *": ["fibersoft_helpdesk.tasks.update_sla_status"]},
	"daily": ["fibersoft_helpdesk.tasks.auto_close_resolved"],
}

# app tile on the Apps screen (v15) and the desktop / apps screen (v16); shown to support agents
add_to_apps_screen = [
	{
		"name": "fibersoft_helpdesk",
		"logo": "/assets/fibersoft_helpdesk/images/helpdesk.svg",
		"title": "HelpDesk",
		"route": "/app/helpdesk-support",
		"has_permission": "fibersoft_helpdesk.permissions.is_agent",
	}
]
