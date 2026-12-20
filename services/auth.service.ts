import api from "./api";
import type {RegisterRequest,LoginRequest,AuthResponse,} from "@/types/auth";

export const registerCompany = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/register",data);
  return response.data;
};

export const loginUser = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login",data);
  return response.data;
};


export const getCurrentUser = async (token: string) => {
  const response = await api.get("/auth/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};