

import express from "express";
import { addFaculty } from "../../controllers/admin/adminFaculty.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";
import { adminOnly } from "../../middleware/adminOnly.js";

const router = express.Router();

// POST /api/admin/faculty
router.post("/", authMiddleware, adminOnly, addFaculty);

export default router;
