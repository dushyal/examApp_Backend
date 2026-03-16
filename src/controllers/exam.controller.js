// import { Exam } from "../models/exam.model.js";
// import { Attempt } from "../models/attempt.model.js";

// /* ------------------------------------------
// | GET PENDING EXAM
// ------------------------------------------- */

// // export const getPendingExam = async (req, res) => {
// //   try {
// //     const user_id = req.user.id;
// //     const { subject } = req.query; // 🔥 important

// //     const exams = await Exam.findAll({
// //       where: {
// //         subject,
// //         is_deleted: 0,
// //       },
// //       order: [["level_number", "ASC"]],
// //     });

// //     for (const exam of exams) {
// //       const attemptCount = await Attempt.count({
// //         where: { user_id, exam_id: exam.id },
// //       });

// //       if (attemptCount < exam.max_attempts) {
// //         return res.json({
// //           pending_exam: {
// //             id: exam.id,
// //             title: exam.title,
// //             level_number: exam.level_number,
// //             duration_minutes: exam.duration_minutes,
// //           },
// //         });
// //       }
// //     }

// //     return res.json({ pending_exam: null });
// //   } catch (err) {
// //     console.error("PENDING EXAM ERROR:", err);
// //     res.status(500).json({ error: "Server error" });
// //   }
// // };


// export const getPendingExam = async (req, res) => {
//   try {
//     const user_id = req.user.id;

//     // ✅ normalize subject
//     const subject = req.query.subject?.trim().toUpperCase();

//     if (!subject) {
//       return res.status(400).json({ error: "Subject is required" });
//     }

//     const exams = await Exam.findAll({
//       where: {
//         subject,
//         is_deleted: 0,
//       },
//       order: [["level_number", "ASC"]],
//     });

//     for (const exam of exams) {
//       const attemptCount = await Attempt.count({
//         where: { user_id, exam_id: exam.id },
//       });

//       if (attemptCount < exam.max_attempts) {
//         return res.json({
//           pending_exam: {
//             id: exam.id,
//             title: exam.title,
//             level_number: exam.level_number,
//             duration_minutes: exam.duration_minutes,
//           },
//         });
//       }
//     }

//     return res.json({ pending_exam: null });
//   } catch (err) {
//     console.error("PENDING EXAM ERROR:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };


// /* ------------------------------------------
// | GET SUMMARY (RECENT EXAM RESULTS)
// ------------------------------------------- */
// // export const getExamSummary = async (req, res) => {
// //   try {
// //     const attempts = await Attempt.findAll({
// //       where: { user_id: req.user.id },
// //       include: [{ model: Exam }]
// //     });

// //     const summary = attempts.map(a => ({
// //       level: a.Exam.level_number,
// //       score: a.score,
// //       exam_title: a.Exam.title
// //     }));

// //     res.json({ summary });
// //   } catch (err) {
// //     console.error("SUMMARY ERROR:", err);
// //     res.status(500).json({ error: "Server error" });
// //   }
// // };



// export const getExamSummary = async (req, res) => {
//   try {
//     const attempts = await Attempt.findAll({
//       where: { user_id: req.user.id },
//       include: [{ model: Exam }],
//       order: [["created_at", "DESC"]],
//     });

//     const summary = attempts.map((a) => ({
//       exam_id: a.exam_id,
//       subject: a.Exam.subject,
//       level: a.Exam.level_number,
//       exam_title: a.Exam.title,
//       score: a.score,
//       total_marks: a.Exam.total_marks,
//       pass_status: a.pass_status,
//     }));

//     res.json({ summary });
//   } catch (err) {
//     console.error("SUMMARY ERROR:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };







// import { Exam } from "../models/exam.model.js";
// import { Attempt } from "../models/attempt.model.js";

// const MAX_RETRY = 5;

// /* -----------------------------
//    START EXAM
// ------------------------------ */
// export const startExam = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const { subject, level } = req.params;

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: 0 },
//     });

//     if (!exam) return res.status(404).json({ message: "Exam not found" });

//     // Count past submitted attempts
//     const attempts = await Attempt.findAll({
//       where: { user_id: userId, exam_id: exam.id, status: "SUBMITTED" },
//       order: [["created_at", "ASC"]],
//     });

//     const passed = attempts.some(a => a.score >= exam.passing_marks);

//     if (passed) {
//       return res.status(403).json({ message: "You already passed this exam" });
//     }

//     const retryCount = attempts.length;

//     if (retryCount >= MAX_RETRY) {
//       return res.status(403).json({
//         message: `Max retry limit of ${MAX_RETRY} reached`,
//       });
//     }

//     res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: exam.questions?.map(q => q.id) || [],
//       retryCount,
//       maxRetry: MAX_RETRY,
//     });
//   } catch (err) {
//     console.error("Start Exam Error:", err);
//     res.status(500).json({ message: "Failed to start exam" });
//   }
// };

// /* -----------------------------
//    PENDING EXAM
// ------------------------------ */
// export const getPendingExam = async (req, res) => {
//   try {
//     const user_id = req.user.id;
//     const subject = req.query.subject?.trim().toUpperCase();
//     if (!subject) return res.status(400).json({ error: "Subject is required" });

//     const exams = await Exam.findAll({
//       where: { subject, is_deleted: 0 },
//       order: [["level_number", "ASC"]],
//     });

//     for (const exam of exams) {
//       const attemptCount = await Attempt.count({
//         where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
//       });

//       if (attemptCount < exam.max_attempts) {
//         return res.json({
//           pending_exam: {
//             id: exam.id,
//             title: exam.title,
//             level_number: exam.level_number,
//             duration_minutes: exam.duration_minutes,
//           },
//         });
//       }
//     }

//     res.json({ pending_exam: null });
//   } catch (err) {
//     console.error("Pending Exam Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

// /* -----------------------------
//    EXAM SUMMARY
// ------------------------------ */
// export const getExamSummary = async (req, res) => {
//   try {
//     const attempts = await Attempt.findAll({
//       where: { user_id: req.user.id },
//       include: [{ model: Exam }],
//       order: [["created_at", "DESC"]],
//     });

//     const summary = attempts.map(a => ({
//       exam_id: a.exam_id,
//       subject: a.Exam.subject,
//       level: a.Exam.level_number,
//       exam_title: a.Exam.title,
//       score: a.score,
//       total_marks: a.Exam.total_marks,
//       pass_status: a.pass_status,
//     }));

//     res.json({ summary });
//   } catch (err) {
//     console.error("Exam Summary Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };




// controllers/exam.controller.js

// import { Exam } from "../models/exam.model.js";
// import { Attempt } from "../models/attempt.model.js";

// const MAX_RETRY = 5;

// // -----------------------------
// // HELPER: Get IST CURRENT TIME
// // -----------------------------
// const getISTNow = () => {
//   return new Date(
//     new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//   );
// };

// // -----------------------------
// // START EXAM
// // -----------------------------
// export const startExam = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const { subject, level } = req.params;

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: 0 },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     const nowIST = getISTNow();
//     const startIST = new Date(exam.start_time);
//     const endIST = new Date(exam.end_time);

//     // ⛔ Check exam start/end
//     if (nowIST < startIST) {
//       return res.status(403).json({
//         message: "Exam has not started yet",
//         starts_at: startIST,
//       });
//     }

//     if (nowIST > endIST) {
//       return res.status(403).json({
//         message: "Exam has ended",
//       });
//     }

//     // Count submitted attempts
//     const attempts = await Attempt.findAll({
//       where: { user_id: userId, exam_id: exam.id, status: "SUBMITTED" },
//       order: [["created_at", "ASC"]],
//     });

//     const passed = attempts.some((a) => a.score >= exam.passing_marks);

//     if (passed) {
//       return res.status(403).json({ message: "You already passed this exam" });
//     }

//     const retryCount = attempts.length;

//     if (retryCount >= MAX_RETRY) {
//       return res.status(403).json({
//         message: `Max retry limit of ${MAX_RETRY} reached`,
//       });
//     }

//     res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       retryCount,
//       maxRetry: MAX_RETRY,
//     });
//   } catch (err) {
//     console.error("Start Exam Error:", err);
//     res.status(500).json({ message: "Failed to start exam" });
//   }
// };

// // -----------------------------
// // GET PENDING EXAM
// // -----------------------------
// export const getPendingExam = async (req, res) => {
//   try {
//     const user_id = req.user.id;
//     const subject = req.query.subject?.trim().toUpperCase();

//     if (!subject) {
//       return res.status(400).json({ error: "Subject is required" });
//     }

//     const nowIST = getISTNow();

//     const exams = await Exam.findAll({
//       where: { subject, is_deleted: 0 },
//       order: [["level_number", "ASC"]],
//     });

//     for (const exam of exams) {
//       const startIST = new Date(exam.start_time);
//       const endIST = new Date(exam.end_time);

//       // Skip exams not started or expired
//       if (nowIST < startIST || nowIST > endIST) continue;

//       const attemptCount = await Attempt.count({
//         where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
//       });

//       if (attemptCount < exam.max_attempts) {
//         return res.json({
//           pending_exam: {
//             id: exam.id,
//             title: exam.title,
//             level_number: exam.level_number,
//             duration_minutes: exam.duration_minutes,
//           },
//         });
//       }
//     }

//     res.json({ pending_exam: null });
//   } catch (err) {
//     console.error("Pending Exam Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

// // -----------------------------
// // EXAM SUMMARY
// // -----------------------------
// export const getExamSummary = async (req, res) => {
//   try {
//     const attempts = await Attempt.findAll({
//       where: { user_id: req.user.id },
//       include: [{ model: Exam }],
//       order: [["created_at", "DESC"]],
//     });

//     const summary = attempts.map((a) => ({
//       exam_id: a.exam_id,
//       subject: a.Exam.subject,
//       level: a.Exam.level_number,
//       exam_title: a.Exam.title,
//       score: a.score,
//       total_marks: a.Exam.total_marks,
//       pass_status: a.pass_status,
//     }));

//     res.json({ summary });
//   } catch (err) {
//     console.error("Exam Summary Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };




// // controllers/exam.controller.js

// import { Exam } from "../models/exam.model.js";
// import { Attempt } from "../models/attempt.model.js";

// const MAX_RETRY = 5;

// // -----------------------------
// // HELPER: Get IST CURRENT TIME
// // -----------------------------
// const getISTNow = () => {
//   return new Date(
//     new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//   );
// };

// // -----------------------------
// // HELPER: Convert UTC → IST string
// // -----------------------------
// const toISTString = (utcDate) => {
//   if (!utcDate) return null;
//   return new Date(utcDate).toLocaleString("en-IN", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });
// };

// // -----------------------------
// // START EXAM
// // -----------------------------
// // export const startExam = async (req, res) => {
// //   try {
// //     const userId = req.user.id;
// //     const { subject, level } = req.params;

// //     const exam = await Exam.findOne({
// //       where: { subject, level_number: level, is_deleted: 0 },
// //     });

// //     if (!exam) {
// //       return res.status(404).json({ message: "Exam not found" });
// //     }

// //     const nowIST = getISTNow();
// //     const startIST = new Date(exam.start_time);
// //     const endIST = new Date(exam.end_time);

// //     // ⛔ Check exam start/end
// //     if (nowIST < startIST) {
// //       return res.status(403).json({
// //         message: "Exam has not started yet",
// //         starts_at: toISTString(startIST),
// //       });
// //     }

// //     if (nowIST > endIST) {
// //       return res.status(403).json({
// //         message: "Exam has ended",
// //         ended_at: toISTString(endIST),
// //       });
// //     }

// //     // Count submitted attempts
// //     const attempts = await Attempt.findAll({
// //       where: { user_id: userId, exam_id: exam.id, status: "SUBMITTED" },
// //       order: [["created_at", "ASC"]],
// //     });

// //     const passed = attempts.some((a) => a.score >= exam.passing_marks);

// //     if (passed) {
// //       return res.status(403).json({ message: "You already passed this exam" });
// //     }

// //     const retryCount = attempts.length;

// //     if (retryCount >= MAX_RETRY) {
// //       return res.status(403).json({
// //         message: `Max retry limit of ${MAX_RETRY} reached`,
// //       });
// //     }

// //     res.json({
// //       exam_id: exam.id,
// //       duration: exam.duration_minutes,
// //       retryCount,
// //       maxRetry: MAX_RETRY,
// //       start_time: toISTString(startIST),
// //       end_time: toISTString(endIST),
// //     });
// //   } catch (err) {
// //     console.error("Start Exam Error:", err);
// //     res.status(500).json({ message: "Failed to start exam" });
// //   }
// // };

// export const startExam = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const { subject, level } = req.params;

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: 0 },
//     });
//     if (!exam) return res.status(404).json({ message: "Exam not found" });

//     const nowIST = getISTNow();
//     const startIST = new Date(exam.start_time);
//     const endIST = new Date(exam.end_time);

//     if (nowIST < startIST) {
//       return res.status(403).json({ message: "Exam has not started yet" });
//     }
//     if (nowIST > endIST) {
//       return res.status(403).json({ message: "Exam has ended" });
//     }

//     // Count attempts, pass check, etc...
//     const attempts = await Attempt.findAll({
//       where: { user_id: userId, exam_id: exam.id, status: "SUBMITTED" },
//     });
//     const passed = attempts.some(a => a.score >= exam.passing_marks);
//     if (passed) return res.status(403).json({ message: "You already passed this exam" });

//     const retryCount = attempts.length;
//     if (retryCount >= MAX_RETRY) {
//       return res.status(403).json({ message: `Max retry limit reached` });
//     }

//     // ✅ Fetch questions and options
//     const questionIds = JSON.parse(exam.selected_questions || "[]");
//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [{ model: Option, attributes: ["id", "text", "is_correct"] }],
//       order: sequelize.literal(`FIELD(id, ${questionIds.join(",")})`),
//     });

//     res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       questions,
//       retryCount,
//       maxRetry: MAX_RETRY,
//       start_time: toISTString(startIST),
//       end_time: toISTString(endIST),
//     });
//   } catch (err) {
//     console.error("Start Exam Error:", err);
//     res.status(500).json({ message: "Failed to start exam" });
//   }
// };


// // -----------------------------
// // GET PENDING EXAM
// // -----------------------------
// export const getPendingExam = async (req, res) => {
//   try {
//     const user_id = req.user.id;
//     const subject = req.query.subject?.trim();

//     if (!subject) {
//       return res.status(400).json({ error: "Subject is required" });
//     }

//     const nowIST = getISTNow();

//     const exams = await Exam.findAll({
//       where: { subject, is_deleted: 0 },
//       order: [["level_number", "ASC"]],
//     });

//     for (const exam of exams) {
//       const startIST = new Date(exam.start_time);
//       const endIST = new Date(exam.end_time);

//       // Skip exams not started or expired
//       if (nowIST < startIST || nowIST > endIST) continue;

//       const attemptCount = await Attempt.count({
//         where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
//       });

//       if (attemptCount < exam.max_attempts) {
//         return res.json({
//           pending_exam: {
//             id: exam.id,
//             title: exam.title,
//             level_number: exam.level_number,
//             duration_minutes: exam.duration_minutes,
//             start_time: toISTString(startIST),
//             end_time: toISTString(endIST),
//           },
//         });
//       }
//     }

//     res.json({ pending_exam: null });
//   } catch (err) {
//     console.error("Pending Exam Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

// // -----------------------------
// // EXAM SUMMARY
// // -----------------------------
// export const getExamSummary = async (req, res) => {
//   try {
//     const attempts = await Attempt.findAll({
//       where: { user_id: req.user.id },
//       include: [{ model: Exam }],
//       order: [["created_at", "DESC"]],
//     });

//     const summary = attempts.map((a) => ({
//       exam_id: a.exam_id,
//       subject: a.Exam.subject,
//       level: a.Exam.level_number,
//       exam_title: a.Exam.title,
//       score: a.score,
//       total_marks: a.Exam.total_marks,
//       pass_status: a.pass_status,
//       start_time: toISTString(a.Exam.start_time),
//       end_time: toISTString(a.Exam.end_time),
//     }));

//     res.json({ summary });
//   } catch (err) {
//     console.error("Exam Summary Error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };













// controllers/exam.controller.js
import { Exam } from "../models/exam.model.js";
import { Question } from "../models/question.model.js";
import { Option } from "../models/option.model.js";
import { Attempt } from "../models/attempt.model.js";
import sequelize from "../config/db.js";

const MAX_RETRY = 5;

// -----------------------------
// HELPER: Get IST CURRENT TIME
// -----------------------------
const getISTNow = () => {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
};

// -----------------------------
// HELPER: Convert UTC → IST string
// -----------------------------
const toISTString = (utcDate) => {
  if (!utcDate) return null;
  return new Date(utcDate).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

// -----------------------------
// START EXAM
// -----------------------------
export const startExam = async (req, res) => {
  try {
    const userId = req.user.id;
    const { subject, level } = req.params;

    const exam = await Exam.findOne({
      where: { subject, level_number: level, is_deleted: 0 },
    });
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const nowIST = getISTNow();
    const startIST = new Date(exam.start_time);
    const endIST = new Date(exam.end_time);

    if (nowIST < startIST)
      return res.status(403).json({ message: "Exam has not started yet" });
    if (nowIST > endIST)
      return res.status(403).json({ message: "Exam has ended" });

    const attempts = await Attempt.findAll({
      where: { user_id: userId, exam_id: exam.id, status: "SUBMITTED" },
    });
    const passed = attempts.some((a) => a.score >= exam.passing_marks);
    if (passed)
      return res.status(403).json({ message: "You already passed this exam" });

    const retryCount = attempts.length;
    if (retryCount >= MAX_RETRY)
      return res.status(403).json({ message: `Max retry limit reached` });

    // ----------------------------
    // Fetch questions and options
    // ----------------------------
    const questionIds = JSON.parse(exam.selected_questions || "[]");
    const questionsRaw = await Question.findAll({
      where: { id: questionIds },
      include: [{ model: Option, attributes: ["id", "text"] }], // hide is_correct
      order: sequelize.literal(`FIELD(id, ${questionIds.join(",")})`),
    });

    const questions = questionsRaw.map((q) => ({
      id: q.id,
      text: q.text,
      options: q.Options.map((o) => ({ id: o.id, text: o.text })),
    }));

    res.json({
      exam_id: exam.id,
      duration: exam.duration_minutes,
      question_ids: questionIds,
      questions,
      retryCount,
      maxRetry: MAX_RETRY,
      start_time: toISTString(startIST),
      end_time: toISTString(endIST),
    });
  } catch (err) {
    console.error("Start Exam Error:", err);
    res.status(500).json({ message: "Failed to start exam" });
  }
};

// -----------------------------
// GET PENDING EXAM
// -----------------------------
export const getPendingExam = async (req, res) => {
  try {
    const user_id = req.user.id;
    const subject = req.query.subject?.trim();

    if (!subject) return res.status(400).json({ error: "Subject is required" });

    const nowIST = getISTNow();

    const exams = await Exam.findAll({
      where: { subject, is_deleted: 0 },
      order: [["level_number", "ASC"]],
    });

    for (const exam of exams) {
      const startIST = new Date(exam.start_time);
      const endIST = new Date(exam.end_time);

      if (nowIST < startIST || nowIST > endIST) continue;

      const attemptCount = await Attempt.count({
        where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
      });

      if (attemptCount < exam.max_attempts) {
        return res.json({
          pending_exam: {
            id: exam.id,
            title: exam.title,
            level_number: exam.level_number,
            duration_minutes: exam.duration_minutes,
            start_time: toISTString(startIST),
            end_time: toISTString(endIST),
          },
        });
      }
    }

    res.json({ pending_exam: null });
  } catch (err) {
    console.error("Pending Exam Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// -----------------------------
// EXAM SUMMARY
// -----------------------------
export const getExamSummary = async (req, res) => {
  try {
    const attempts = await Attempt.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Exam }],
      order: [["created_at", "DESC"]],
    });

    const summary = attempts.map((a) => ({
      exam_id: a.exam_id,
      subject: a.Exam.subject,
      level: a.Exam.level_number,
      exam_title: a.Exam.title,
      score: a.score,
      total_marks: a.Exam.total_marks,
      pass_status: a.pass_status,
      start_time: toISTString(a.Exam.start_time),
      end_time: toISTString(a.Exam.end_time),
    }));

    res.json({ summary });
  } catch (err) {
    console.error("Exam Summary Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
