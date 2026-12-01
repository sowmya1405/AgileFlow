
const prisma = require("../config/prisma");

// GET USER ROLE IN PROJECT
const getProjectRole = async (projectId, userId) => {
    const project = await prisma.project.findUnique({
        where: { id: projectId }
    });

    if (!project) return null;

    if (project.ownerId === userId) {
        return "OWNER";
    }

    const membership = await prisma.projectMember.findUnique({
        where: {
            projectId_userId: {
                projectId,
                userId
            }
        }
    });

    return membership?.role || null;
};


// ADD PROJECT MEMBER
const addProjectMember = async (req, res) => {
    try {
        const { email, role = "MEMBER" } = req.body;
        const { projectId } = req.params;

        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "Member email is required"
            });
        }

        if (!["ADMIN", "MEMBER"].includes(role)) {
            return res.status(400).json({
                message: "Invalid member role"
            });
        }

        const currentRole = await getProjectRole(
            projectId,
            req.user.id
        );

        if (!currentRole) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        if (currentRole === "MEMBER") {
            return res.status(403).json({
                message: "You do not have permission to add members"
            });
        }

        if (currentRole === "ADMIN" && role !== "MEMBER") {
            return res.status(403).json({
                message: "Admins can only add members with MEMBER role"
            });
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId }
        });

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found. Ask them to register first."
            });
        }

        if (user.id === project.ownerId) {
            return res.status(400).json({
                message: "Project owner is already the owner"
            });
        }

        const existingMember = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId: user.id
                }
            }
        });

        if (existingMember) {
            return res.status(409).json({
                message: "User is already a project member"
            });
        }

        const member = await prisma.projectMember.create({
            data: {
                projectId,
                userId: user.id,
                role
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.status(201).json({
            message: "Project member added successfully",
            member
        });

    } catch (error) {
        console.error("Add member error:", error);

        res.status(500).json({
            message: "Failed to add project member"
        });
    }
};


// GET PROJECT MEMBERS
const getProjectMembers = async (req, res) => {
    try {
        const { projectId } = req.params;

        const currentRole = await getProjectRole(
            projectId,
            req.user.id
        );

        if (!currentRole) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        const members = await prisma.projectMember.findMany({
            where: { projectId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                joinedAt: "asc"
            }
        });

        res.json({
            owner: project.owner,
            members
        });

    } catch (error) {
        console.error("Get members error:", error);

        res.status(500).json({
            message: "Failed to fetch project members"
        });
    }
};


// REMOVE PROJECT MEMBER
const removeProjectMember = async (req, res) => {
    try {
        const { projectId, userId } = req.params;

        const currentRole = await getProjectRole(
            projectId,
            req.user.id
        );

        if (!currentRole) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        if (currentRole === "MEMBER") {
            return res.status(403).json({
                message: "You do not have permission to remove members"
            });
        }

        const member = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId
                }
            }
        });

        if (!member) {
            return res.status(404).json({
                message: "Project member not found"
            });
        }

        if (currentRole === "ADMIN" && member.role !== "MEMBER") {
            return res.status(403).json({
                message: "Admins can only remove regular members"
            });
        }

        await prisma.projectMember.delete({
            where: {
                projectId_userId: {
                    projectId,
                    userId
                }
            }
        });

        res.json({
            message: "Project member removed successfully"
        });

    } catch (error) {
        console.error("Remove member error:", error);

        res.status(500).json({
            message: "Failed to remove project member"
        });
    }
};


// UPDATE MEMBER ROLE (OWNER ONLY)
const updateMemberRole = async (req, res) => {
    try {
        const { projectId, userId } = req.params;
        const { role } = req.body;

        if (!["ADMIN", "MEMBER"].includes(role)) {
            return res.status(400).json({
                message: "Role must be ADMIN or MEMBER"
            });
        }

        const currentRole = await getProjectRole(
            projectId,
            req.user.id
        );

        if (!currentRole) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        if (currentRole !== "OWNER") {
            return res.status(403).json({
                message: "Only the project owner can change member roles"
            });
        }

        const member = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId
                }
            }
        });

        if (!member) {
            return res.status(404).json({
                message: "Project member not found"
            });
        }

        const updatedMember = await prisma.projectMember.update({
            where: {
                projectId_userId: {
                    projectId,
                    userId
                }
            },
            data: { role },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        res.json({
            message: "Member role updated successfully",
            member: updatedMember
        });

    } catch (error) {
        console.error("Update member role error:", error);

        res.status(500).json({
            message: "Failed to update member role"
        });
    }
};


module.exports = {
    addProjectMember,
    getProjectMembers,
    removeProjectMember,
    updateMemberRole
};