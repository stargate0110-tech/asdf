import { SensorType } from "@prisma/client";
import { z } from "zod";
import { createMqttClient } from "@/src/lib/mqtt/client";
import { prisma } from "@/src/lib/prisma/client";

const payloadSchema = z.object({
  sensorType: z.nativeEnum(SensorType),
  value: z.number(),
  unit: z.string().min(1),
  measuredAt: z.string().datetime()
});

function parseTopic(topic: string) {
  const match = topic.match(/^aquagrow\/farms\/([^/]+)\/devices\/([^/]+)\/sensors$/);
  if (!match) {
    return null;
  }
  return { farmId: match[1], deviceId: match[2] };
}

const client = createMqttClient("aquagrow-mqtt-subscriber");

client.on("connect", () => {
  client.subscribe("aquagrow/farms/+/devices/+/sensors", { qos: 1 });
  console.log("MQTT subscriber connected.");
});

client.on("message", async (topic, message) => {
  try {
    const topicParts = parseTopic(topic);
    if (!topicParts) {
      return;
    }

    const payload = payloadSchema.parse(JSON.parse(message.toString()));
    const device = await prisma.device.findFirst({
      where: { id: topicParts.deviceId, farmId: topicParts.farmId }
    });

    if (!device) {
      console.warn(`Unknown device: ${topicParts.deviceId}`);
      return;
    }

    const sensor = await prisma.sensor.upsert({
      where: {
        deviceId_type: {
          deviceId: device.id,
          type: payload.sensorType
        }
      },
      update: {
        unit: payload.unit
      },
      create: {
        deviceId: device.id,
        type: payload.sensorType,
        unit: payload.unit,
        name: payload.sensorType
      }
    });

    await prisma.$transaction([
      prisma.device.update({
        where: { id: device.id },
        data: { status: "ONLINE", lastSeenAt: new Date() }
      }),
      prisma.sensorReading.create({
        data: {
          sensorId: sensor.id,
          value: payload.value,
          measuredAt: new Date(payload.measuredAt)
        }
      })
    ]);
  } catch (error) {
    console.error("Failed to handle MQTT sensor payload.", error);
  }
});
