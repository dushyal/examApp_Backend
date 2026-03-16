// import { sequelize } from "../config/db.js";
// import { Question } from "../models/question.model.js";
// import { Attempt } from "../models/attempt.model.js";

// // ============================
// // 1️⃣ GET RANDOM 10 QUESTIONS
// // ============================
// export const getExamQuestions = async (req, res) => {
//   try {
//     const { subject, level } = req.params;

//     const questions = await Question.findAll({
//       where: {
//         subject,
//         level_number: level,
//       },
//       order: sequelize.random(),   // RANDOM questions
//       limit: 10,                  
//     });

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     return res.json({
//       total: questions.length,
//       duration: 10,
//       questions,
//     });

//   } catch (error) {
//     console.error("Error fetching questions:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };


// // ============================
// // 2️⃣ SUBMIT EXAM (Add this!!!)
// // ============================
// export const submitExam = async (req, res) => {
//   try {
//     const { user_id, subject, level, answers } = req.body;

//     let score = 0;

//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//     });

//     questions.forEach((q) => {
//       if (answers[q.id] && answers[q.id] === q.correct_option) {
//         score += q.marks;
//       }
//     });

//     const pass_status = score >= 20 ? "pass" : "fail";

//     await Attempt.create({
//       user_id,
//       exam_id: 1,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       score,
//       pass_status,
//     });

//   } catch (error) {
//     console.error("Submit error:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };



// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { sequelize } from "../config/db.js";

// // ==========================
// // 1️⃣ GET exam questions
// // ==========================
// export const getExamQuestions = async (req, res) => {
//   try {
//     const { subject, level } = req.params;

//     const questions = await Question.findAll({
//       where: {
//         subject,
//         level_number: level,
//       },
//       include: [
//         {
//           model: Option,
//           attributes: ["id", "text"], // don't send correct answer
//         },
//       ],
//       order: sequelize.random(), // optional: randomize questions
//       limit: 10,                 // only 10 questions
//     });

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     return res.json({
//       count: questions.length,
//       questions,
//     });
//   } catch (error) {
//     console.error("Get Questions Error:", error);
//     return res.status(500).json({ error: error.message });
//   }
// };

// // ==========================
// // 2️⃣ SUBMIT exam answers
// // ==========================
// export const submitExam = async (req, res) => {
//   try {
//     const { user_id, subject, level, answers } = req.body;

//     let score = 0;

//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//       include: [{ model: Option }],
//     });

//     questions.forEach((q) => {
//       const selectedOptionId = answers[q.id];
//       const correctOption = q.Options.find(opt => opt.is_correct);
//       if (selectedOptionId && correctOption && selectedOptionId === correctOption.id) {
//         score += q.marks;
//       }
//     });

//     const pass_status = score >= 20 ? "pass" : "fail";

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id: 1,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       score,
//       pass_status,
//       attempt_id: attempt.id,
//     });
//   } catch (error) {
//     console.error("Submit Exam Error:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };










// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { sequelize } from "../config/db.js";

// // ==========================
// // 1️⃣ GET exam questions
// // =========================
// export const getExamQuestions = async (req, res) => {
//   try {
//     const { subject, level } = req.params;

//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//       include: [
//         {
//           model: Option,
//           attributes: ["id", "text"], // do not send correct answer
//         },
//       ],
//       order: sequelize.random(), // randomize questions
//       limit: 10,                 // only 10 questions
//     });

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found for this subject/level" });
//     }

//     return res.json({
//       subject,
//       level,
//       count: questions.length,
//       questions,
//     });
//   } catch (error) {
//     console.error("Get Questions Error:", error);
//     return res.status(500).json({ error: error.message });
//   }
// };

// // ==========================
// // 2️⃣ SUBMIT exam answers
// // =========================
// export const submitExam = async (req, res) => {
//   try {
//     const { user_id, exam_id, subject, level, answers } = req.body;

//     let score = 0;

//     // Fetch all questions for this subject + level
//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//       include: [{ model: Option }],
//     });

//     questions.forEach((q) => {
//       const selectedOptionId = answers[q.id];
//       const correctOption = q.Options.find(opt => opt.is_correct);
//       if (selectedOptionId && correctOption && selectedOptionId === correctOption.id) {
//         score += q.marks;
//       }
//     });

//     const pass_status = score >= 20 ? "pass" : "fail";

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id,               // actual exam attempted
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       score,
//       pass_status,
//       attempt_id: attempt.id,
//     });
//   } catch (error) {
//     console.error("Submit Exam Error:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };






// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { Exam } from "../models/exam.model.js";
// import { sequelize } from "../config/db.js";


// // ==========================
// // 1️⃣ GET exam questions
// // =========================
// export const getExamQuestions = async (req, res) => {
//   try {
//     const { subject, level } = req.params;

//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//       include: [
//         {
//           model: Option,
//           attributes: ["id", "text" ,"is_correct"], // do not send correct answer
//         },

//       ],
//       order: sequelize.random(), // randomize questions
//       limit: 10,                 // only 10 questions
//     });

//     //  console.log(is_correct);

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found for this subject/level" });
//     }

//     return res.json({
//       subject,
//       level,
//       count: questions.length,
//       questions,
//     });
//   } catch (error) {
//     console.error("Get Questions Error:", error);
//     return res.status(500).json({ error: error.message });
//   }
// };


// // SUBMIT exam answers
// export const submitExam = async (req, res) => {
//   try {
//     const { subject, level, answers } = req.body;

//     // 🔥 Always use JWT user id
//     const user_id = req.user.id;

//     // Find exam
//     const exam = await Exam.findOne({
//       where: { subject, level_number: level }
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     const questions = await Question.findAll({
//       where: { subject, level_number: level },
//       include: [{ model: Option, as: "options" }],
//     });

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     let score = 0;
//     const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

//     questions.forEach((q) => {
//       const selectedOptionId = answers[q.id];
//       const correctOption = q.options.find((opt) => opt.is_correct);
//       if (selectedOptionId && correctOption && selectedOptionId === correctOption.id) {
//         score += q.marks;
//       }
//     });

//     const pass_status = score >= totalMarks * 0.4 ? "pass" : "fail";

//     // 🔥 Correct attempt create
//     const attempt = await Attempt.create({
//       user_id: user_id,      // REQUIRED
//       exam_id: exam.id,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     res.json({
//       score,
//       totalMarks,
//       pass_status,
//       attempt_id: attempt.id,
//     });

//   } catch (err) {
//     console.error("Submit Exam Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };


// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { Exam } from "../models/exam.model.js";
// import { sequelize } from "../config/db.js";

// // ======================================
// // 1️⃣ GET DYNAMIC EXAM QUESTIONS
// // ======================================
// // export const getExamQuestions = async (req, res) => {
// //   try {
// //     const { subject, level } = req.params;

// //     // 1. find exam
// //     const exam = await Exam.findOne({
// //       where: { subject, level_number: level }
// //     });

// //     if (!exam) {
// //       return res.status(404).json({ message: "Exam not found" });
// //     }

// //     let questions;

// //     // 2. MANUAL MODE (selected_questions)
// //     if (exam.mode === "manual") {
// //       const selectedIds = exam.selected_questions || [];

// //       questions = await Question.findAll({
// //         where: { id: selectedIds },
// //         include: [{
// //           model: Option,
// //           attributes: ["id", "text"]  // don't send answers
// //         }]
// //       });
// //     }

// //     // 3. AUTO MODE (random)
// //     else {
// //       questions = await Question.findAll({
// //         where: { subject, level_number: level },
// //         include: [{
// //           model: Option,
// //           attributes: ["id", "text"]
// //         }],
// //         order: sequelize.random(),
// //         limit: exam.total_questions,
// //       });
// //     }

// //     return res.json({
// //       exam_id: exam.id,
// //       subject,
// //       level,
// //       duration: exam.duration_minutes,
// //       total_questions: questions.length,
// //       start_time: exam.start_time,
// //       end_time: exam.end_time,
// //       questions
// //     });

// //   } catch (error) {
// //     console.error("Get Exam Error:", error);
// //     res.status(500).json({ error: error.message });
// //   }
// // };



// // export const getExamQuestions = async (req, res) => {
// //   try {
// //     // ✅ AUTH CHECK
// //     if (!req.user || !req.user.id) {
// //       return res.status(403).json({ message: "Unauthorized" });
// //     }

// //     const user_id = req.user.id;

// //     // ✅ NORMALIZE PARAMS
// //     const subject = req.params.subject.trim().toUpperCase();
// //     const level = Number(req.params.level);

// //     // ✅ FIND EXAM
// //     const exam = await Exam.findOne({
// //       where: {
// //         subject,
// //         level_number: level,
// //         is_deleted: 0,
// //       },
// //     });

// //     if (!exam) {
// //       return res.status(404).json({ message: "Exam not found" });
// //     }

// //     // ⏱ TIME CHECK
// //     const now = new Date();
// //     if (now < exam.start_time || now > exam.end_time) {
// //       return res.status(403).json({ message: "Exam not active" });
// //     }

// //     // 🧮 ATTEMPT CHECK
// //     const attemptCount = await Attempt.count({
// //       where: { user_id, exam_id: exam.id },
// //     });

// //     // if (attemptCount >= exam.max_attempts) {
// //     //   return res.status(403).json({ message: "Max attempts exceeded" });
// //     // }

// //     let questionIds = [];

// //     // 🎯 MANUAL MODE
// //     if (exam.mode === "manual") {
// //       questionIds = Array.isArray(exam.selected_questions)
// //         ? exam.selected_questions
// //         : JSON.parse(exam.selected_questions || "[]");
// //     }

// //     // 🎲 AUTO MODE
// //     else {
// //       const randomQs = await Question.findAll({
// //         where: { subject, level_number: level },
// //         order: sequelize.random(),
// //         limit: exam.total_questions,
// //       });
// //       questionIds = randomQs.map((q) => q.id);
// //     }

// //     if (questionIds.length === 0) {
// //       return res.status(404).json({ message: "No questions found" });
// //     }

// //     const questions = await Question.findAll({
// //       where: { id: questionIds },
// //       include: [
// //         {
// //           model: Option,
// //           attributes: ["id", "text"],
// //         },
// //       ],
// //     });

// //     return res.json({
// //       exam_id: exam.id,
// //       duration: exam.duration_minutes,
// //       question_ids: questionIds,
// //       questions,
// //     });

// //   } catch (err) {
// //     console.error("GET EXAM ERROR:", err);
// //     return res.status(500).json({ message: "Server error" });
// //   }
// // };


// export const getExamQuestions = async (req, res) => {
//   try {
//     // ✅ AUTH CHECK
//     if (!req.user?.id) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }

//     const user_id = req.user.id;

//     // ✅ NORMALIZE PARAMS
//     const subject = req.params.subject.trim().toUpperCase();
//     const level = Number(req.params.level);

//     // ✅ FIND EXAM
//     const exam = await Exam.findOne({
//       where: {
//         subject,
//         level_number: level,
//         is_deleted: 0,
//       },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     // ⏱ TIME CHECK
//     const now = new Date();
//     if (now < exam.start_time || now > exam.end_time) {
//       return res.status(403).json({ message: "Exam not active" });
//     }

//     // 🧮 ATTEMPT CHECK
//     const attemptCount = await Attempt.count({
//       where: { user_id, exam_id: exam.id },
//     });

//     // let questionIds = [];

//     let questionIds = [];


//     const parseSelectedQuestions = (value) => {
//   try {
//     if (!value) return [];

//     // already array
//     if (Array.isArray(value)) return value;

//     // first parse
//     let parsed = JSON.parse(value);

//     // second parse if still string
//     if (typeof parsed === "string") {
//       parsed = JSON.parse(parsed);
//     }

//     return Array.isArray(parsed) ? parsed : [];
//   } catch (err) {
//     console.error("❌ selected_questions parse error:", err);
//     return [];
//   }
// };


//     // 🎯 MANUAL MODE (FIXED 🔥)
//     if (exam.mode === "manual") {
//       questionIds = parseSelectedQuestions(exam.selected_questions);
//     }
//     // 🎲 AUTO MODE
//     else {
//       const randomQs = await Question.findAll({
//         where: { subject, level_number: level },
//         order: sequelize.random(),
//         limit: exam.total_questions,
//       });
//       questionIds = randomQs.map(q => q.id);
//     }

//     if (!questionIds.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     // ✅ FETCH ONLY DB-SELECTED QUESTIONS
//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [
//         {
//           model: Option,
//           attributes: ["id", "text"],
//         },
//       ],
//     });

//     return res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       questions,
//     });

//   } catch (err) {
//     console.error("GET EXAM ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };


// // ======================================
// // 2️⃣ SUBMIT EXAM ANSWERS
// // ======================================
// // export const submitExam = async (req, res) => {
// //   try {
// //     const { subject, level } = req.params;
// //     const { answers } = req.body;

// //     const user_id = req.user.id;

// //     const exam = await Exam.findOne({
// //       where: { subject, level_number: level }
// //     });

// //     if (!exam) return res.status(404).json({ message: "Exam not found" });

// //     const questions = await Question.findAll({
// //       where: { subject, level_number: level },
// //       include: [{ model: Option, as: "options" }],
// //     });

// //     let score = 0;
// //     const totalMarks = questions.reduce((s, q) => s + q.marks, 0);

// //     questions.forEach(q => {
// //       const selected = answers[q.id];
// //       const correct = q.options.find(o => o.is_correct);

// //       if (selected && correct && selected == correct.id) {
// //         score += q.marks;
// //       }
// //     });

// //     const pass_status = score >= totalMarks * (exam.passing_marks / 100)
// //       ? "pass" : "fail";

// //     const attempt = await Attempt.create({
// //       user_id,
// //       exam_id: exam.id,
// //       attempt_number: 1,
// //       started_at: new Date(),
// //       submitted_at: new Date(),
// //       status: "SUBMITTED",
// //       score,
// //       pass_status
// //     });

// //     res.json({
// //       score,
// //       totalMarks,
// //       pass_status,
// //       attempt_id: attempt.id
// //     });

// //   } catch (err) {
// //     console.error("Submit Error:", err);
// //     res.status(500).json({ message: "Server error" });
// //   }
// // };


// export const submitExam = async (req, res) => {
//   try {
//     const { subject, level } = req.params;
//     const { answers, question_ids } = req.body;
//     const user_id = req.user.id;

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: 0 }
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     // ✅ Must answer at least one question
//     if (!answers || Object.keys(answers).length === 0) {
//       return res.status(400).json({
//         message: "You must answer at least one question"
//       });
//     }

//     const questions = await Question.findAll({
//       where: { id: question_ids },
//       include: [{ model: Option, as: "options" }]
//     });

//     let score = 0;

//     questions.forEach(q => {
//       const selected = answers[q.id];
//       const correct = q.options.find(o => o.is_correct);
//       if (selected && correct && selected == correct.id) {
//         score += q.marks;
//       }
//     });

//     const totalMarks = exam.total_marks;

//     const passingPercentage = Number(
//       ((exam.passing_marks / totalMarks) * 100).toFixed(2)
//     );

//     const studentPercentage = Number(
//       ((score / totalMarks) * 100).toFixed(2)
//     );

//     const pass_status =
//       studentPercentage >= passingPercentage ? "pass" : "fail";

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id: exam.id,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     res.json({
//       score,
//       totalMarks,
//       studentPercentage,
//       passingPercentage,
//       pass_status,
//       attempt_id: attempt.id
//     });

//   } catch (err) {
//     console.error("SUBMIT ERROR:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };







// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { Exam } from "../models/exam.model.js";
// import { sequelize } from "../config/db.js";

// export const getExamQuestions = async (req, res) => {
//   try {
//     if (!req.user?.id) return res.status(403).json({ message: "Unauthorized" });

//     const user_id = req.user.id;
//     const subject = req.params.subject.trim().toUpperCase();
//     const level = Number(req.params.level);

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: 0 },
//     });

//     if (!exam) return res.status(404).json({ message: "Exam not found" });

//     const now = new Date();
//     if (now < exam.start_time || now > exam.end_time)
//       return res.status(403).json({ message: "Exam not active" });

//     // 🔹 Parse selected_questions safely
//     const parseSelectedQuestions = (value) => {
//       try {
//         if (!value) return [];
//         let parsed = JSON.parse(value); // parse once
//         if (typeof parsed === "string") parsed = JSON.parse(parsed); // parse again if needed
//         return Array.isArray(parsed) ? parsed : [];
//       } catch (err) {
//         console.error("❌ selected_questions parse error:", err);
//         return [];
//       }
//     };

//     let questionIds = [];

//     if (exam.mode === "manual") {
//       // ✅ Only fetch the questions in selected_questions
//       questionIds = parseSelectedQuestions(exam.selected_questions);
//     } else {
//       // AUTO mode (optional)
//       // const randomQs = await Question.findAll({
//       //   where: { subject, level_number: level },
//       //   order: sequelize.random(),
//       //   limit: exam.total_questions,

//       // });
//       // questionIds = randomQs.map((q) => q.id);

//       questionIds = parseSelectedQuestions(exam.selected_questions);



//     }

//     if (!questionIds.length)
//       return res.status(404).json({ message: "No questions found" });

//     // 🔹 Fetch questions and options
//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [{ model: Option, attributes: ["id", "text"] }],
//       order: sequelize.literal(`FIELD(questions.id, ${questionIds.join(",")})`), // preserve order
//     });

//     return res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       questions,
//     });

//   } catch (err) {
//     console.error("GET EXAM ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };


// /* ------------------------------------------
// | SUBMIT EXAM
// ------------------------------------------- */
// export const submitExam = async (req, res) => {
//   try {
//     const { subject, level } = req.params;
//     const { answers, question_ids } = req.body;
//     const user_id = req.user.id;

//     const exam = await Exam.findOne({
//       where: {
//         subject: subject.trim().toUpperCase(),
//         level_number: level,
//         is_deleted: 0,
//       },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     // ❗ At least one answer
//     if (!answers || Object.keys(answers).length === 0) {
//       return res.status(400).json({
//         message: "You must answer at least one question",
//       });
//     }

//     const questions = await Question.findAll({
//       where: { id: question_ids },
//       include: [{ model: Option, as: "options" }],
//     });

//     let score = 0;

//     questions.forEach((q) => {
//       const selected = answers[q.id];
//       const correct = q.options.find((o) => o.is_correct);
//       if (selected && correct && selected == correct.id) {
//         score += q.marks;
//       }
//     });

//     const totalMarks = exam.total_marks;

//     const passingPercentage = Number(
//       ((exam.passing_marks / totalMarks) * 100).toFixed(2)
//     );

//     const studentPercentage = Number(
//       ((score / totalMarks) * 100).toFixed(2)
//     );

//     const pass_status =
//       studentPercentage >= passingPercentage ? "pass" : "fail";

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id: exam.id,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       score,
//       totalMarks,
//       studentPercentage,
//       passingPercentage,
//       pass_status,
//       attempt_id: attempt.id,
//     });
//   } catch (err) {
//     console.error("SUBMIT ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };






// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { Attempt } from "../models/attempt.model.js";
// import { Exam } from "../models/exam.model.js";
// import { sequelize } from "../config/db.js";

// /* =====================================================
//    GET EXAM QUESTIONS (IST TIME CHECK)
// ===================================================== */
// export const getExamQuestions = async (req, res) => {
//   try {
//     if (!req.user?.id) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }

//     const subject = req.params.subject.trim().toUpperCase();
//     const level = Number(req.params.level);

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: false },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     // ✅ Current time in IST
//     const nowIST = new Date(
//       new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//     );

//     if (
//       (exam.start_time && nowIST < new Date(exam.start_time)) ||
//       (exam.end_time && nowIST > new Date(exam.end_time))
//     ) {
//       return res.status(403).json({ message: "Exam not active" });
//     }

//     // ✅ Safe JSON parser
//     const parseSelectedQuestions = (value) => {
//       try {
//         if (!value) return [];
//         if (Array.isArray(value)) return value;

//         let parsed = JSON.parse(value);
//         if (typeof parsed === "string") parsed = JSON.parse(parsed);

//         return Array.isArray(parsed) ? parsed : [];
//       } catch (err) {
//         console.error("❌ selected_questions parse error:", err);
//         return [];
//       }
//     };

//     const questionIds = parseSelectedQuestions(exam.selected_questions);

//     if (!questionIds.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [{ model: Option, attributes: ["id", "text"] }],
//       order: sequelize.literal(`FIELD(questions.id, ${questionIds.join(",")})`),
//     });

//     return res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       questions,
//     });
//   } catch (err) {
//     console.error("GET EXAM ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// /* =====================================================
//    SUBMIT EXAM
// ===================================================== */
// export const submitExam = async (req, res) => {
//   try {
//     const { subject, level } = req.params;
//     const { answers, question_ids } = req.body;
//     const user_id = req.user.id;

//     const exam = await Exam.findOne({
//       where: {
//         subject: subject.trim().toUpperCase(),
//         level_number: Number(level),
//         is_deleted: false,
//       },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     if (!answers || Object.keys(answers).length === 0) {
//       return res.status(400).json({
//         message: "You must answer at least one question",
//       });
//     }

//     const questions = await Question.findAll({
//       where: { id: question_ids },
//       include: [{ model: Option, as: "options" }],
//     });

//     let score = 0;

//     questions.forEach((q) => {
//       const selected = answers[q.id];
//       const correct = q.options.find((o) => o.is_correct);
//       if (selected && correct && selected == correct.id) {
//         score += q.marks;
//       }
//     });

//     const totalMarks = exam.total_marks;

//     const studentPercentage = Number(
//       ((score / totalMarks) * 100).toFixed(2)
//     );

//     const passingPercentage = Number(
//       ((exam.passing_marks / totalMarks) * 100).toFixed(2)
//     );

//     const pass_status =
//       studentPercentage >= passingPercentage ? "pass" : "fail";

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id: exam.id,
//       attempt_number: 1,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       score,
//       totalMarks,
//       studentPercentage,
//       passingPercentage,
//       pass_status,
//       attempt_id: attempt.id,
//     });
//   } catch (err) {
//     console.error("SUBMIT ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };




/* =====================================================
GET EXAM QUESTIONS (with IST time check & retry)
===================================================== */
// export const getExamQuestions = async (req, res) => {
//   try {
//     const user_id = req.user?.id;
//     if (!user_id) return res.status(403).json({ message: "Unauthorized" });

//     const subject = req.params.subject.trim().toUpperCase();
//     const level = Number(req.params.level);

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: false },
//     });

//     if (!exam) return res.status(404).json({ message: "Exam not found" });

//     // Current IST time
//     const nowIST = new Date(
//       new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//     );

//     if (
//       (exam.start_time && nowIST < new Date(exam.start_time)) ||
//       (exam.end_time && nowIST > new Date(exam.end_time))
//     ) {
//       return res.status(403).json({ message: "Exam not active" });
//     }

//     // Past attempts
//     const attempts = await Attempt.findAll({
//       where: { user_id, exam_id: exam.id, status: "SUBMITTED" },
//       order: [["created_at", "ASC"]],
//     });

//     const retryCount = attempts.length;
//     const passed = attempts.some(a => a.pass_status === "pass");

//     if (passed) {
//       return res.status(403).json({ message: "You already passed this exam" });
//     }

//     if (retryCount >= exam.max_attempts) {
//       return res
//         .status(403)
//         .json({ message: `Max retry limit of ${exam.max_attempts} reached` });
//     }

//     // Parse selected questions safely
//     const parseSelectedQuestions = (value) => {
//       try {
//         if (!value) return [];
//         if (Array.isArray(value)) return value;
//         let parsed = JSON.parse(value);
//         if (typeof parsed === "string") parsed = JSON.parse(parsed);
//         return Array.isArray(parsed) ? parsed : [];
//       } catch (err) {
//         console.error("Selected questions parse error:", err);
//         return [];
//       }
//     };

//     const questionIds = parseSelectedQuestions(exam.selected_questions);
//     if (!questionIds.length) return res.status(404).json({ message: "No questions found" });

//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [{ model: Option, attributes: ["id", "text", "is_correct"] }],
//       order: sequelize.literal(`FIELD(questions.id, ${questionIds.join(",")})`),
//     });

//     return res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       retryCount,
//       maxRetry: exam.max_attempts,
//       questions,
//     });
//   } catch (err) {
//     console.error("GET EXAM ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };




// export const getExamQuestions = async (req, res) => {
//   try {
//     if (!req.user?.id) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }

//     const subject = req.params.subject.trim().toUpperCase();
//     const level = Number(req.params.level);

//     const exam = await Exam.findOne({
//       where: { subject, level_number: level, is_deleted: false },
//     });

//     if (!exam) {
//       return res.status(404).json({ message: "Exam not found" });
//     }

//     // ✅ Current time in IST
//     const nowIST = new Date(
//       new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//     );

//     if (
//       (exam.start_time && nowIST < new Date(exam.start_time)) ||
//       (exam.end_time && nowIST > new Date(exam.end_time))
//     ) {
//       return res.status(403).json({ message: "Exam not active" });
//     }

//     // ✅ Safe JSON parser
//     const parseSelectedQuestions = (value) => {
//       try {
//         if (!value) return [];
//         if (Array.isArray(value)) return value;

//         let parsed = JSON.parse(value);
//         if (typeof parsed === "string") parsed = JSON.parse(parsed);

//         return Array.isArray(parsed) ? parsed : [];
//       } catch (err) {
//         console.error("❌ selected_questions parse error:", err);
//         return [];
//       }
//     };

//     const questionIds = parseSelectedQuestions(exam.selected_questions);

//     if (!questionIds.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     const questions = await Question.findAll({
//       where: { id: questionIds },
//       include: [{ model: Option, attributes: ["id", "text"] }],
//       order: sequelize.literal(`FIELD(questions.id, ${questionIds.join(",")})`),
//     });

//     return res.json({
//       exam_id: exam.id,
//       duration: exam.duration_minutes,
//       question_ids: questionIds,
//       questions,
//     });
//   } catch (err) {
//     console.error("GET EXAM ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };



/* =====================================================
SUBMIT EXAM (with score calculation)
===================================================== */
// export const submitExam = async (req, res) => {
//   try {
//     const { subject, level } = req.params;
//     const { answers, question_ids } = req.body;
//     const user_id = req.user.id;

//     const exam = await Exam.findOne({
//       where: { subject: subject.trim().toUpperCase(), level_number: Number(level), is_deleted: false },
//     });

//     if (!exam) return res.status(404).json({ message: "Exam not found" });
//     if (!answers || Object.keys(answers).length === 0) {
//       return res.status(400).json({ message: "You must answer at least one question" });
//     }

//     const questions = await Question.findAll({
//       where: { id: question_ids },
//       include: [{ model: Option, as: "options" }],
//     });

//     let score = 0;

//     questions.forEach((q) => {
//       const selected = answers[q.id];
//       const correct = q.options.find((o) => o.is_correct);
//       if (selected && correct && selected == correct.id) {
//         score += q.marks;
//       }
//     });

//     const totalMarks = exam.total_marks;
//     const studentPercentage = Number(((score / totalMarks) * 100).toFixed(2));
//     const passingPercentage = Number(((exam.passing_marks / totalMarks) * 100).toFixed(2));
//     const pass_status = studentPercentage >= passingPercentage ? "pass" : "fail";

//     // Determine attempt number
//     const pastAttempts = await Attempt.count({ where: { user_id, exam_id: exam.id } });
//     const attempt_number = pastAttempts + 1;

//     const attempt = await Attempt.create({
//       user_id,
//       exam_id: exam.id,
//       attempt_number,
//       started_at: new Date(),
//       submitted_at: new Date(),
//       status: "SUBMITTED",
//       score,
//       pass_status,
//     });

//     return res.json({
//       attempt_id: attempt.id,
//       score,
//       totalMarks,
//       studentPercentage,
//       passingPercentage,
//       pass_status,
//       attempt_number,
//       max_attempts: exam.max_attempts,
//     });
//   } catch (err) {
//     console.error("SUBMIT ERROR:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };







import { Question } from "../models/question.model.js";
import { Option } from "../models/option.model.js";
import { Attempt } from "../models/attempt.model.js";
import { Exam } from "../models/exam.model.js";
import { sequelize } from "../config/db.js";

export const getExamQuestions = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const subject = req.params.subject.trim().toUpperCase();
    const level = Number(req.params.level);

    // ✅ Current time in IST
    const nowIST = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    // Get all exams for the subject & level, newest first
    const exams = await Exam.findAll({
      where: { subject, level_number: level, is_deleted: false },
      order: [['start_time', 'DESC']],
    });

    if (!exams.length) {
      return res.status(404).json({ message: "Exam not found" });
    }

    // Pick the first active exam
    const exam = exams.find(e => {
      const start = new Date(e.start_time);
      const end = new Date(e.end_time);
      return start <= nowIST && nowIST <= end;
    }) || exams[0]; // fallback: pick latest exam even if not active

    // Check if exam is active
    const startTime = new Date(exam.start_time);
    const endTime = new Date(exam.end_time);
    if (nowIST < startTime || nowIST > endTime) {
      return res.status(403).json({ message: "Exam not active getExamQuestions" });
    }

    // Safe JSON parser for selected_questions
    const parseSelectedQuestions = (value) => {
      try {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        let parsed = JSON.parse(value);
        if (typeof parsed === "string") parsed = JSON.parse(parsed);

        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        console.error("❌ selected_questions parse error:", err);
        return [];
      }
    };

    const questionIds = parseSelectedQuestions(exam.selected_questions);

    if (!questionIds.length) {
      return res.status(404).json({ message: "No questions found" });
    }

    const questions = await Question.findAll({
      where: { id: questionIds },
      include: [{ model: Option, attributes: ["id", "text"] }],
      order: sequelize.literal(`FIELD(questions.id, ${questionIds.join(",")})`),
    });

    return res.json({
      exam_id: exam.id,
      duration: exam.duration_minutes,
      question_ids: questionIds,
      questions,
    });
  } catch (err) {
    console.error("GET EXAM ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};


export const submitExam = async (req, res) => {
  try {
    const { subject, level } = req.params;
    const { answers = {}, question_ids = [] } = req.body;
    const user_id = req.user.id;

    // ✅ Fetch exam
    const exam = await Exam.findOne({
      where: { subject: subject.trim().toUpperCase(), level_number: Number(level), is_deleted: false },
    });
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    // ✅ Validate answers
    if (!answers || Object.keys(answers).length === 0) {
      return res.status(400).json({ message: "You must answer at least one question" });
    }

    // ✅ Fetch questions with options
    const questions = await Question.findAll({
      where: { id: question_ids },
      include: [{ model: Option, as: "options" }],
    });
    if (!questions.length) {
      return res.status(404).json({ message: "No questions found" });
    }

    // ✅ Dynamic scoring
    let score = 0;
    const totalMarks = exam.total_marks;
    const marksPerQuestion = totalMarks / questions.length;

    questions.forEach((q) => {
      const selected = answers[q.id];
      const correct = q.options.find((o) => o.is_correct);
      if (selected && correct && Number(selected) === Number(correct.id)) {
        score += marksPerQuestion;
      }
    });

    // Round score to 2 decimals and cap at totalMarks
    score = Math.min(Number(score.toFixed(2)), totalMarks);

    // ✅ Pass/fail calculation
    const studentPercentage = Number(((score / totalMarks) * 100).toFixed(2));
    const passingPercentage = Number(((exam.passing_marks / totalMarks) * 100).toFixed(2));
    const pass_status = studentPercentage >= passingPercentage ? "pass" : "fail";

    // ✅ Attempt number
    const pastAttempts = await Attempt.count({ where: { user_id, exam_id: exam.id } });
    const attempt_number = pastAttempts + 1;

    // ✅ Save attempt
    const attempt = await Attempt.create({
      user_id,
      exam_id: exam.id,
      attempt_number,
      started_at: new Date(),
      submitted_at: new Date(),
      status: "SUBMITTED",
      score,
      pass_status,
    });

    // ✅ Return response
    return res.json({
      attempt_id: attempt.id,
      score,
      totalMarks,
      studentPercentage,
      passingPercentage,
      pass_status,
      attempt_number,
      max_attempts: exam.max_attempts,
    });
  } catch (err) {
    console.error("SUBMIT ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
