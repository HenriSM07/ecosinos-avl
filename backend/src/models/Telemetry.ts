import mongoose, { Document, Schema } from "mongoose";

export interface ITelemetryPoint extends Document {
  device: mongoose.Types.ObjectId;
  deviceId: string;
  lat: number;
  lng: number;
  speed: number | null;
  accuracy: number | null;
  heading: number | null;
  capturedAt: Date;
  origin?: "realtime" | "batch";
  createdAt: Date;
}

const TelemetryPointSchema = new Schema<ITelemetryPoint>(
  {
    device: { type: Schema.Types.ObjectId, ref: "User", required: true },
    deviceId: { type: String, required: true, default: "desconhecido" },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    speed: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    heading: { type: Number, default: null },
    capturedAt: { type: Date, required: true },
    origin: { type: String, enum: ["realtime", "batch"] },
  },
  { timestamps: true }
);

TelemetryPointSchema.index({ device: 1, capturedAt: -1 });
TelemetryPointSchema.index({ deviceId: 1, capturedAt: -1 });

export const TelemetryPoint = mongoose.model<ITelemetryPoint>(
  "TelemetryPoint",
  TelemetryPointSchema
);
