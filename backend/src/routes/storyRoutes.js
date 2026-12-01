const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createStory,
    getStories,
    getStoryById,
    updateStory,
    deleteStory
} = require("../controllers/storyController");

router.use(authMiddleware);

/**
 * @swagger
 * /api/stories/{projectId}:
 *   post:
 *     summary: Create a user story inside a project
 *     tags: [User Stories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Project ID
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
 *                 example: User Login Feature
 *               description:
 *                 type: string
 *                 example: Allow users to log in securely
 *               status:
 *                 type: string
 *                 example: TODO
 *               priority:
 *                 type: string
 *                 example: HIGH
 *     responses:
 *       201:
 *         description: User story created successfully
 *       400:
 *         description: Invalid story details
 *       401:
 *         description: Unauthorized
 */
router.post("/:projectId", createStory);

/**
 * @swagger
 * /api/stories/{projectId}:
 *   get:
 *     summary: Get all user stories in a project
 *     tags: [User Stories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Project ID
 *     responses:
 *       200:
 *         description: User stories retrieved successfully
 *       404:
 *         description: Project not found
 */
router.get("/:projectId", getStories);

/**
 * @swagger
 * /api/stories/{projectId}/{storyId}:
 *   get:
 *     summary: Get a specific user story
 *     tags: [User Stories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User story retrieved successfully
 *       404:
 *         description: User story not found
 */
router.get("/:projectId/:storyId", getStoryById);

/**
 * @swagger
 * /api/stories/{projectId}/{storyId}:
 *   put:
 *     summary: Update a user story
 *     tags: [User Stories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: storyId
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
 *                 example: Updated Login Feature
 *               description:
 *                 type: string
 *                 example: Updated story description
 *               status:
 *                 type: string
 *                 example: IN_PROGRESS
 *               priority:
 *                 type: string
 *                 example: HIGH
 *     responses:
 *       200:
 *         description: User story updated successfully
 *       404:
 *         description: User story not found
 */
router.put("/:projectId/:storyId", updateStory);

/**
 * @swagger
 * /api/stories/{projectId}/{storyId}:
 *   delete:
 *     summary: Delete a user story
 *     tags: [User Stories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User story deleted successfully
 *       404:
 *         description: User story not found
 */
router.delete("/:projectId/:storyId", deleteStory);

module.exports = router;