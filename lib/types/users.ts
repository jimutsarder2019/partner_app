export interface User {
  emp_id?: number;
  person_id: number;
  first_name: string;
  last_name: string;
  middle_name: string;
  cell_phone: string;
  email: string;
  is_defualt_admin?: number;
  roles: Role[];
  b2baccounts: B2BAccount[];
  accountAccess?: string[];
  status?: number | null;
}
export interface Role {
  role_id: number | null;
  emp_type?: string;
  role_name: string | null;
  b2baccounts: B2BAccount[];
  emp_type_id?: number;
  emp_type_name?: string;
}
export interface B2BAccount {
  id: number;
  name: string;
}
