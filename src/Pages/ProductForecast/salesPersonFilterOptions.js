/**
 * Collect unique salesperson emails from Forecast table rows.
 * @param {Array} rows
 * @param {string} field - e.g. "assign_to_email" or "assigned_to"
 */
export var extractUniqueEmailsFromRows = function (rows, field) {
  var emailField = field || "assign_to_email";
  var emails = new Set();
  (rows || []).forEach(function (row) {
    if (!row) return;
    var value = row[emailField];
    if (Array.isArray(value)) {
      value.forEach(function (email) {
        if (email) emails.add(String(email).trim());
      });
    } else if (typeof value === "string" && value.trim()) {
      emails.add(value.trim());
    }
  });
  return emails;
};

/**
 * Build Filter By Sales Person options from:
 * 1) auth profile list (sales_customer_user_forecast) — works on prod after login
 * 2) emails visible in the currently loaded Forecast rows — keeps table names in sync
 *
 * Avoids a heavy page=all fetch that often times out on prod.
 * Written without ?? / ?. for older CRA babel in crm-frontend.
 */
export var buildSalesPersonFilterOptions = function (
  profileUsers,
  rows,
  field,
) {
  var emailField = field || "assign_to_email";
  var emails = new Set();

  (profileUsers || []).forEach(function (user) {
    if (typeof user === "string" && user.trim()) {
      emails.add(user.trim());
      return;
    }
    if (user && user.email) emails.add(String(user.email).trim());
  });

  extractUniqueEmailsFromRows(rows, emailField).forEach(function (email) {
    if (email) emails.add(email);
  });

  return Array.from(emails)
    .filter(Boolean)
    .sort(function (a, b) {
      return a.localeCompare(b, undefined, { sensitivity: "base" });
    });
};
