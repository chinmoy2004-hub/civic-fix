 const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

const Complaint = require("../models/Complaint");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// ================= IMAGE UPLOAD SETUP =================

 cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({ storage });

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "civic-fix/complaints" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
};
// ================= CREATE COMPLAINT =================
// Logged-in user

router.post(
  "/",
  protect,
  upload.single("image"),
  async (req, res) => {
    try {
       const imageUrl = req.file
  ? await uploadToCloudinary(req.file.buffer)
  : "";
     const complaint = new Complaint({
  ...req.body,
  userId: req.user.userId,
  imageUrl,
});

      await complaint.save();

      res.status(201).json({
        message: "Complaint submitted successfully",
        complaint,
      });
    } catch (error) {
      res.status(500).json({
        message: "Error submitting complaint",
        error: error.message,
      });
    }
  }
);
// GET LOGGED-IN USER'S COMPLAINTS
router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      userId: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching your complaints",
      error: error.message,
    });
  }
});

// ================= GET ALL COMPLAINTS =================
// Public

router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({
      createdAt: -1,
    });

    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching complaints",
      error: error.message,
    });
  }
});

// ================= UPDATE STATUS =================
// Admin only

router.put(
  "/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const { status } = req.body;

      const complaint = await Complaint.findByIdAndUpdate(
        req.params.id,
        { status },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!complaint) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      res.status(200).json({
        message: "Status updated successfully",
        complaint,
      });
    } catch (error) {
      res.status(500).json({
        message: "Error updating complaint",
        error: error.message,
      });
    }
  }
);

// ================= DELETE COMPLAINT =================
// Admin only

router.delete(
  "/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const complaint =
        await Complaint.findByIdAndDelete(req.params.id);

      if (!complaint) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      res.status(200).json({
        message: "Complaint deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: "Error deleting complaint",
        error: error.message,
      });
    }
  }
);

module.exports = router;
