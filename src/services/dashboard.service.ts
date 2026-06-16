import { SensorType } from "@prisma/client";
import { prisma } from "@/src/lib/prisma/client";
import { sensorRepository } from "@/src/repositories/sensor.repository";

const sensorOrder: SensorType[] = [
  "PH",
  "EC",
  "WATER_TEMP",
  "DISSOLVED_OXYGEN",
  "LIGHT",
  "AIR_TEMP",
  "HUMIDITY"
];

export async function getDashboardSummary(farmId: string) {
  const [latestSensors, activeCrops, unreadNotifications, devices] = await Promise.all([
    sensorRepository.findLatestByFarm(farmId),
    prisma.crop.count({ where: { growBed: { farmId }, status: "GROWING" } }),
    prisma.notification.count({ where: { farmId, readAt: null } }),
    prisma.device.groupBy({
      by: ["status"],
      where: { farmId },
      _count: true
    })
  ]);

  return {
    activeCrops,
    unreadNotifications,
    devices,
    sensors: latestSensors.sort(
      (a, b) => sensorOrder.indexOf(a.type) - sensorOrder.indexOf(b.type)
    )
  };
}
