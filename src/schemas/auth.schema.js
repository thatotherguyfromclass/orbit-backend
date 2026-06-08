import z from "zod";

export const registerSchema = z.object({
    username: z.string().trim().min(2, "Username must be at least 2 characters").max(50, "Username cannot be more than 50 characters"),
    password: z.string().min(8, "Password must be at least 8 characters")
});

export const loginSchema = z.object({
    username: z.string().trim(),
    password: z.string()
});