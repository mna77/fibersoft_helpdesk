frappe.query_reports["HelpDesk Target Compliance"] = {
	filters: [
		{ fieldname: "from_date", label: __("From"), fieldtype: "Date", reqd: 1, default: frappe.datetime.add_months(frappe.datetime.get_today(), -3) },
		{ fieldname: "to_date", label: __("To"), fieldtype: "Date", reqd: 1, default: frappe.datetime.get_today() },
		{ fieldname: "group_by", label: __("Group By"), fieldtype: "Select", options: "Priority\nType\nTopic\nTeam\nMonth", default: "Priority" },
	],
	formatter(value, row, col, data, fmt) {
		value = fmt(value, row, col, data);
		if (data && ["resp_pct", "res_pct"].includes(col.fieldname) && data[col.fieldname] != null) {
			const v = data[col.fieldname];
			return `<span style="font-weight:700;color:${v >= 90 ? "#059669" : v >= 70 ? "#d97706" : "#dc2626"}">${value}</span>`;
		}
		return value;
	},
};
