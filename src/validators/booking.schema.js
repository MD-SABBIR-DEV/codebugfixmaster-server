import { z } from "zod";

export const SLOTS = ["10:00", "11:00", "15:00", "16:00", "20:00", "21:00"];

export const bookingSchema = z.object({
  serviceId: z.string().regex(/^[a-f\d]{24}$/i),
  date: z.iso.date(),
  slot: z.enum(SLOTS),
  problem: z.string().trim().min(10),
  tried: z.string().trim().min(10),
});
export const statusSchema = z.object({
  status: z.enum(["approved", "cancelled"]),
});
export const prescriptionSchema = z.object({
  mistakeType: z.enum([
    "state",
    "async",
    "database",
    "auth",
    "syntax",
    "other",
  ]),
  mistake: z.string().min(5),
  cause: z.string().min(5),
  fix: z.string().min(5),
  practice: z.string().min(5),
});
export const editBookingSchema = bookingSchema.pick({
  problem: true,
  tried: true,
});
