const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

router.use(authMiddleware);

/**
 * @swagger
 * /api/tasks/{storyId}:
 *   post:
 *     summary: Create a task inside a user story
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *         description: User Story ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Design Login Page
 *               description:
 *                 type: string
 *                 example: Create a responsive login page
 *               status:
 *                 type: string
 *                 example: TODO
 *               priority:
 *                 type: string
 *                 example: HIGH
 *               assignedTo:
 *                 type: string
 *                 example: cmx4qduos0000vi3kvwv8u0b2
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-05T10:00:00.000Z"
 *     responses:
 *       201:
 *         description: Task created successfully
 *       400:
 *         description: Invalid task details
 *       401:
 *         description: Unauthorized
 */
router.post("/:storyId", createTask);

/**
 * @swagger
 * /api/tasks/{storyId}:
 *   get:
 *     summary: Get all tasks in a user story
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *         description: User Story ID
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *       404:
 *         description: User story not found
 */
router.get("/:storyId", getTasks);

/**
 * @swagger
 * /api/tasks/{storyId}/{taskId}:
 *   get:
 *     summary: Get a specific task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *       404:
 *         description: Task not found
 */
router.get("/:storyId/:taskId", getTaskById);

/**
 * @swagger
 * /api/tasks/{storyId}/{taskId}:
 *   put:
 *     summary: Update an existing task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated Login Page
 *               description:
 *                 type: string
 *                 example: Updated task description
 *               status:
 *                 type: string
 *                 example: IN_PROGRESS
 *               priority:
 *                 type: string
 *                 example: HIGH
 *               assignedTo:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       404:
 *         description: Task not found
 */
router.put("/:storyId/:taskId", updateTask);

/**
 * @swagger
 * /api/tasks/{storyId}/{taskId}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       404:
 *         description: Task not found
 */
router.delete("/:storyId/:taskId", deleteTask);

module.exports = router;