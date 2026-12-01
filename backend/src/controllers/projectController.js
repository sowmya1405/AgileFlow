const prisma = require("../config/prisma");

// CREATE PROJECT
const createProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        const project = await prisma.project.create({
            data: {
                name: name.trim(),
                description,
                ownerId: req.user.id,
                startDate: startDate ? new Date(startDate) : null,
                endDate: endDate ? new Date(endDate) : null
            }
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to create project"
        });
    }
};


// GET ALL PROJECTS (OWNED + SHARED)
const getProjects = async (req, res) => {
    try {
        const projects = await prisma.project.findMany({
            where: {
                OR: [
                    { ownerId: req.user.id },
                    {
                        members: {
                            some: {
                                userId: req.user.id
                            }
                        }
                    }
                ]
            },
            include: {
                userStories: {
                    include: {
                        tasks: true
                    }
                },
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(projects);

    } catch (error) {
        console.error("Get projects error:", error);
        res.status(500).json({
            message: "Failed to fetch projects"
        });
    }
};


// GET SINGLE PROJECT (OWNER OR MEMBER)
const getProjectById = async (req, res) => {
    try {
        const project = await prisma.project.findFirst({
            where: {
                id: req.params.id,
                OR: [
                    { ownerId: req.user.id },
                    {
                        members: {
                            some: {
                                userId: req.user.id
                            }
                        }
                    }
                ]
            },
            include: {
                userStories: {
                    include: {
                        tasks: true
                    }
                },
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        res.json(project);

    } catch (error) {
        console.error("Get project error:", error);
        res.status(500).json({
            message: "Failed to fetch project"
        });
    }
};


// UPDATE PROJECT (OWNER ONLY)
const updateProject = async (req, res) => {
    try {
        const {
            name,
            description,
            status,
            startDate,
            endDate
        } = req.body;

        const existingProject = await prisma.project.findFirst({
            where: {
                id: req.params.id,
                ownerId: req.user.id
            }
        });

        if (!existingProject) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                message: "Project name cannot be empty"
            });
        }

        const project = await prisma.project.update({
            where: {
                id: req.params.id
            },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(description !== undefined && { description }),
                ...(status !== undefined && { status }),
                ...(startDate !== undefined && {
                    startDate: startDate ? new Date(startDate) : null
                }),
                ...(endDate !== undefined && {
                    endDate: endDate ? new Date(endDate) : null
                })
            }
        });

        res.json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("Update project error:", error);
        res.status(500).json({
            message: "Failed to update project"
        });
    }
};


// DELETE PROJECT (OWNER ONLY)
const deleteProject = async (req, res) => {
    try {
        const existingProject = await prisma.project.findFirst({
            where: {
                id: req.params.id,
                ownerId: req.user.id
            }
        });

        if (!existingProject) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        await prisma.project.delete({
            where: {
                id: req.params.id
            }
        });

        res.json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        console.error("Delete project error:", error);
        res.status(500).json({
            message: "Failed to delete project"
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};