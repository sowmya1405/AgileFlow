const cron = require("node-cron");
const prisma = require("../config/prisma");

const checkTaskDeadlines = async () => {
    try {
        console.log("Checking task deadlines...");

        const now = new Date();

        const tomorrow = new Date(now);
        tomorrow.setHours(tomorrow.getHours() + 24);

        // Find tasks due within the next 24 hours
        const upcomingTasks = await prisma.task.findMany({
            where: {
                dueDate: {
                    gte: now,
                    lte: tomorrow
                },
                status: {
                    not: "DONE"
                }
            },
            include: {
                story: {
                    include: {
                        project: {
                            select: {
                                ownerId: true
                            }
                        }
                    }
                }
            }
        });

        for (const task of upcomingTasks) {
            const userId =
                task.assignedTo || task.story.project.ownerId;

            if (!userId) continue;

            const message =
                `Reminder: Your task "${task.title}" is due within 24 hours.`;

            const existing = await prisma.notification.findFirst({
                where: {
                    userId,
                    message
                }
            });

            if (!existing) {
                await prisma.notification.create({
                    data: {
                        userId,
                        message
                    }
                });

                console.log(`Reminder created for: ${task.title}`);
            }
        }

        // Find overdue tasks
        const overdueTasks = await prisma.task.findMany({
            where: {
                dueDate: {
                    lt: now
                },
                status: {
                    not: "DONE"
                }
            },
            include: {
                story: {
                    include: {
                        project: {
                            select: {
                                ownerId: true
                            }
                        }
                    }
                }
            }
        });

        for (const task of overdueTasks) {
            const userId =
                task.assignedTo || task.story.project.ownerId;

            if (!userId) continue;

            const message =
                `Overdue Alert: Your task "${task.title}" is overdue.`;

            const existing = await prisma.notification.findFirst({
                where: {
                    userId,
                    message
                }
            });

            if (!existing) {
                await prisma.notification.create({
                    data: {
                        userId,
                        message
                    }
                });

                console.log(`Overdue alert created for: ${task.title}`);
            }
        }

        console.log("Task deadline check completed.");

    } catch (error) {
        console.error("Background worker error:", error);
    }
};

// Run every minute
cron.schedule("* * * * *", checkTaskDeadlines);

module.exports = checkTaskDeadlines;