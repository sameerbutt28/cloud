import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

/** CREATE POST (creator only) */
router.post("/", protect, upload.single("media"), async (req, res) => {
  try {
    if (req.user.role !== "creator") {
      return res.status(403).json({ message: "Only creators can upload" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Media file is required" });
    }

    const post = await Post.create({
      creator: req.user._id,
      title: req.body.title || "",
      caption: req.body.caption || "",
      location: req.body.location || "",
      mediaUrl: `/uploads/${req.file.filename}`,
      mediaType: req.file.mimetype.startsWith("image") ? "image" : "video",
    });

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/** GET FEED (all logged in users) */
router.get("/", protect, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("creator", "name email role")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/** LIKE / UNLIKE toggle */
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.some((id) => id.toString() === req.user._id.toString());

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likesCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/** COMMENT */
router.post("/:id/comment", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({
      userId: req.user._id,
      userName: req.user.name,
      text: text.trim(),
    });

    await post.save();
    res.json(post.comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
