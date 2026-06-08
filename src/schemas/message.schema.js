import z from "zod";

export const createMessageSchema = z.object({
    content: z.string().trim().min(1, "Message cannot be empty").max(2000, "Message too long"),
    reply_to_message_id: z.string().uuid().optional()
});