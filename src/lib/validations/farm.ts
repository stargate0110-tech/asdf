import { z } from "zod";

export const farmCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  location: z.string().trim().max(120).optional()
});

export const farmUpdateSchema = farmCreateSchema.partial();
