export class ValidationError extends Error {}
export function moneyCents(value: unknown): number {
  if (typeof value !== "string" || !/^\d{1,10}(\.\d{1,2})?$/.test(value)) throw new ValidationError("Enter a valid non-negative amount (maximum two decimal places).");
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export function netCents(basic: number, allowances: number, overtime: number, deductions: number) {
  const net = basic + allowances + overtime - deductions;
  if (!Number.isSafeInteger(net) || net < 0 || net > 999999999999) throw new ValidationError("Net salary is outside the allowed range.");
  return net;
}
export function validMonth(value: string) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value.slice(0,4) >= "1000"; }
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.slice(0,4) < "1000") return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
