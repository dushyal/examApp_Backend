



import express from "express";
import {
  getAllQuestions,
  getQuestionById,
  addQuestion,
  updateQuestion,
  deleteQuestion
} from "../../controllers/admin/addQuestion.controller.js";

import authMiddleware from "../../middleware/auth.middleware.js";
import { allRolesAllowed } from "../../middleware/adminOnly.js";

const router = express.Router();


// GET ALL QUESTIONS

router.get("/", authMiddleware, allRolesAllowed, getAllQuestions);


// GET SINGLE QUESTION

router.get("/:id", authMiddleware, allRolesAllowed, getQuestionById);


// ADD QUESTION → ADMIN, SUBJECT, EXAMINER

router.post("/add", authMiddleware, allRolesAllowed, addQuestion);


// UPDATE QUESTION → ADMIN, SUBJECT, EXAMINER

router.put("/:id", authMiddleware, allRolesAllowed, updateQuestion);


// DELETE QUESTION → ADMIN, SUBJECT, EXAMINER

router.delete("/:id", authMiddleware, allRolesAllowed, deleteQuestion);

export default router;
