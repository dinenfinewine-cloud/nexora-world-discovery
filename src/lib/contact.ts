import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address").max(255, "Email is too long"),
  subject: z.string().trim().max(150, "Subject is too long"),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(2000, "Message is too long"),
  // Hidden field: people leave it empty, bots fill it in.
  website: z.string().max(200),
});

export type ContactInput = z.infer<typeof contactSchema>;
