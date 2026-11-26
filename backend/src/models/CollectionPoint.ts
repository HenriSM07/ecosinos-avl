import mongoose, { Document, Schema } from "mongoose";

export interface ICollectionPoint extends Document {
  name: string;
  owner: mongoose.Types.ObjectId;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  location: {
    type: "Point";
    coordinates: [long: number, lat: number];
  };
  createdAt: Date;
}

const CollectionPointSchema = new Schema<ICollectionPoint>(
  {
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    address: {
      street: { type: String, required: true },
      number: { type: String, required: true },
      neighborhood: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zip: { type: String, required: true },
      country: { type: String, required: true },
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
  },
  { timestamps: true }
);

CollectionPointSchema.index({ location: "2dsphere" });

export const CollectionPoint = mongoose.model<ICollectionPoint>(
  "CollectionPoint",
  CollectionPointSchema
);