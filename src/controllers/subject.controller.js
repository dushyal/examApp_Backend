




// import { Exam, Attempt } from "../models/index.js";

// export const getSubjectDetails = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const subject = req.params.subjectName;
//     const now = new Date();

//     const levels = [1, 2, 3, 4, 5];

//     const exams = await Exam.findAll({
//       where: { subject, is_deleted: 0 },
//       order: [["level_number", "ASC"]],
//     });

//     const attempts = await Attempt.findAll({
//       where: { user_id: userId, status: "SUBMITTED" },
//       order: [["submitted_at", "DESC"]],
//     });

//     let previousLevelPassed = true; // Level 1 can start

//     const levelData = levels.map((lvl) => {
//       const levelExams = exams.filter((e) => e.level_number === lvl);

//       if (!levelExams.length) {
//         return {
//           level: lvl,
//           status: "NOT_AVAILABLE",
//           isUnlocked: false,
//         };
//       }

//       const exam =
//         levelExams.find((e) => {
//           const start = e.start_time ? new Date(e.start_time) : null;
//           const end = e.end_time ? new Date(e.end_time) : null;
//           return (!start || now >= start) && (!end || now <= end);
//         }) || levelExams[levelExams.length - 1];

//       const examAttempts = attempts.filter((a) => a.exam_id === exam.id);
//       const latestAttempt = examAttempts[0] || null;

//       const attempted = !!latestAttempt;
//       const retryCount = examAttempts.length;

//       const startTime = exam.start_time ? new Date(exam.start_time) : null;
//       const endTime = exam.end_time ? new Date(exam.end_time) : null;

//       const isWithinTime =
//         (!startTime || now >= startTime) &&
//         (!endTime || now <= endTime);

//       // ✅ PASS / FAIL
//       let passed = false;
//       if (
//         attempted &&
//         latestAttempt.score !== null &&
//         exam.passing_marks !== null
//       ) {
//         passed = latestAttempt.score >= exam.passing_marks;
//       }

//       const scorePercent =
//         attempted && latestAttempt.score !== null
//           ? Math.min(
//               ((latestAttempt.score / exam.total_marks) * 100).toFixed(2),
//               100
//             )
//           : null;

//       // 🔐 FINAL STRICT STATUS LOGIC
//       let status = "LOCKED";
//       let isUnlocked = false;

//       if (!previousLevelPassed) {
//         status = "LOCKED";
//       } else if (passed) {
//         status = "PASSED";
//         isUnlocked = true;
//       } else if (!isWithinTime) {
//         status = "EXAM_ENDED";
//       } else if (retryCount >= exam.max_attempts) {
//         status = "MAX_RETRY_REACHED";
//       } else {
//         status = "AVAILABLE";
//         isUnlocked = true;
//       }

//       previousLevelPassed = passed;

//       return {
//         level: lvl,
//         examId: exam.id,
//         title: exam.title,
//         attempted,
//         passed,
//         status,
//         isUnlocked,
//         retryCount,
//         maxRetry: exam.max_attempts,
//         scorePercent,
//         start_time: startTime,
//         end_time: endTime,
//         passingMarks: exam.passing_marks,
//       };
//     });

//     res.json({ subject, levels: levelData });
//   } catch (err) {
//     console.error("Subject Page Error:", err);
//     res.status(500).json({ message: "Subject data fetch failed" });
//   }
// };



import { Exam, Attempt } from "../models/index.js";

export const getSubjectDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const subject = req.params.subjectName;
    const now = new Date();

    const levels = [1, 2, 3, 4, 5];

    const exams = await Exam.findAll({
      where: { subject, is_deleted: 0 },
      order: [["level_number", "ASC"]],
    });

    const attempts = await Attempt.findAll({
      where: { user_id: userId, status: "SUBMITTED" },
      order: [["submitted_at", "DESC"]],
    });

    let previousLevelPassed = true; // Level 1 can start

    const levelData = levels.map((lvl) => {
      const levelExams = exams.filter((e) => e.level_number === lvl);

      if (!levelExams.length) {
        return {
          level: lvl,
          status: "NOT_AVAILABLE",
          isUnlocked: false,
        };
      }

      const exam =
        levelExams.find((e) => {
          const start = e.start_time ? new Date(e.start_time) : null;
          const end = e.end_time ? new Date(e.end_time) : null;
          return (!start || now >= start) && (!end || now <= end);
        }) || levelExams[levelExams.length - 1];

      const examAttempts = attempts.filter((a) => a.exam_id === exam.id);
      const latestAttempt = examAttempts[0] || null;

      const attempted = !!latestAttempt;
      const retryCount = examAttempts.length;

      const startTime = exam.start_time ? new Date(exam.start_time) : null;
      const endTime = exam.end_time ? new Date(exam.end_time) : null;
      const submittedAt = latestAttempt?.submitted_at
        ? new Date(latestAttempt.submitted_at)
        : null;

      const isWithinTime =
        (!startTime || now >= startTime) &&
        (!endTime || now <= endTime);

      let passed = false;
      if (
        attempted &&
        latestAttempt.score !== null &&
        exam.passing_marks !== null
      ) {
        passed = latestAttempt.score >= exam.passing_marks;
      }

      const scorePercent =
        attempted && latestAttempt.score !== null
          ? Math.min(
              ((latestAttempt.score / exam.total_marks) * 100).toFixed(2),
              100
            )
          : null;

      let status = "LOCKED";
      let isUnlocked = false;

      if (!previousLevelPassed) {
        status = "LOCKED";
      } else if (passed) {
        status = "PASSED";
        isUnlocked = true;
      } else if (!isWithinTime) {
        status = "EXAM_ENDED";
      } else if (retryCount >= exam.max_attempts) {
        status = "MAX_RETRY_REACHED";
      } else {
        status = "AVAILABLE";
        isUnlocked = true;
      }

      previousLevelPassed = passed;

      return {
        level: lvl,
        examId: exam.id,
        title: exam.title,
        attempted,
        passed,
        status,
        isUnlocked,
        retryCount,
        maxRetry: exam.max_attempts,
        scorePercent,
        start_time: startTime,
        end_time: endTime,
        submitted_at: submittedAt,
        passingMarks: exam.passing_marks,
      };
    });

    res.json({ subject, levels: levelData });
  } catch (err) {
    console.error("Subject Page Error:", err);
    res.status(500).json({ message: "Subject data fetch failed" });
  }
};