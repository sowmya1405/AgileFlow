const express = require("express");
const cors = require("cors");
const storyRoutes = require("./routes/storyRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
require("dotenv").config();
const projectMemberRoutes = require("./routes/projectMemberRoutes");
const prisma = require("./config/prisma");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const checkTaskDeadlines = require("./workers/taskReminderWorker");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Project routes
app.use("/api/projects", projectRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/projects", projectMemberRoutes);
// Home API
app.get("/", (req, res) => {
    res.json({
        message: "AgileFlow API is running successfully!"
    });
});

// Database health check
app.get("/api/health", async (req, res) => {
    try {
        await prisma.$connect();

        res.json({
            status: "success",
            message: "Database connected successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`AgileFlow server running on port ${PORT}`);
});