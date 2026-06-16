import { ControlActionType, RuleOperator, SensorType } from "@prisma/client";
import { z } from "zod";

export const controlRuleCreateSchema = z.object({
  sensorType: z.nativeEnum(SensorType),
  operator: z.nativeEnum(RuleOperator),
  threshold: z.coerce.number(),
  actionType: z.nativeEnum(ControlActionType),
  controlDeviceId: z.string().min(1),
  durationSeconds: z.coerce.number().int().positive().optional(),
  cooldownSeconds: z.coerce.number().int().min(30).default(300),
  enabled: z.boolean().default(true)
});

export const controlRuleUpdateSchema = controlRuleCreateSchema.partial();
