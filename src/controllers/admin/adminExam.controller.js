
// GET ALL EXAMS
export const getAllExams = async (req, res) => {
  try {
    const exams = await Exam.findAll({
      order: [["id", "DESC"]],
    });

    // Convert all times to IST before sending
    const formattedExams = exams.map((exam) => ({
      ...exam.toJSON(),
      start_time: toIST(exam.start_time),
      end_time: toIST(exam.end_time),
      created_at: toIST(exam.created_at),
    }));

    return res.status(200).json({
      success: true,
      exams: formattedExams,
    });
  } catch (error) {
    console.error("Get All Exams Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load exams",
    });
  }
};
