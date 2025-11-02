// models/file.js - Make sure this is your current model
import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  fileName: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  type: {
    type: String,
    required: true
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  shareToken: {
    type: String,
    default: null,
    sparse: true // This allows multiple null values
  },
  shareExpiry: {
    type: Date,
    default: null
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
  // NOTE: No uuid field - we don't need it
});
const File = mongoose.model("File", fileSchema);
export default File;