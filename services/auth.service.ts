import api from "./api";
import type {RegisterRequest,LoginRequest,AuthResponse,User} from "@/types/auth";

export const registerCompany = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/register",data);
  return response.data;
};

export const loginUser = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login",data);
  const { access_token } = response.data;
  if (!access_token) {
    throw new Error("Authentication token was not received");
  }
  localStorage.setItem("access_token", access_token);
  return response.data;
};


export const getCurrentUser =  async (): Promise<User> => {
  const response = await api.get<User>("/auth/me",);
  return response.data;
};

export const logoutUser = (): void => {
  localStorage.removeItem("access_token");
};