// models/ShareLink.js
import mongoose from "mongoose";
const shareSchema = new mongoose.Schema({
  uuid: { type: String, required: true, unique: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  targetType: { type: String, enum: ["file","folder"], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  expiresAt: { type: Date }, // null => never
  createdAt: { type: Date, default: Date.now },
  revoked: { type: Boolean, default: false },
});
shareSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // optional TTL for the doc
export default mongoose.model("ShareLink", shareSchema);
