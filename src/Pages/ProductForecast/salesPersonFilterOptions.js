/**
 * Collect unique salesperson emails from Forecast table rows.
 * @param {Array} rows
 * @param {string} field - e.g. "assign_to_email" or "assigned_to"
 */
export const extractUniqueEmailsFromRows = (rows, field = "assign_to_email") => {
  const emails = new Set();
  (rows || []).forEach((row) => {
    const value = row?.[field];
    if (Array.isArray(value)) {
      value.forEach((email) => {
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
 */
export const buildSalesPersonFilterOptions = (
  profileUsers,
  rows,
  field = "assign_to_email",
) => {
  const emails = new Set();

  (profileUsers || []).forEach((user) => {
    if (typeof user === "string" && user.trim()) {
      emails.add(user.trim());
      return;
    }
    if (user?.email) emails.add(String(user.email).trim());
  });

  extractUniqueEmailsFromRows(rows, field).forEach((email) => {
    if (email) emails.add(email);
  });

  return Array.from(emails)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
};
