import type { Crop, CropType, SensorReading } from "@prisma/client";

type CropWithType = Crop & { cropType: CropType };

export function predictCropGrowth(crop: CropWithType, riskyReadings: SensorReading[]) {
  const plantedAt = crop.plantedAt.getTime();
  const now = Date.now();
  const daysElapsed = Math.max(0, Math.floor((now - plantedAt) / 86_400_000));
  const riskPenaltyDays = Math.min(10, Math.ceil(riskyReadings.length / 24));
  const expectedHarvestAt = new Date(
    plantedAt + (crop.cropType.growthDays + riskPenaltyDays) * 86_400_000
  );

  return {
    daysElapsed,
    baseGrowthDays: crop.cropType.growthDays,
    riskPenaltyDays,
    expectedHarvestAt,
    progressPercent: Math.min(
      100,
      Math.round((daysElapsed / (crop.cropType.growthDays + riskPenaltyDays)) * 100)
    )
  };
}
