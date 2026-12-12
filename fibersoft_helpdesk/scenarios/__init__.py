"""Help Desk business scenarios. They CREATE DEMO USERS AND TICKETS, so they only run on a test site:

    bench --site <test-site> set-config allow_tests true
    bench --site <test-site> execute fibersoft_helpdesk.scenarios.run_all
"""

import frappe


def run_all():
	if not frappe.conf.allow_tests:
		frappe.throw("Scenarios create demo data. Enable them on a TEST site: bench --site <site> set-config allow_tests true")
	from fibersoft_helpdesk.scenarios import scenario

	frappe.set_user("Administrator")
	scenario.run()
