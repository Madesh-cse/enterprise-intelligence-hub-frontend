import { z } from "zod";

export const registerSchema = z.object({
  company_name: z
    .string()
    .min(2, "Company name must contain at least 2 characters")
    .max(150, "Company name is too long"),

  full_name: z
    .string()
    .min(2, "Full name must contain at least 2 characters")
    .max(150, "Full name is too long"),

  email: z
    .string()
    .email("Enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password is too long"),

  industry: z
    .string()
    .max(100, "Industry name is too long")
    .optional(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email("Enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password is too long"),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;