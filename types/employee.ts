export type EmployeeStatus = "Active" | "Inactive";

export type Employee = {
  id: number;
  user_id: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  joining_date: string;
  basic_salary: number;
  status: EmployeeStatus;
};

export type EmployeeFormData = {
  employee_code: string;
  full_name: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  designation: string;
  joining_date: string;
  basic_salary: string;
  status: EmployeeStatus;
};