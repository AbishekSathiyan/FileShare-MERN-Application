// controllers/fileController.js
import File from "../models/file.js";
import { v4 as uuidv4 } from "uuid";

// 📁 Upload a file and save to DB
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    const newFile = new File({
      name: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      type: req.file.mimetype,
      filePath: req.file.path,
      fileUrl: `/uploads/${req.file.filename}`,
      userId: req.user.id,
      uuid: uuidv4(), // ✅ Generate a unique ID
    });

    await newFile.save();

    res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      file: newFile,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 📂 Fetch all files for current logged-in user
export const getAllFiles = async (req, res) => {
  try {
    const files = await File.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
