import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";

dotenv.config();
const app = express();

// ✅ Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Middleware
app.use(express.json());

// ✅ CORS setup — allow frontend access
app.use(
  cors({
    origin: ["http://localhost:5173"], // Your React app
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ✅ Static file serving for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Test route
app.get("/", (req, res) => {
  res.send("🚀 Backend running successfully!");
});

// ✅ Auth Routes
app.use("/api/auth", authRoutes);

// ✅ File Routes
app.use("/api/files", fileRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// server.js - Add this before your other routes
import File from "./models/File.js";

// Shared file route (without /api prefix)
app.get("/shared/:token", async (req, res) => {
  try {
    console.log("🔗 Shared file request:", req.params.token);

    const file = await File.findOne({
      shareToken: req.params.token,
      shareExpiry: { $gt: new Date() },
    });

    if (!file) {
      const expiredFile = await File.findOne({ shareToken: req.params.token });
      if (expiredFile) {
        return res.status(410).json({
          success: false,
          message: "🔒 Share link has expired!",
          expired: true,
        });
      }

      return res.status(404).json({
        success: false,
        message: "❌ Shared file not found!",
      });
    }

    // Format file size
    const formatFileSize = (bytes) => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    // Increment download count
    file.downloadCount += 1;
    await file.save();

    // Return file info or serve download
    if (req.query.download === "true") {
      const filePath = path.resolve(file.filePath);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message: "❌ File not found on server!",
        });
      }

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${file.name}"`
      );
      res.setHeader("Content-Type", "application/octet-stream");

      const fileStream = fs.createReadStream(filePath);
      return fileStream.pipe(res);
    }

    // Return file information for preview
    res.json({
      success: true,
      message: "📄 Shared file accessed successfully!",
      data: {
        file: {
          id: file._id,
          name: file.name,
          size: file.size,
          formattedSize: formatFileSize(file.size),
          type: file.type || "file",
          downloadCount: file.downloadCount,
          uploadedAt: file.createdAt,
          expiresAt: file.shareExpiry,
          isExpired: false,
        },
        downloadUrl: `${req.protocol}://${req.get("host")}/shared/${
          file.shareToken
        }?download=true`,
        shareInfo: {
          token: file.shareToken,
          isActive: true,
          views: file.downloadCount,
          expiresIn:
            Math.ceil((file.shareExpiry - new Date()) / (1000 * 60 * 60 * 24)) +
            " days",
        },
      },
    });
  } catch (error) {
    console.error("Shared file route error:", error);
    res.status(500).json({
      success: false,
      message: "❌ Failed to access shared file!",
      error: error.message,
    });
  }
});

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
