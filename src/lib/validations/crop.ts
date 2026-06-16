import { z } from "zod";

export const cropCreateSchema = z.object({
  growBedId: z.string().min(1),
  cropTypeId: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  plantedAt: z.coerce.date(),
  transplantedAt: z.coerce.date().optional()
});

export const cropLogCreateSchema = z.object({
  note: z.string().trim().max(1000).optional(),
  imageUrl: z.string().url().optional(),
  height: z.coerce.number().positive().optional(),
  leafCount: z.coerce.number().int().nonnegative().optional()
});
