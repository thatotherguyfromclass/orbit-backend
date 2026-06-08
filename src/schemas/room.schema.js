import z from "zod"

export const createRoomSchema = z.object({
    name: z.string().trim().min(2, "Room name must be at least 2 characters").max(100, "Room name cannot be more than a 100 characters")
});