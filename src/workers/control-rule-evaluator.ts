import { RuleOperator } from "@prisma/client";
import { publishControlCommand } from "@/src/lib/mqtt/publisher";
import { prisma } from "@/src/lib/prisma/client";

function matches(operator: RuleOperator, current: number, threshold: number) {
  switch (operator) {
    case "LT":
      return current < threshold;
    case "LTE":
      return current <= threshold;
    case "GT":
      return current > threshold;
    case "GTE":
      return current >= threshold;
    case "EQ":
      return current === threshold;
  }
}

async function evaluateOnce() {
  const rules = await prisma.controlRule.findMany({
    where: { enabled: true },
    include: { controlDevice: { include: { device: true } } }
  });

  for (const rule of rules) {
    const latest = await prisma.sensorReading.findFirst({
      where: {
        sensor: {
          type: rule.sensorType,
          device: { farmId: rule.farmId }
        }
      },
      orderBy: { measuredAt: "desc" }
    });

    if (!latest) {
      continue;
    }

    const now = Date.now();
    const lastTriggeredAt = rule.lastTriggeredAt?.getTime() ?? 0;
    const cooldownMs = rule.cooldownSeconds * 1000;
    const isCoolingDown = now - lastTriggeredAt < cooldownMs;
    const current = Number(latest.value);
    const threshold = Number(rule.threshold);

    if (!matches(rule.operator, current, threshold) || isCoolingDown) {
      continue;
    }

    const command = {
      commandId: crypto.randomUUID(),
      controlType: rule.controlDevice.type,
      action: rule.actionType,
      durationSeconds: rule.durationSeconds ?? undefined
    };

    try {
      await publishControlCommand(
        rule.farmId,
        rule.controlDevice.deviceId,
        command
      );
      await prisma.$transaction([
        prisma.controlRule.update({
          where: { id: rule.id },
          data: { lastTriggeredAt: new Date() }
        }),
        prisma.controlLog.create({
          data: {
            controlRuleId: rule.id,
            controlDeviceId: rule.controlDeviceId,
            command: JSON.stringify(command),
            status: "SENT"
          }
        })
      ]);
    } catch (error) {
      await prisma.controlLog.create({
        data: {
          controlRuleId: rule.id,
          controlDeviceId: rule.controlDeviceId,
          command: JSON.stringify(command),
          status: "FAILED",
          responsePayload: { error: String(error) }
        }
      });
    }
  }
}

setInterval(() => {
  evaluateOnce().catch((error) => console.error("Control evaluator failed.", error));
}, 10_000);

console.log("Control rule evaluator started.");
