import type { Crop, CropType, DecisionSeverity, Prisma, SensorType } from "@prisma/client";
import { prisma } from "@/src/lib/prisma/client";

type ManagedMetric =
  | "PH"
  | "WATER_TEMP"
  | "DISSOLVED_OXYGEN"
  | "NITRATE"
  | "LIGHT"
  | "HUMIDITY"
  | "FEED_AMOUNT";

type MetricRange = {
  min: number;
  max: number;
  unit: string;
};

type MetricReading = {
  type: ManagedMetric;
  value: number;
  unit: string;
  measuredAt: Date;
  sensorName: string;
};

type ControlActionSuggestion = {
  capability: "AUTO" | "MANUAL" | "CHECK";
  targetDeviceType?: string;
  action: string;
  durationSeconds?: number;
  safetyNote: string;
};

type MetricFinding = {
  metric: ManagedMetric;
  label: string;
  status: "NORMAL" | "LOW" | "HIGH" | "MISSING";
  severity: DecisionSeverity;
  currentValue: number | null;
  unit: string;
  recommendedRange: MetricRange;
  reason: string;
  likelyCauses: string[];
  controlActions: ControlActionSuggestion[];
  growthImpact: string;
  evidence: string[];
};

type CropWithType = Crop & { cropType: CropType };

const metricLabels: Record<ManagedMetric, string> = {
  PH: "pH",
  WATER_TEMP: "수온",
  DISSOLVED_OXYGEN: "용존산소(DO)",
  NITRATE: "질산염(NO3)",
  LIGHT: "조도",
  HUMIDITY: "습도",
  FEED_AMOUNT: "급이량"
};

const fallbackRanges: Record<ManagedMetric, MetricRange> = {
  PH: { min: 5.8, max: 6.8, unit: "pH" },
  WATER_TEMP: { min: 18, max: 24, unit: "°C" },
  DISSOLVED_OXYGEN: { min: 5, max: 9, unit: "mg/L" },
  NITRATE: { min: 40, max: 120, unit: "mg/L" },
  LIGHT: { min: 12000, max: 24000, unit: "lux" },
  HUMIDITY: { min: 50, max: 75, unit: "%" },
  FEED_AMOUNT: { min: 1, max: 3, unit: "% biomass/day" }
};

const managedSensorTypes: SensorType[] = [
  "PH",
  "WATER_TEMP",
  "DISSOLVED_OXYGEN",
  "NITRATE",
  "LIGHT",
  "HUMIDITY",
  "FEED_AMOUNT"
];

function decimalToNumber(value: Prisma.Decimal | null | undefined) {
  return value == null ? null : Number(value);
}

function rangeForCrop(cropType: CropType, metric: ManagedMetric): MetricRange {
  const fallback = fallbackRanges[metric];
  const cropRanges: Record<ManagedMetric, { min: number | null; max: number | null }> = {
    PH: {
      min: decimalToNumber(cropType.optimalPhMin),
      max: decimalToNumber(cropType.optimalPhMax)
    },
    WATER_TEMP: {
      min: decimalToNumber(cropType.optimalTempMin),
      max: decimalToNumber(cropType.optimalTempMax)
    },
    DISSOLVED_OXYGEN: {
      min: decimalToNumber(cropType.optimalDoMin),
      max: decimalToNumber(cropType.optimalDoMax)
    },
    NITRATE: {
      min: decimalToNumber(cropType.optimalNo3Min),
      max: decimalToNumber(cropType.optimalNo3Max)
    },
    LIGHT: {
      min: decimalToNumber(cropType.optimalLightMin),
      max: decimalToNumber(cropType.optimalLightMax)
    },
    HUMIDITY: {
      min: decimalToNumber(cropType.optimalHumidityMin),
      max: decimalToNumber(cropType.optimalHumidityMax)
    },
    FEED_AMOUNT: {
      min: decimalToNumber(cropType.optimalFeedMin),
      max: decimalToNumber(cropType.optimalFeedMax)
    }
  };

  return {
    min: cropRanges[metric].min ?? fallback.min,
    max: cropRanges[metric].max ?? fallback.max,
    unit: fallback.unit
  };
}

function severityRank(severity: DecisionSeverity) {
  return { NORMAL: 0, WATCH: 1, WARNING: 2, CRITICAL: 3 }[severity];
}

function classifySeverity(value: number, range: MetricRange, status: "LOW" | "HIGH") {
  const boundary = status === "LOW" ? range.min : range.max;
  const ratio = Math.abs(value - boundary) / Math.max(0.1, range.max - range.min);

  if (ratio >= 0.5) {
    return "CRITICAL";
  }
  if (ratio >= 0.2) {
    return "WARNING";
  }
  return "WATCH";
}

function likelyCauses(
  metric: ManagedMetric,
  status: "LOW" | "HIGH",
  readings: Map<ManagedMetric, MetricReading>
) {
  const waterTemp = readings.get("WATER_TEMP")?.value;
  const feed = readings.get("FEED_AMOUNT")?.value;
  const doValue = readings.get("DISSOLVED_OXYGEN")?.value;

  if (metric === "PH") {
    return status === "LOW"
      ? ["질산화 과정으로 산성이 누적되었을 수 있습니다.", "급이량 증가나 완충능 부족을 확인해야 합니다."]
      : ["탄산염 경도 상승 또는 보충수 영향이 의심됩니다.", "pH 보정제 과투입 여부를 확인해야 합니다."];
  }
  if (metric === "WATER_TEMP") {
    return status === "LOW"
      ? ["주변 기온 하락 또는 히터 용량 부족 가능성이 있습니다."]
      : ["강한 조명, 외기 온도, 펌프 발열로 수온이 오른 상태일 수 있습니다."];
  }
  if (metric === "DISSOLVED_OXYGEN") {
    return status === "LOW"
      ? [
          waterTemp && waterTemp > 24
            ? "수온이 높아 물에 녹는 산소량이 줄어든 영향이 큽니다."
            : "폭기량 부족 또는 수류 정체가 의심됩니다.",
          feed && feed > fallbackRanges.FEED_AMOUNT.max
            ? "급이량이 많아 미생물 산소 소비가 증가했을 수 있습니다."
            : "필터와 에어스톤 막힘 여부를 확인해야 합니다."
        ]
      : ["센서 보정값을 확인하고 과도한 폭기로 pH 변동이 커지는지 점검합니다."];
  }
  if (metric === "NITRATE") {
    return status === "LOW"
      ? ["작물 흡수량 대비 질소 공급이 부족할 수 있습니다.", "어류 밀도나 급이량이 낮은지 확인해야 합니다."]
      : [
          feed && feed > fallbackRanges.FEED_AMOUNT.max
            ? "과급이로 질산염 축적이 빨라졌을 수 있습니다."
            : "작물 흡수량보다 질산화 산물이 많이 쌓인 상태입니다.",
          "부분 환수나 재배 밀도 조정이 필요할 수 있습니다."
        ];
  }
  if (metric === "LIGHT") {
    return status === "LOW"
      ? ["광량 부족, 조명 거리 과다, 조명 시간 부족이 원인일 수 있습니다."]
      : ["조명 거리 과소 또는 일사량 과다로 광스트레스가 생길 수 있습니다."];
  }
  if (metric === "HUMIDITY") {
    return status === "LOW"
      ? ["환기량이 많거나 주변 공기가 건조해 증산 스트레스가 커질 수 있습니다."]
      : [
          doValue && doValue < fallbackRanges.DISSOLVED_OXYGEN.min
            ? "공기 순환과 수중 산소가 함께 낮아 병해 위험이 커진 조합입니다."
            : "환기 부족 또는 밀식으로 잎 주변 습도가 높아진 상태입니다."
        ];
  }
  return status === "LOW"
    ? ["어류 성장과 질소 공급이 부족해 작물 양분 공급이 떨어질 수 있습니다."]
    : ["남은 사료가 암모니아와 질산염 축적, DO 저하를 유발할 수 있습니다."];
}

function controlActions(metric: ManagedMetric, status: "LOW" | "HIGH"): ControlActionSuggestion[] {
  const actions: Record<ManagedMetric, Record<"LOW" | "HIGH", ControlActionSuggestion[]>> = {
    PH: {
      LOW: [{ capability: "AUTO", targetDeviceType: "DOSER", action: "pH 상승 보정액을 소량 펄스 주입하고 10분 후 재측정합니다.", durationSeconds: 5, safetyNote: "pH는 급변하면 어류에 스트레스가 크므로 1회 보정 폭을 0.2 이하로 제한합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "DOSER", action: "pH 하강 보정액을 소량 펄스 주입하고 10분 후 재측정합니다.", durationSeconds: 5, safetyNote: "과보정을 막기 위해 cooldown과 최대 일일 주입량을 적용합니다." }]
    },
    WATER_TEMP: {
      LOW: [{ capability: "AUTO", targetDeviceType: "HEATER", action: "히터를 단계적으로 켜고 목표 범위 하단까지 상승시키도록 제어합니다.", durationSeconds: 300, safetyNote: "시간당 수온 변화가 1°C를 넘지 않게 제한합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "COOLER", action: "냉각 장치 또는 환기 팬을 켜고 조명 출력을 낮춥니다.", durationSeconds: 300, safetyNote: "수온 급락 방지를 위해 단계 제어와 최소 운전 간격을 둡니다." }]
    },
    DISSOLVED_OXYGEN: {
      LOW: [{ capability: "AUTO", targetDeviceType: "AERATOR", action: "에어레이터와 순환 펌프를 즉시 켭니다.", durationSeconds: 600, safetyNote: "DO 저하는 어류 폐사 위험이 있어 수온과 함께 우선 제어합니다." }],
      HIGH: [{ capability: "CHECK", action: "센서 보정값을 확인하고 과도한 폭기로 pH가 흔들리는지 점검합니다.", safetyNote: "일반적으로 DO가 높다는 이유만으로 즉시 감산 제어하지 않습니다." }]
    },
    NITRATE: {
      LOW: [{ capability: "MANUAL", action: "급이량과 어류 상태를 점검하고 필요 시 소폭 증량합니다.", safetyNote: "급이 증량은 DO와 암모니아 추이를 확인하면서 진행합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "PUMP", action: "부분 환수 또는 보충수 순환을 실행하고 급이량을 일시 감량합니다.", durationSeconds: 300, safetyNote: "환수는 수온과 pH 차이를 확인한 뒤 단계적으로 수행합니다." }]
    },
    LIGHT: {
      LOW: [{ capability: "AUTO", targetDeviceType: "LIGHT", action: "LED 조명을 켜거나 광량을 높이고 광주기를 보정합니다.", durationSeconds: 3600, safetyNote: "작물별 최대 일일 광량을 넘지 않도록 누적 조명 시간을 제한합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "LIGHT", action: "조명 출력을 낮추거나 차광/소등 시간을 적용합니다.", durationSeconds: 1800, safetyNote: "급격한 광량 변화는 생장 리듬을 흔들 수 있어 단계적으로 조정합니다." }]
    },
    HUMIDITY: {
      LOW: [{ capability: "AUTO", targetDeviceType: "PUMP", action: "미스트 또는 가습 장치를 짧게 작동합니다.", durationSeconds: 120, safetyNote: "잎 표면이 장시간 젖지 않도록 야간 과습을 피합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "VALVE", action: "환기 밸브나 팬을 켜고 공기 순환을 강화합니다.", durationSeconds: 300, safetyNote: "낮은 수온 환경에서는 결로가 생기지 않도록 서서히 환기합니다." }]
    },
    FEED_AMOUNT: {
      LOW: [{ capability: "AUTO", targetDeviceType: "DOSER", action: "자동 급이기를 다음 급이 주기부터 소폭 증량합니다.", safetyNote: "잔여 사료와 DO를 확인하며 하루 10% 이내로 조정합니다." }],
      HIGH: [{ capability: "AUTO", targetDeviceType: "DOSER", action: "자동 급이량을 감량하고 다음 1회 급이를 건너뜁니다.", safetyNote: "어류 스트레스가 없도록 감량 폭과 기간을 제한합니다." }]
    }
  };

  return actions[metric][status];
}

function growthImpact(metric: ManagedMetric, status: "LOW" | "HIGH") {
  const impacts: Record<ManagedMetric, Record<"LOW" | "HIGH", string>> = {
    PH: {
      LOW: "산성 환경은 영양 흡수 불균형과 뿌리 스트레스를 유발할 수 있습니다.",
      HIGH: "알칼리 환경은 철, 망간 등 미량원소 흡수를 막아 황화와 생장 지연을 만들 수 있습니다."
    },
    WATER_TEMP: {
      LOW: "낮은 수온은 뿌리 대사와 질산화 속도를 늦춰 생장 속도를 떨어뜨립니다.",
      HIGH: "높은 수온은 DO를 낮추고 뿌리 호흡 스트레스를 키워 생장 균일성을 해칩니다."
    },
    DISSOLVED_OXYGEN: {
      LOW: "DO 부족은 뿌리 호흡과 어류 건강에 직접적인 위험이며 잎 처짐으로 이어질 수 있습니다.",
      HIGH: "DO가 높은 상태 자체는 대체로 안전하지만 과폭기는 pH 변동을 키울 수 있습니다."
    },
    NITRATE: {
      LOW: "질산염 부족은 잎색 저하와 생장 정체로 이어질 수 있습니다.",
      HIGH: "질산염 과다는 수질 부담과 잎채소 품질 저하를 만들 수 있습니다."
    },
    LIGHT: {
      LOW: "광량 부족은 광합성을 제한해 웃자람과 수확량 감소를 유발할 수 있습니다.",
      HIGH: "과도한 광량은 잎 끝 마름, 광저해, 수온 상승을 유발할 수 있습니다."
    },
    HUMIDITY: {
      LOW: "낮은 습도는 증산을 과도하게 만들어 잎 처짐과 칼슘 이동 문제를 키울 수 있습니다.",
      HIGH: "높은 습도는 증산을 낮추고 곰팡이성 병해 위험을 높입니다."
    },
    FEED_AMOUNT: {
      LOW: "급이 부족은 어류 성장과 작물 질소 공급을 동시에 낮출 수 있습니다.",
      HIGH: "과급이는 수질 악화, DO 저하, 질산염 축적으로 작물과 어류 모두에 부담을 줍니다."
    }
  };

  return impacts[metric][status];
}

export function analyzeCropEnvironment(crop: CropWithType, readings: MetricReading[]) {
  const readingMap = new Map(readings.map((reading) => [reading.type, reading]));
  const findings = managedSensorTypes.map((sensorType) => {
    const metric = sensorType as ManagedMetric;
    const range = rangeForCrop(crop.cropType, metric);
    const reading = readingMap.get(metric);

    if (!reading) {
      return {
        metric,
        label: metricLabels[metric],
        status: "MISSING",
        severity: "WATCH",
        currentValue: null,
        unit: range.unit,
        recommendedRange: range,
        reason: `${metricLabels[metric]} 최신 센서값이 없어 판단 신뢰도가 낮습니다.`,
        likelyCauses: ["센서 미연결, 장치 오프라인, MQTT 수신 지연 가능성이 있습니다."],
        controlActions: [{ capability: "CHECK", action: "센서 연결 상태와 마지막 수신 시간을 확인합니다.", safetyNote: "센서값이 없을 때는 자동 제어를 실행하지 않습니다." }],
        growthImpact: "데이터 공백이 길어지면 이상 상태를 늦게 발견할 수 있습니다.",
        evidence: [`cropType=${crop.cropType.name}`, `metric=${metric}`]
      } satisfies MetricFinding;
    }

    const status = reading.value < range.min ? "LOW" : reading.value > range.max ? "HIGH" : "NORMAL";
    const severity = status === "NORMAL" ? "NORMAL" : classifySeverity(reading.value, range, status);

    return {
      metric,
      label: metricLabels[metric],
      status,
      severity,
      currentValue: reading.value,
      unit: reading.unit,
      recommendedRange: range,
      reason:
        status === "NORMAL"
          ? `${metricLabels[metric]} 값이 작물 권장 범위 안에 있습니다.`
          : `${metricLabels[metric]} 현재값 ${reading.value}${reading.unit}이 권장 범위 ${range.min}-${range.max}${range.unit}를 벗어났습니다.`,
      likelyCauses:
        status === "NORMAL"
          ? ["현재 센서 기준으로 즉시 조치할 원인은 없습니다."]
          : likelyCauses(metric, status, readingMap),
      controlActions:
        status === "NORMAL"
          ? [{ capability: "CHECK", action: "현재 제어 상태를 유지하고 추세를 계속 관찰합니다.", safetyNote: "정상 범위에서는 불필요한 자동 제어를 실행하지 않습니다." }]
          : controlActions(metric, status),
      growthImpact:
        status === "NORMAL"
          ? "권장 범위 유지가 지속되면 생장 예측의 신뢰도가 높아집니다."
          : growthImpact(metric, status),
      evidence: [
        `sensor=${reading.sensorName}`,
        `measuredAt=${reading.measuredAt.toISOString()}`,
        `cropType=${crop.cropType.name}`,
        `range=${range.min}-${range.max}${range.unit}`
      ]
    } satisfies MetricFinding;
  });

  const severity = findings.reduce<DecisionSeverity>(
    (current, finding) =>
      severityRank(finding.severity) > severityRank(current) ? finding.severity : current,
    "NORMAL"
  );
  const abnormal = findings.filter((finding) => finding.status !== "NORMAL");

  return {
    severity,
    summary: abnormal.length
      ? `${crop.name}에서 ${abnormal.map((finding) => finding.label).join(", ")} 조정이 필요합니다.`
      : `${crop.name}의 주요 생장 조건이 권장 범위입니다.`,
    explanation: abnormal.length
      ? "센서값을 작물별 권장 범위와 비교하고, 서로 영향을 주는 항목을 함께 보아 원인을 추정했습니다."
      : "모든 관리 항목이 작물별 권장 범위 안에 있어 현재 제어 상태를 유지하는 판단입니다.",
    growthImpact: abnormal.length
      ? abnormal.map((finding) => finding.growthImpact).join(" ")
      : "현재 상태가 유지되면 뿌리 활착, 양분 흡수, 광합성 조건이 안정적으로 유지됩니다.",
    findings,
    recommendations: findings.flatMap((finding) =>
      finding.controlActions.map((action) => ({
        metric: finding.metric,
        label: finding.label,
        severity: finding.severity,
        ...action
      }))
    ),
    evidence: {
      cropId: crop.id,
      cropName: crop.name,
      cropType: crop.cropType.name,
      evaluatedAt: new Date().toISOString(),
      readings: readings.map((reading) => ({
        type: reading.type,
        value: reading.value,
        unit: reading.unit,
        measuredAt: reading.measuredAt.toISOString(),
        sensorName: reading.sensorName
      }))
    }
  };
}

export async function evaluateFarmGrowthControl(farmId: string) {
  const crops = await prisma.crop.findMany({
    where: { growBed: { farmId }, status: "GROWING" },
    include: { cropType: true }
  });

  const latestSensors = await prisma.sensor.findMany({
    where: {
      type: { in: managedSensorTypes },
      device: { farmId }
    },
    include: {
      readings: {
        orderBy: { measuredAt: "desc" },
        take: 1
      }
    }
  });

  const readings: MetricReading[] = latestSensors
    .map((sensor) => {
      const latest = sensor.readings[0];
      if (!latest) {
        return null;
      }
      return {
        type: sensor.type as ManagedMetric,
        value: Number(latest.value),
        unit: sensor.unit,
        measuredAt: latest.measuredAt,
        sensorName: sensor.name
      };
    })
    .filter((reading): reading is MetricReading => reading !== null);

  const analyses = crops.map((crop) => analyzeCropEnvironment(crop, readings));

  return prisma.$transaction(
    analyses.map((analysis, index) =>
      prisma.controlDecision.create({
        data: {
          farmId,
          cropId: crops[index].id,
          severity: analysis.severity,
          summary: analysis.summary,
          explanation: analysis.explanation,
          growthImpact: analysis.growthImpact,
          findings: analysis.findings as unknown as Prisma.InputJsonValue,
          recommendations: analysis.recommendations as unknown as Prisma.InputJsonValue,
          evidence: analysis.evidence as unknown as Prisma.InputJsonValue
        }
      })
    )
  );
}

export async function getRecentGrowthControlDecisions(farmId: string) {
  return prisma.controlDecision.findMany({
    where: { farmId },
    include: {
      crop: {
        select: { id: true, name: true }
      }
    },
    orderBy: { createdAt: "desc" },
    take: 30
  });
}
