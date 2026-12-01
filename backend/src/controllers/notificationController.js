const prisma = require("../config/prisma");

// Get User Notifications
const getNotifications = async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: {
                userId: req.user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(notifications);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch notifications"
        });
    }
};

// Mark Notification as Read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        const notification = await prisma.notification.findFirst({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        const updatedNotification = await prisma.notification.update({
            where: { id },
            data: {
                isRead: true
            }
        });

        res.json({
            message: "Notification marked as read",
            notification: updatedNotification
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update notification"
        });
    }
};

module.exports = {
    getNotifications,
    markAsRead
};