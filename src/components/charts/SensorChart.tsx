"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const labels = ["00시", "04시", "08시", "12시", "16시", "20시"];

export function SensorChart() {
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "pH",
            data: [6.3, 6.2, 6.4, 6.5, 6.4, 6.3],
            borderColor: "#226f54",
            backgroundColor: "#226f54",
            tension: 0.35
          },
          {
            label: "수온",
            data: [22, 22.4, 23.1, 24.2, 23.8, 22.9],
            borderColor: "#2563eb",
            backgroundColor: "#2563eb",
            tension: 0.35
          }
        ]
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" }
        },
        scales: {
          y: {
            grid: { color: "#e2e8df" }
          },
          x: {
            grid: { display: false }
          }
        }
      }}
    />
  );
}
