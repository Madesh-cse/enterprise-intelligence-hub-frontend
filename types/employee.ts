export type EmployeeRole =| "ORGANIZATION_OWNER"| "ADMIN"| "MANAGER"| "EMPLOYEE"| "VIEWER";

export interface Employee {
  user_id: string;
  full_name: string;
  email: string;
  role: EmployeeRole;
  is_active: boolean;
}

export interface EmployeeListResponse {
  total: number;
  members: Employee[];
}

export interface CreateInvitationRequest {
  email: string;
  role: EmployeeRole;
}

export interface Invitation {
  id: string;
  email: string;
  role: EmployeeRole;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expires_at: string;
  invitation_token: string;
}

export interface CreateInvitationResponse {
  message: string;
  invitation: Invitation;
}