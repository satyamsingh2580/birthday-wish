/**
 * Formats a Date or timestamp into "DD . MM . YYYY" using local calendar getters
 * so cards created around midnight display the exact local calendar day.
 */
export function formatCardDate(dateInput = new Date()) {
  const date =
    dateInput instanceof Date
      ? dateInput
      : new Date(dateInput || Date.now());
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const dd = String(safeDate.getDate()).padStart(2, '0');
  const mm = String(safeDate.getMonth() + 1).padStart(2, '0');
  const yyyy = safeDate.getFullYear();

  return `${dd} . ${mm} . ${yyyy}`;
}
