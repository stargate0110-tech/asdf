import { createMqttClient } from "@/src/lib/mqtt/client";

type ControlCommand = {
  commandId: string;
  controlType: string;
  action: string;
  durationSeconds?: number;
};

export async function publishControlCommand(
  farmId: string,
  deviceId: string,
  command: ControlCommand
) {
  const client = createMqttClient(`aquagrow-api-${crypto.randomUUID()}`);
  const topic = `aquagrow/farms/${farmId}/devices/${deviceId}/commands`;

  await new Promise<void>((resolve, reject) => {
    client.on("connect", () => {
      client.publish(topic, JSON.stringify(command), { qos: 1 }, (error) => {
        client.end();
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
    client.on("error", reject);
  });
}
