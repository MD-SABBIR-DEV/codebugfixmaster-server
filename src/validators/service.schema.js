import { z } from "zod";

export const serviceSchema = z.object({
  title: z.string().trim().min(5),
  description: z.string().trim().min(20),
  category: z.enum(["react", "node", "database", "auth", "other"]),
  price: z.number().min(10),
});
export const updateServiceSchema = serviceSchema.partial();
