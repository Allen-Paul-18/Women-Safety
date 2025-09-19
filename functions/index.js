const {onValueCreated} = require("firebase-functions/v2/database");
const admin = require("firebase-admin");
const logger = require("firebase-functions/logger");

admin.initializeApp();

exports.sendSosNotification = onValueCreated(
    {
      ref: "/users/{userId}/alerts/{alertId}",
      instance: "women-safety-7d343-default-rtdb",
      region: "asia-southeast1",
    },
    async (event) => {
      const alertData = event.data.val();
      const userId = event.params.userId;

      logger.info(`🚨 New alert from user: ${userId}`, alertData);

      if (alertData.status !== "active") {
        logger.info("ℹ️ Alert is not active — skipping notification.");
        return null;
      }

      const message = {
        topic: "sos_alerts",
        notification: {
          title: "🚨 SOS Alert!",
          body: "Someone needs help! Tap to view their live location.",
        },
        data: {
          click_action: "FLUTTER_NOTIFICATION_CLICK",
          userId: userId,
          latitude: (alertData.lat || "").toString(),
          longitude: (alertData.long || "").toString(),
        },
      };

      try {
        const response = await admin.messaging().send(message);
        logger.info("✅ Notification sent successfully:", response);
      } catch (error) {
        logger.error("❌ Error sending notification:", error);
      }

      return null;
    },
);
