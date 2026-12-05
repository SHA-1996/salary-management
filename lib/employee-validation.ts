import type { EmployeeFormData } from "../types/employee";

export function validateEmployee(
  data: EmployeeFormData,
  isNew: boolean
): string | null {

  if (!data || typeof data !== "object") {
    return "Invalid employee information.";
  }

  const fields = [
    data.employee_code,
    data.full_name,
    data.email,
    data.password,
    data.phone,
    data.department,
    data.designation,
    data.joining_date,
    data.basic_salary,
  ];

  if (fields.some((field) => typeof field !== "string")) {
    return "Invalid field values.";
  }

  if (!data.employee_code.trim()) {
    return "Employee code is required.";
  }

  if (data.employee_code.trim().length > 20) {
    return "Employee code is too long.";
  }

  if (!data.full_name.trim()) {
    return "Full name is required.";
  }

  if (data.full_name.trim().length > 100) {
    return "Full name is too long.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    !emailPattern.test(data.email.trim()) ||
    data.email.trim().length > 100
  ) {
    return "Enter a valid email address.";
  }

  if (isNew || data.password !== "") {
    if (
      data.password.length < 8 ||
      Buffer.byteLength(data.password, "utf8") > 72
    ) {
      return "Password must have at least 8 characters and no more than 72 bytes.";
    }
  }

  if (data.phone.trim().length > 20) {
    return "Phone number is too long.";
  }

  if (
    data.department.trim().length > 100 ||
    data.designation.trim().length > 100
  ) {
    return "Department or designation is too long.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.joining_date)) {
    return "Enter a valid joining date.";
  }

  const date = new Date(data.joining_date);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== data.joining_date
  ) {
    return "Enter a valid joining date.";
  }

  if (
    !/^\d+(\.\d{1,2})?$/.test(data.basic_salary) ||
    Number(data.basic_salary) <= 0 ||
    Number(data.basic_salary) > 9999999999.99
  ) {
    return "Enter a valid basic salary greater than zero.";
  }

  if (
    data.status !== "Active" &&
    data.status !== "Inactive"
  ) {
    return "Invalid employee status.";
  }

  return null;
}