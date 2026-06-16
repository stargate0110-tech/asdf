import mqtt from "mqtt";

export function createMqttClient(clientId: string) {
  const url = process.env.MQTT_URL ?? "mqtt://localhost:1883";
  return mqtt.connect(url, {
    clientId,
    username: process.env.MQTT_USERNAME || undefined,
    password: process.env.MQTT_PASSWORD || undefined,
    reconnectPeriod: 5_000
  });
}
