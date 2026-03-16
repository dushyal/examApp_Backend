

import express from "express";
import { Exam } from "../../models/index.js";
import authMiddleware from "../../middleware/auth.middleware.js";
import { allRolesAllowed } from "../../middleware/adminOnly.js";

const router = express.Router();

// IST → UTC helper
const toUTC = (date) => (date ? new Date(new Date(date).toISOString()) : null);

/* =====================================================
   CREATE EXAM
===================================================== */
router.post("/create", authMiddleware, allRolesAllowed, async (req, res) => {
  try {
    const {
      name,
      subject,
      level,
      totalQuestions,
      totalMarks,
      passingMarks,
      duration,
      selectedQuestions,
      mode,
      startDateTime,
      endDateTime,
    } = req.body;

    const exam = await Exam.create({
      title: name,
      subject: subject?.trim().toUpperCase() || "UNKNOWN",
      level_number: Number(level) || 0,
      duration_minutes: Number(duration) || 20,
      total_marks: Number(totalMarks) || 0,
      passing_marks: Number(passingMarks) || 0,
      total_questions: Number(totalQuestions) || 0,
      start_time: toUTC(startDateTime),
      end_time: toUTC(endDateTime),
      max_attempts: 5,
      created_by: req.user.id,
      selected_questions: selectedQuestions || [],
      mode: mode || "manual",
      is_deleted: false,
    });

    res.json({
      success: true,
      message: "Exam created successfully",
      exam,
    });
  } catch (err) {
    console.error("CREATE EXAM ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =====================================================
   GET ALL EXAMS (HIDE DELETED)
===================================================== */
router.get("/", authMiddleware, allRolesAllowed, async (req, res) => {
  try {
    const exams = await Exam.findAll({
      where: { is_deleted: false },
      order: [["created_at", "DESC"]],
    });

    res.json({
      success: true,
      exams,
    });
  } catch (err) {
    console.error("FETCH EXAMS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =====================================================
   GET SINGLE EXAM (BLOCK DELETED)
===================================================== */
router.get("/:id", authMiddleware, allRolesAllowed, async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await Exam.findOne({
      where: { id, is_deleted: false },
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    res.json({
      success: true,
      exam,
    });
  } catch (err) {
    console.error("GET EXAM ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =====================================================
   UPDATE EXAM
===================================================== */
router.put("/:id", authMiddleware, allRolesAllowed, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      level,
      total_marks,
      passing_marks,
      duration_minutes,
      start_time,
      end_time,
    } = req.body;

    const exam = await Exam.findOne({
      where: { id, is_deleted: false },
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    await exam.update({
      title: name || exam.title,
      level_number: level || exam.level_number,
      total_marks: total_marks || exam.total_marks,
      passing_marks: passing_marks || exam.passing_marks,
      duration_minutes: duration_minutes || exam.duration_minutes,
      start_time: start_time ? new Date(start_time) : exam.start_time,
      end_time: end_time ? new Date(end_time) : exam.end_time,
    });

    res.json({
      success: true,
      message: "Exam updated successfully",
      exam,
    });
  } catch (err) {
    console.error("UPDATE EXAM ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =====================================================
   DELETE EXAM (SOFT DELETE ONLY)
===================================================== */
router.delete("/:id", authMiddleware, allRolesAllowed, async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Exam.update(
      { is_deleted: true },
      { where: { id } }
    );

    if (!updated[0]) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    res.json({
      success: true,
      message: "Exam deleted successfully",
    });
  } catch (err) {
    console.error("DELETE EXAM ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;
