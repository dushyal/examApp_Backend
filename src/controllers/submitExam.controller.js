
import { Exam, Attempt, Question, Option } from "../models/index.js";

export const submitExam = async (req, res) => {
  try {
    const { subject, level } = req.params;
    const { answers = {}, question_ids = [], auto = false } = req.body;
    const user_id = req.user.id;

    const isAuto = auto === true || auto === "true";

    /* ================== FETCH EXAM ================== */
    const exam = await Exam.findOne({
      where: { subject, level_number: level, is_deleted: 0 },
    });
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    /* ================== PREVIOUS ATTEMPTS ================== */
    const previousAttempts = await Attempt.findAll({
      where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
      order: [["attempt_number", "DESC"]],
    });
    if (previousAttempts.length >= exam.max_attempts)
      return res.status(403).json({ message: "Maximum attempts reached" });

    /* ================== VALIDATION ================== */
    if (!isAuto && Object.keys(answers).length === 0)
      return res.status(400).json({ message: "You must answer at least one question" });

    /* ================== FETCH QUESTIONS ================== */
    const questions = await Question.findAll({
      where: { id: question_ids },
      include: [{ model: Option, as: "options" }],
    });

    /* ================== CALCULATE SCORE ================== */
    let score = 0;

    questions.forEach((q) => {
      const selectedOptionId = answers[q.id];
      const correctOption = q.options.find((opt) => opt.is_correct === true);

      // Add question marks only if correct
      if (selectedOptionId && correctOption && Number(selectedOptionId) === correctOption.id) {
        score += Number(q.marks) || 0;
      }
    });

    // Cap score at exam.total_marks
    score = Math.min(score, exam.total_marks);

    /* ================== PASS STATUS ================== */
    const pass_status = score >= exam.passing_marks ? "pass" : "fail";

    /* ================== ATTEMPT NUMBER ================== */
    const attempt_number = previousAttempts.length > 0
      ? previousAttempts[0].attempt_number + 1
      : 1;

    /* ================== SAVE ATTEMPT ================== */
    await Attempt.create({
      user_id,
      exam_id: exam.id,
      attempt_number,
      started_at: new Date(),
      submitted_at: new Date(),
      status: "SUBMITTED",
      score,        // Safe capped score
      pass_status,
    });

    /* ================== RESPONSE ================== */
    return res.json({
      score,
      pass_status,
      totalMarks: exam.total_marks,
      remainingAttempts: exam.max_attempts - attempt_number,
      autoSubmitted: isAuto,
    });

  } catch (err) {
    console.error("SUBMIT ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
