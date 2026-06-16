import { z } from "zod";

export const cuidSchema = z.string().min(1);

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: z.string().optional()
});

export function parseJson<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  body: unknown
): z.infer<TSchema> {
  return schema.parse(body);
}
