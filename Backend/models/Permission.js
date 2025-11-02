// models/Permission.js (optional) - ACL per file/folder
import mongoose from "mongoose";
const permissionSchema = new mongoose.Schema({
  resourceType: { type: String, enum: ["file","folder"], required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  role: { type: String, enum: ["viewer","editor","owner"], default: "viewer" }
});
export default mongoose.model("Permission", permissionSchema);
