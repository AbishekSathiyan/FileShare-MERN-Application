// routes/fileRoutes.js - FIXED VERSION
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { verifyToken } from "../middleware/authMiddleware.js";
import File from "../models/File.js";

const router = express.Router();

// 📁 Multer Storage Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    cb(null, true);
  },
});

// ✅ Upload a new file - FIXED
router.post("/upload", verifyToken, upload.single("file"), async (req, res) => {
  try {
    console.log("📤 Upload request received");

    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const { originalname, filename, size, path: filePath } = req.file;

    const newFile = new File({
      name: originalname,
      fileName: filename,
      size: size,
      filePath: filePath,
      uploadedBy: req.user.id,
      type: path.extname(originalname).toLowerCase(),
    });

    await newFile.save();
    console.log("✅ File uploaded successfully");

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      file: {
        id: newFile._id,
        name: newFile.name,
        size: newFile.size,
        type: newFile.type,
        uploadedAt: newFile.uploadedAt,
      },
    });
  } catch (error) {
    console.error("❌ Upload error:", error);

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(500).json({
        success: false,
        message:
          "Database index conflict. Please run /api/files/fix-indexes to fix this issue.",
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "File upload failed",
      error: error.message,
    });
  }
});

// ✅ Fix indexes route
router.get("/fix-indexes", async (req, res) => {
  try {
    console.log("🔧 Fixing database indexes...");

    // Get all indexes
    const indexes = await File.collection.getIndexes();
    console.log("📋 Current indexes:", Object.keys(indexes));

    // Drop problematic indexes
    const indexesToDrop = ["uuid_1", "shareToken_1"];
    let droppedIndexes = [];

    for (const indexName of indexesToDrop) {
      try {
        await File.collection.dropIndex(indexName);
        droppedIndexes.push(indexName);
        console.log(`✅ Dropped index: ${indexName}`);
      } catch (error) {
        if (error.code === 27) {
          // 27 = index not found
          console.log(`ℹ️ Index ${indexName} not found or already dropped`);
        } else {
          console.log(`⚠️ Error dropping ${indexName}:`, error.message);
        }
      }
    }

    // Create proper indexes if needed
    await File.collection.createIndex({ shareToken: 1 }, { sparse: true });
    console.log("✅ Created sparse index on shareToken");

    res.json({
      success: true,
      message: "Indexes fixed successfully",
      droppedIndexes: droppedIndexes,
      currentIndexes: Object.keys(await File.collection.getIndexes()),
    });
  } catch (error) {
    console.error("❌ Fix indexes error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fix indexes",
      error: error.message,
    });
  }
});

// ✅ Debug route to check all shared files
router.get("/debug/shared-files", async (req, res) => {
  try {
    const sharedFiles = await File.find({ 
      shareToken: { $exists: true, $ne: null } 
    }).select("name shareToken shareExpiry uploadedBy downloadCount");
    
    console.log("🔍 Debug - Shared files found:", sharedFiles.length);
    
    res.json({
      success: true,
      sharedFiles: sharedFiles,
      count: sharedFiles.length
    });
  } catch (error) {
    console.error("Debug error:", error);
    res.status(500).json({
      success: false,
      message: "Debug failed",
      error: error.message
    });
  }
});

// ✅ Fetch all files for logged-in user
router.get("/", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const files = await File.find({ uploadedBy: req.user.id })
      .sort({ uploadedAt: -1 })
      .select("name size type uploadedAt downloadCount shareToken shareExpiry");

    res.json({
      success: true,
      files: files,
      count: files.length,
    });
  } catch (error) {
    console.error("Fetch files error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch files",
      error: error.message,
    });
  }
});

// ✅ Download a file by ID
router.get("/download/:id", verifyToken, async (req, res) => {
  try {
    console.log("Download request - User:", req.user);

    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      console.log("Access denied - User ID mismatch:", {
        fileOwner: file.uploadedBy.toString(),
        requestUser: req.user.id,
      });
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const filePath = path.resolve(file.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    file.downloadCount += 1;
    await file.save();

    res.setHeader("Content-Disposition", `attachment; filename="${file.name}"`);
    res.setHeader("Content-Type", "application/octet-stream");

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({
      success: false,
      message: "Error downloading file",
      error: error.message,
    });
  }
});

// ✅ Rename a file
router.put("/rename/:id", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { newName } = req.body;

    if (!newName || newName.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "New file name is required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    file.name = newName.trim();
    await file.save();

    res.json({
      success: true,
      message: "File renamed successfully",
      file: {
        id: file._id,
        name: file.name,
      },
    });
  } catch (error) {
    console.error("Rename error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to rename file",
      error: error.message,
    });
  }
});

// ✅ Delete a file
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const filePath = path.resolve(file.filePath);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await File.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete file",
      error: error.message,
    });
  }
});

// ✅ Share a file - FIXED URL
router.post("/share/:id", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const crypto = await import("crypto");
    const shareToken = crypto.randomBytes(16).toString("hex");

    const shareExpiry = new Date();
    shareExpiry.setDate(shareExpiry.getDate() + 7);

    file.shareToken = shareToken;
    file.shareExpiry = shareExpiry;
    await file.save();

    // FIXED: Use the correct API endpoint
    const shareUrl = `${req.protocol}://${req.get(
      "host"
    )}/api/files/shared/${shareToken}`;

    console.log("🔗 Created share link:", shareUrl);

    res.json({
      success: true,
      message: "Share link created successfully",
      data: {
        shareUrl, // This will now be the correct URL
        shareToken,
        expiresAt: shareExpiry,
        fileInfo: {
          name: file.name,
          size: file.size,
          type: file.type,
        },
      },
    });
  } catch (error) {
    console.error("Share error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create share link",
      error: error.message,
    });
  }
});

// ✅ Revoke share link
router.delete("/share/:id", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    file.shareToken = undefined;
    file.shareExpiry = undefined;
    await file.save();

    res.json({
      success: true,
      message: "Share link revoked successfully",
    });
  } catch (error) {
    console.error("Revoke share error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to revoke share link",
      error: error.message,
    });
  }
});

// ✅ Get share statistics
router.get("/share/stats/:id", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    if (file.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const stats = {
      downloadCount: file.downloadCount,
      isShared: !!file.shareToken,
      shareExpiry: file.shareExpiry,
      shareToken: file.shareToken,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Share stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get share statistics",
      error: error.message,
    });
  }
});

// ✅ Public route for shared files - SINGLE FIXED VERSION
router.get("/shared/:token", async (req, res) => {
  try {
    console.log("🔗 Shared file access request:", req.params.token);

    const file = await File.findOne({
      shareToken: req.params.token,
      shareExpiry: { $gt: new Date() },
    });

    console.log("📁 Found file:", file ? file.name : "No file found");

    if (!file) {
      const expiredFile = await File.findOne({ shareToken: req.params.token });
      if (expiredFile) {
        console.log("⏰ Share link expired for file:", expiredFile.name);
        return res.status(410).json({
          success: false,
          message: "Share link has expired",
          expired: true,
        });
      }

      console.log("❌ Shared file not found with token:", req.params.token);
      return res.status(404).json({
        success: false,
        message: "Shared file not found or link is invalid",
      });
    }

    // Increment download count
    file.downloadCount += 1;
    await file.save();

    const filePath = path.resolve(file.filePath);

    if (!fs.existsSync(filePath)) {
      console.log("❌ File not found on server path:", filePath);
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    // If download parameter is present, serve the file
    if (req.query.download === "true") {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${file.name}"`
      );
      res.setHeader("Content-Type", "application/octet-stream");

      const fileStream = fs.createReadStream(filePath);
      return fileStream.pipe(res);
    }

    // Return file info for preview
    const responseData = {
      success: true,
      message: "Shared file accessed successfully",
      data: {
        file: {
          id: file._id,
          name: file.name,
          size: file.size,
          type: file.type,
          downloadCount: file.downloadCount,
          uploadedAt: file.uploadedAt,
          expiresAt: file.shareExpiry,
        },
        downloadUrl: `${req.protocol}://${req.get("host")}/api/files/shared/${
          file.shareToken
        }?download=true`,
      },
    };

    console.log("✅ Sending file data for:", file.name);
    res.json(responseData);
  } catch (error) {
    console.error("❌ Shared file access error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to access shared file",
      error: error.message,
    });
  }
});

// ✅ Test route to verify authentication
router.get("/test-auth", verifyToken, (req, res) => {
  console.log("Test auth - User:", req.user);
  res.json({
    success: true,
    message: "Authentication working",
    user: req.user,
  });
});

export default router;