


import { User, Exam, Attempt } from "../models/index.js";

export const getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // ========== USER ==========
    const user = await User.findByPk(userId, {
      attributes: ["name", "email"],
    });

    // ========== SUBJECTS ==========
    const subjectsRaw = await Exam.findAll({
      where: { is_deleted: false },
      attributes: ["subject"],
      group: ["subject"],
    });
    const subjects = subjectsRaw.map(s => s.subject);

    // ========== ATTEMPTS (LATEST FIRST) ==========
    const attempts = await Attempt.findAll({
      where: { user_id: userId, status: "SUBMITTED" },
      include: [
        {
          model: Exam,
          as: "Exam",
          attributes: ["subject", "level_number", "total_marks"],
          required: true,
        },
      ],
      order: [["submitted_at", "DESC"]],
    });

    // ========== BUILD SUBJECT MAP ==========
    const subjectMap = {};

    attempts.forEach(a => {
      const exam = a.Exam;
      if (!exam) return;

      const subject = exam.subject;
      const level = exam.level_number;
      const totalMarks = exam.total_marks || 0;
      const score = Number(a.score) || 0;

      if (!subjectMap[subject]) subjectMap[subject] = { levels: {} };

      const percent = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

      // ✅ Keep only the latest submission per level (attempts are DESC)
      if (subjectMap[subject].levels[level] === undefined) {
        subjectMap[subject].levels[level] = percent;
      }
    });

    // ========== DASHBOARD KEYS ==========
    const subjectScores = {}; // latest score per subject
    const levelScores = {};   // all level scores
    const pendingLevels = {};
    let totalLevelsPassed = 0;
    let latestScoreSum = 0;
    let latestScoreCount = 0;

    subjects.forEach(sub => {
      const levels = subjectMap[sub]?.levels || {};
      const levelNumbers = Object.keys(levels).map(Number);

      const latestLevel = levelNumbers.length > 0 ? Math.max(...levelNumbers) : 0;
      const latestScore = latestLevel > 0 ? levels[latestLevel] : 0;

      subjectScores[sub] = latestScore;
      levelScores[sub] = { ...levels };
      pendingLevels[sub] = latestLevel >= 5 ? "COMPLETED" : latestLevel + 1;

      if (latestScore > 0) {
        latestScoreSum += latestScore;
        latestScoreCount++;
      }

      if (latestScore >= 40) totalLevelsPassed++;
    });

    // ========== CERTIFICATES ==========
    
    const certificates = subjects.filter(sub => {
      const attemptedLevels = Object.keys(subjectMap[sub]?.levels || {}).length;
      return attemptedLevels === 5;
    }).length;

    // ========== RESPONSE ==========
    res.json({
      user,
      subjects,
      subjectScores,    
      levelScores,      
      pendingLevels,
      totalSubjects: subjects.length,
      levelsPassed: totalLevelsPassed,
      avgScore: latestScoreCount > 0 ? Math.round(latestScoreSum / latestScoreCount) : 0,
      certificates,
    });

  } catch (err) {
    console.error("Dashboard load error:", err);
    res.status(500).json({ message: "Dashboard load error" });
  }
};
