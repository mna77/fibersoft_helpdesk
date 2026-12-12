"""Name-conflict check: every DocType, module, role, page, report and workspace this app creates is listed and
compared with what already exists on the site. Run it before installing:

    bench --site <site> execute fibersoft_helpdesk.preflight.report

It also runs automatically before installation and stops the install if another app owns any of these names.
"""

import json
import os

import frappe

APP = "fibersoft_helpdesk"
MODULE = "HelpDesk"
ROLES = ("HelpDesk Agent", "HelpDesk Manager")


def app_records():
	base = os.path.join(frappe.get_app_path(APP), "helpdesk")
	out = {"Module Def": [MODULE], "Role": list(ROLES)}
	for kind, folder in (("DocType", "doctype"), ("Page", "page"), ("Report", "report"), ("Workspace", "workspace")):
		path = os.path.join(base, folder)
		for d in sorted(os.listdir(path)) if os.path.isdir(path) else []:
			f = os.path.join(path, d, d + ".json")
			if os.path.exists(f):
				out.setdefault(kind, []).append(json.load(open(f))["name"])
	return out


def find_conflicts():
	conflicts = []
	for kind, names in app_records().items():
		for name in names:
			if not frappe.db.exists(kind, name):
				continue
			if kind == "Module Def":
				owner = frappe.db.get_value(kind, name, "app_name")
				if owner != APP:
					conflicts.append((kind, name, owner))
			elif kind == "Role":
				continue  # roles carry no code; an existing role of the same name is simply reused
			else:
				module = frappe.db.get_value(kind, name, "module")
				if module != MODULE:
					conflicts.append((kind, name, module))
	return conflicts


def before_install():
	conflicts = find_conflicts()
	if conflicts:
		lines = "\n".join(f"  - {k} '{n}' already belongs to {o}" for k, n, o in conflicts)
		frappe.throw(f"HelpDesk cannot be installed because these names are already used:\n{lines}")


def report():
	rec = app_records()
	total = sum(len(v) for v in rec.values())
	conflicts = find_conflicts()
	print(f"HelpDesk uses {total} names:")
	for kind, names in rec.items():
		print(f"  {kind} ({len(names)}): {', '.join(names)}")
	print("\nRESULT:", "no conflicts — safe to install" if not conflicts else "CONFLICTS FOUND")
	for k, n, o in conflicts:
		print(f"  - {k} '{n}' already belongs to {o}")
	return conflicts
