/**
 * Normalize and sanitize name input
 * @param {string} name - Raw name input
 * @returns {string} - Normalized name
 */
export function normalizeName(name) {
  if (typeof name !== "string") {
    return "";
  }

  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-z\s]/g, "");
}
