import { z } from "zod";

export const insertContactMessageSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  subject: z.string(),
  message: z.string()
});

export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = InsertContactMessage & { id: string; createdAt: Date };
