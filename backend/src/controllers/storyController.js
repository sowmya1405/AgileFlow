
const prisma = require("../config/prisma");

// CHECK PROJECT ACCESS
const checkProjectAccess = async (projectId, userId) => {
    return await prisma.project.findFirst({
        where: {
            id: projectId,
            OR: [
                { ownerId: userId },
                {
                    members: {
                        some: {
                            userId: userId
                        }
                    }
                }
            ]
        }
    });
};


// CREATE USER STORY
const createStory = async (req, res) => {
    try {
        const { title, description, status, priority } = req.body;
        const { projectId } = req.params;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Story title is required"
            });
        }

        const project = await checkProjectAccess(
            projectId,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const story = await prisma.userStory.create({
            data: {
                title: title.trim(),
                description,
                status: status || "TODO",
                priority: priority || "MEDIUM",
                projectId
            }
        });

        res.status(201).json({
            message: "User story created successfully",
            story
        });

    } catch (error) {
        console.error("Create story error:", error);
        res.status(500).json({
            message: "Failed to create user story"
        });
    }
};


// GET ALL USER STORIES
const getStories = async (req, res) => {
    try {
        const { projectId } = req.params;

        const project = await checkProjectAccess(
            projectId,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const stories = await prisma.userStory.findMany({
            where: {
                projectId
            },
            include: {
                tasks: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(stories);

    } catch (error) {
        console.error("Get stories error:", error);
        res.status(500).json({
            message: "Failed to fetch user stories"
        });
    }
};


// GET USER STORY BY ID
const getStoryById = async (req, res) => {
    try {
        const { projectId, storyId } = req.params;

        const project = await checkProjectAccess(
            projectId,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const story = await prisma.userStory.findFirst({
            where: {
                id: storyId,
                projectId
            },
            include: {
                tasks: true
            }
        });

        if (!story) {
            return res.status(404).json({
                message: "User story not found"
            });
        }

        res.json(story);

    } catch (error) {
        console.error("Get story error:", error);
        res.status(500).json({
            message: "Failed to fetch user story"
        });
    }
};


// UPDATE USER STORY
const updateStory = async (req, res) => {
    try {
        const { projectId, storyId } = req.params;
        const { title, description, status, priority } = req.body;

        const project = await checkProjectAccess(
            projectId,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const existingStory = await prisma.userStory.findFirst({
            where: {
                id: storyId,
                projectId
            }
        });

        if (!existingStory) {
            return res.status(404).json({
                message: "User story not found"
            });
        }

        if (title !== undefined && !title.trim()) {
            return res.status(400).json({
                message: "Story title cannot be empty"
            });
        }

        const updatedStory = await prisma.userStory.update({
            where: {
                id: storyId
            },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(description !== undefined && { description }),
                ...(status !== undefined && { status }),
                ...(priority !== undefined && { priority })
            }
        });

        res.json({
            message: "User story updated successfully",
            story: updatedStory
        });

    } catch (error) {
        console.error("Update story error:", error);
        res.status(500).json({
            message: "Failed to update user story"
        });
    }
};


// DELETE USER STORY
const deleteStory = async (req, res) => {
    try {
        const { projectId, storyId } = req.params;

        const project = await checkProjectAccess(
            projectId,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const existingStory = await prisma.userStory.findFirst({
            where: {
                id: storyId,
                projectId
            }
        });

        if (!existingStory) {
            return res.status(404).json({
                message: "User story not found"
            });
        }

        await prisma.userStory.delete({
            where: {
                id: storyId
            }
        });

        res.json({
            message: "User story deleted successfully"
        });

    } catch (error) {
        console.error("Delete story error:", error);
        res.status(500).json({
            message: "Failed to delete user story"
        });
    }
};


module.exports = {
    createStory,
    getStories,
    getStoryById,
    updateStory,
    deleteStory
};