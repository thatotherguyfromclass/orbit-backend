import z from "zod";

export const updateProfileSchema = z.object({
    display_name: z.string().trim().min(2, "Display name must be at least 2 characters").max(50, "Display name cannot be more than 50 characters").optional(),
    bio: z.string().trim().optional(),
    avatar_url: z.string().optional()
});