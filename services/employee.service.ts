import api from "@/services/api";
import type {EmployeeRole, EmployeeListResponse,CreateInvitationRequest,CreateInvitationResponse } from "@/types/employee";

export interface UpdateEmployeeRoleRequest{
  role: EmployeeRole;
}

export const getEmployees = async (): Promise<EmployeeListResponse> => {
  const response = await api.get<EmployeeListResponse>("/organizations/members");
  return response.data;
};

export const createInvitation = async (data: CreateInvitationRequest): Promise<CreateInvitationResponse> => {
  const response = await api.post<CreateInvitationResponse>("/invitations",data);
  return response.data;
};

export const updateEmployeeRole = async (userId: string,data: UpdateEmployeeRoleRequest) => {
  const response = await api.patch(`/organizations/members/${userId}/role`,data);
  return response.data;
};

export const suspendEmployee = async (userId: string) => {
  const response = await api.patch(`/organizations/members/${userId}/suspend`);
  return response.data;
};

export const reactivateEmployee = async (userId: string) => {
  const response = await api.patch(`/organizations/members/${userId}/activate`);
  return response.data;
};

export const removeEmployee = async (userId: string) => {
  const response = await api.delete(`/organizations/members/${userId}`);
  return response.data;
};