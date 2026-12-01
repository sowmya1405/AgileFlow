const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addProjectMember,
    getProjectMembers,
    removeProjectMember,
    updateMemberRole
} = require("../controllers/projectMemberController");

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Project Members
 *   description: Manage project team members and their roles
 */

/**
 * @swagger
 * /api/projects/{projectId}/members:
 *   get:
 *     summary: Get all members of a project
 *     tags: [Project Members]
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
 *         description: Project members retrieved successfully
 *       404:
 *         description: Project not found or access denied
 */
router.get("/:projectId/members", getProjectMembers);

/**
 * @swagger
 * /api/projects/{projectId}/members:
 *   post:
 *     summary: Add a member to a project
 *     tags: [Project Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: member@example.com
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MEMBER]
 *                 example: MEMBER
 *     responses:
 *       201:
 *         description: Project member added successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: User or project not found
 *       409:
 *         description: User is already a project member
 */
router.post("/:projectId/members", addProjectMember);

/**
 * @swagger
 * /api/projects/{projectId}/members/{userId}:
 *   put:
 *     summary: Update a project member's role
 *     tags: [Project Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MEMBER]
 *                 example: ADMIN
 *     responses:
 *       200:
 *         description: Member role updated successfully
 *       400:
 *         description: Invalid role
 *       404:
 *         description: Project or member not found
 */
router.put("/:projectId/members/:userId", updateMemberRole);

/**
 * @swagger
 * /api/projects/{projectId}/members/{userId}:
 *   delete:
 *     summary: Remove a member from a project
 *     tags: [Project Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project member removed successfully
 *       404:
 *         description: Project or member not found
 */
router.delete("/:projectId/members/:userId", removeProjectMember);

module.exports = router;