




import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// ROUTES
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import studentDashboardRoutes from "./routes/studentDashboard.routes.js";
import subjectRoutes from "./routes/subject.routes.js";
import examRoutes from "./routes/startExam.routes.js";

// ADMIN ROUTES
import adminAuthRoutes from "./routes/admin/adminAuth.routes.js";
import adminExamRoutes from "./routes/admin/adminExam.routes.js";
import adminQuestionRoutes from "./routes/admin/adminQuestion.routes.js";
import adminOptionRoutes from "./routes/admin/adminOption.routes.js";
import adminAssignRoutes from "./routes/admin/adminAssign.routes.js";
import adminResultsRoutes from "./routes/admin/adminResults.routes.js";
import adminStudentRoutes from "./routes/admin/adminStudent.routes.js";
import adminFacultyRoutes from "./routes/admin/adminFaculty.routes.js";

// DB
import { connectDB, sequelize } from "./config/db.js";

// LOAD MODELS
import "./models/index.js";

dotenv.config();

const app = express();

/* 
   MIDDLEWARES
 */
app.use(express.json());

app.use(
  cors({
    origin: true, 
    credentials: true,
  })
);

/* 
   TEST ROUTE
 */
app.get("/", (req, res) => {
  res.send("🚀 Backend is running on LAN");
});

/* 
   ROUTES
 */

// STUDENT / USER
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/student", studentDashboardRoutes);
app.use("/api/student/subject", subjectRoutes);
app.use("/api/start-exam", examRoutes);


// ADMIN
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/exams", adminExamRoutes);
app.use("/api/admin/questions", adminQuestionRoutes);
app.use("/api/admin/options", adminOptionRoutes);
app.use("/api/admin/assign", adminAssignRoutes);
app.use("/api/admin/results", adminResultsRoutes);
app.use("/api/admin/students", adminStudentRoutes);
app.use("/api/admin/faculty", adminFacultyRoutes);

/* 
   SERVER START
 */
const startServer = async () => {
  try {
    await connectDB();
    await sequelize.sync();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on LAN at port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server startup error:", error);
  }
};

startServer();
