




import { Question } from "../../models/question.model.js";
import { Option } from "../../models/option.model.js";

/* =====================================================
   ADD QUESTION
===================================================== */
export const addQuestion = async (req, res) => {
  try {
    const {
      subject,
      level_number,
      question,
      optionA,
      optionB,
      optionC,
      optionD,
      correctAnswer,
      explanation
    } = req.body;

    // Validation
    if (
      !subject ||
      !level_number ||
      !question ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctAnswer
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Create Question
    const newQuestion = await Question.create({
      exam_id: null,
      subject,
      level_number,
      text: question,
        explanation: explanation || null,
      type: "MCQ",
      marks: 1
    });

    // Options
    const options = [
      { text: optionA, is_correct: correctAnswer === "A" ? 1 : 0 },
      { text: optionB, is_correct: correctAnswer === "B" ? 1 : 0 },
      { text: optionC, is_correct: correctAnswer === "C" ? 1 : 0 },
      { text: optionD, is_correct: correctAnswer === "D" ? 1 : 0 }
    ];

    for (const opt of options) {
      await Option.create({
        question_id: newQuestion.id,
        text: opt.text,
        is_correct: opt.is_correct
      });
    }

    return res.json({
      success: true,
      message: "Question added successfully!",
      question_id: newQuestion.id
    });

  } catch (error) {
    console.error("Add Question Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

/* =====================================================
   UPDATE QUESTION
===================================================== */
export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      subject,
      level_number,
      question,
      optionA,
      optionB,
      optionC,
      optionD,
      correctAnswer,
      explanation
    } = req.body;

    // Update Question
 await Question.update(
  {
    subject,
    level_number,
    text: question,
    explanation: explanation || null
  },
  { where: { id } }
);


    // Fetch options
    const options = await Option.findAll({ where: { question_id: id } });

    const letters = ["A", "B", "C", "D"];
    const values = [optionA, optionB, optionC, optionD];

    for (let i = 0; i < options.length; i++) {
      await options[i].update({
        text: values[i],
        is_correct: correctAnswer === letters[i] ? 1 : 0
      });
    }

    return res.json({
      success: true,
      message: "Question updated successfully"
    });

  } catch (error) {
    console.error("Update Question Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   DELETE QUESTION
===================================================== */
export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    await Option.destroy({ where: { question_id: id } });
    await Question.destroy({ where: { id } });

    return res.json({
      success: true,
      message: "Question deleted successfully"
    });

  } catch (error) {
    console.error("Delete Question Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   GET ALL QUESTIONS
===================================================== */
export const getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.findAll({
      include: [{ model: Option }]
    });

    return res.json({ questions });

  } catch (error) {
    console.error("Get Questions Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   GET QUESTION BY ID
===================================================== */
export const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findByPk(id, {
      include: [{ model: Option }]
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    return res.json({ question });

  } catch (error) {
    console.error("Get Question By ID Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
