// import { Question } from "../models/question.model.js";
// import { sequelize } from "../config/db.js";

// // GET exam questions (random 10)
// export const getExamQuestions = async (req, res) => {
//   const { subject, level } = req.params;

//   try {
//     const questions = await Question.findAll({
//       where: {
//         subject: subject,
//         level_number: Number(level),
//       },
//       order: sequelize.random(),
//       limit: 10,
//     });

//     if (questions.length === 0) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     res.json({
//       questions,
//       duration: 10,
//     });

//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };



// // SUBMIT exam
// export const submitExam = async (req, res) => {
//   const { answers } = req.body;

//   try {
//     let score = 0;

//     for (const qid in answers) {
//       const ans = answers[qid];

//       const question = await Question.findByPk(qid);

//       if (question && question.correct === ans) {
//         score += question.marks;
//       }
//     }

//     res.json({ score });

//   } catch (err) {
//     console.error("Submit Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };







// import { Question } from "../models/question.model.js";
// import { Option } from "../models/option.model.js";
// import { sequelize } from "../config/db.js";

// // GET exam questions (random 10)
// export const getExamQuestions = async (req, res) => {
//   const { subject, level } = req.params;

//   try {
//     const questions = await Question.findAll({
//       where: {
//         subject,
//         level_number: Number(level),
//       },
//       include: [
//         {
//           model: Option,
//           attributes: ["id", "text"], // send options without correct answer
//         },
//       ],
//       order: sequelize.random(),
//       limit: 10,
//     });

//     if (!questions.length) {
//       return res.status(404).json({ message: "No questions found" });
//     }

//     res.json({
//       questions,
//       duration_minutes: 10, // or fetch real exam duration
//     });

//   } catch (err) {
//     console.error("Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // SUBMIT exam
// export const submitExam = async (req, res) => {
//   const { answers } = req.body;

//   try {
//     let score = 0;

//     for (const qid in answers) {
//       const ans = answers[qid];

//       const question = await Question.findByPk(qid, {
//         include: [{ model: Option }],
//       });

//       if (question) {
//         const correctOption = question.Options.find((opt) => opt.is_correct);
//         if (correctOption && correctOption.id == ans) {
//           score += question.marks;
//         }
//       }
//     }

//     res.json({ score });

//   } catch (err) {
//     console.error("Submit Error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };




import { Question } from "../models/question.model.js";
import { Option } from "../models/option.model.js";

// GET exam questions
export const getExamQuestions = async (req, res) => {
  try {
    const user_id = req.user.id;
    const subject = req.params.subject.trim().toUpperCase();
    const level = Number(req.params.level);

    const exam = await Exam.findOne({
      where: { subject, level_number: level, is_deleted: 0 },
    });

    if (!exam) return res.status(404).json({ message: "Exam not found" });

    // Parse selected_questions
    let questionIds = [];
    if (exam.selected_questions) {
      try {
        questionIds = JSON.parse(exam.selected_questions); // ["416"] → [416]
      } catch {
        questionIds = [];
      }
    }

    if (!questionIds.length) {
      return res.status(404).json({ message: "No questions found for this exam" });
    }

    // Fetch questions from DB
    const questions = await Question.findAll({
      where: { id: questionIds },
      include: [{ model: Option, attributes: ["id", "text"] }],
    });

    res.json({
      exam_id: exam.id,
      duration: exam.duration_minutes,
      question_ids: questionIds,
      questions,
    });
  } catch (err) {
    console.error("GET EXAM ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
