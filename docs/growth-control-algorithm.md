# Growth Control Decision Logic

## Objective

The platform optimizes crop growth by comparing live aquaponics sensor data with crop-specific recommended ranges. Each decision must explain what happened, why it probably happened, what can be controlled automatically, how crop growth may be affected, and which evidence was used.

## Managed Metrics

- pH
- Water temperature
- Dissolved oxygen
- Nitrate
- Light
- Humidity
- Feed amount

## Decision Algorithm

1. Load active crops for a farm.
2. Load the latest reading for each managed metric.
3. Resolve recommended ranges from `CropType`.
4. Use safe aquaponics defaults when a crop-specific range is missing.
5. Classify each metric as `NORMAL`, `LOW`, `HIGH`, or `MISSING`.
6. Calculate severity by deviation size: `WATCH`, `WARNING`, `CRITICAL`.
7. Analyze likely causes with cross-metric hints.
8. Recommend automatic control only when a device class can act safely.
9. Explain expected crop growth impact in user-friendly language.
10. Persist the complete decision trail in `ControlDecision`.

## Cross-Metric Reasoning

- High water temperature can reduce DO.
- High feed amount can increase nitrate and lower DO.
- High humidity with weak circulation increases disease risk.
- Missing sensor data blocks automatic actuation.
- pH corrections must be small, pulsed, and cooldown-bound.

## System Architecture

- `growth-control-decision.service.ts`
  - Contains the decision engine.
  - Produces findings, recommendations, growth impact, and evidence.
- `ControlDecision`
  - Stores decision history for audit and user explanation.
- `POST /api/farms/:farmId/optimization`
  - Runs a new analysis and records decisions.
- `GET /api/farms/:farmId/optimization`
  - Returns recent decisions.
- `control-rule-evaluator`
  - Keeps immediate rule-based MQTT control.
  - Runs growth decision analysis every 5 minutes.

## Safety Policy

- Do not actuate on missing sensor data.
- Do not overcorrect pH.
- Prioritize low DO because it affects both roots and fish.
- Change feed gradually.
- Store all reasoning, recommendations, and evidence.
