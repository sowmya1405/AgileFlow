
const prisma = require("../config/prisma");

// CHECK PROJECT ACCESS THROUGH USER STORY
const checkStoryAccess = async (storyId, userId) => {
    return await prisma.userStory.findFirst({
        where: {
            id: storyId,
            project: {
                OR: [
                    { ownerId: userId },
                    {
                        members: {
                            some: { userId }
                        }
                    }
                ]
            }
        },
        include: {
            project: true
        }
    });
};


// CHECK WHETHER ASSIGNEE BELONGS TO PROJECT
const checkAssignee = async (assignedTo, projectId) => {
    if (!assignedTo) return true;

    const user = await prisma.user.findFirst({
        where: {
            id: assignedTo,
            OR: [
                { projects: { some: { id: projectId } } },
                {
                    projectMemberships: {
                        some: { projectId }
                    }
                }
            ]
        }
    });

    return Boolean(user);
};


// CREATE TASK
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            priority,
            assignedTo,
            dueDate
        } = req.body;

        const { storyId } = req.params;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const story = await checkStoryAccess(
            storyId,
            req.user.id
        );

        if (!story) {
            return res.status(404).json({
                message: "User story not found or access denied"
            });
        }

        if (assignedTo) {
            const validAssignee = await checkAssignee(
                assignedTo,
                story.projectId
            );

            if (!validAssignee) {
                return res.status(400).json({
                    message: "Assignee must belong to this project"
                });
            }
        }

        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                description,
                status: status || "TODO",
                priority: priority || "MEDIUM",
                storyId,
                assignedTo: assignedTo || null,
                dueDate: dueDate ? new Date(dueDate) : null
            },
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error("Create task error:", error);

        res.status(500).json({
            message: "Failed to create task"
        });
    }
};


// GET ALL TASKS
const getTasks = async (req, res) => {
    try {
        const { storyId } = req.params;

        const story = await checkStoryAccess(
            storyId,
            req.user.id
        );

        if (!story) {
            return res.status(404).json({
                message: "User story not found or access denied"
            });
        }

        const tasks = await prisma.task.findMany({
            where: { storyId },
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(tasks);

    } catch (error) {
        console.error("Get tasks error:", error);

        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
};


// GET TASK BY ID
const getTaskById = async (req, res) => {
    try {
        const { storyId, taskId } = req.params;

        const story = await checkStoryAccess(
            storyId,
            req.user.id
        );

        if (!story) {
            return res.status(404).json({
                message: "User story not found or access denied"
            });
        }

        const task = await prisma.task.findFirst({
            where: {
                id: taskId,
                storyId
            },
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        console.error("Get task error:", error);

        res.status(500).json({
            message: "Failed to fetch task"
        });
    }
};


// UPDATE TASK
const updateTask = async (req, res) => {
    try {
        const { storyId, taskId } = req.params;

        const {
            title,
            description,
            status,
            priority,
            assignedTo,
            dueDate
        } = req.body;

        const story = await checkStoryAccess(
            storyId,
            req.user.id
        );

        if (!story) {
            return res.status(404).json({
                message: "User story not found or access denied"
            });
        }

        const existingTask = await prisma.task.findFirst({
            where: {
                id: taskId,
                storyId
            }
        });

        if (!existingTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (title !== undefined && !title.trim()) {
            return res.status(400).json({
                message: "Task title cannot be empty"
            });
        }

        if (assignedTo) {
            const validAssignee = await checkAssignee(
                assignedTo,
                story.projectId
            );

            if (!validAssignee) {
                return res.status(400).json({
                    message: "Assignee must belong to this project"
                });
            }
        }

        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data: {
                ...(title !== undefined && {
                    title: title.trim()
                }),
                ...(description !== undefined && { description }),
                ...(status !== undefined && { status }),
                ...(priority !== undefined && { priority }),
                ...(assignedTo !== undefined && {
                    assignedTo: assignedTo || null
                }),
                ...(dueDate !== undefined && {
                    dueDate: dueDate ? new Date(dueDate) : null
                })
            },
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.json({
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        console.error("Update task error:", error);

        res.status(500).json({
            message: "Failed to update task"
        });
    }
};


// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const { storyId, taskId } = req.params;

        const story = await checkStoryAccess(
            storyId,
            req.user.id
        );

        if (!story) {
            return res.status(404).json({
                message: "User story not found or access denied"
            });
        }

        const existingTask = await prisma.task.findFirst({
            where: {
                id: taskId,
                storyId
            }
        });

        if (!existingTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        await prisma.task.delete({
            where: { id: taskId }
        });

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete task error:", error);

        res.status(500).json({
            message: "Failed to delete task"
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};