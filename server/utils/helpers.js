const Notification = require('../models/Notification');

/**
 * Create a notification for a user
 */
const createNotification = async ({ user, title, message, type = 'system', link = '' }) => {
  try {
    await Notification.create({ user, title, message, type, link });
  } catch (error) {
    console.error('Error creating notification:', error.message);
  }
};

/**
 * Calculate points for a report based on waste type
 */
const calculatePoints = (wasteType) => {
  const pointsMap = {
    recyclable: 15,
    donatable: 20,      // Extra points for reusable items
    'non-recyclable': 10,
  };
  return pointsMap[wasteType] || 10;
};

module.exports = { createNotification, calculatePoints };
