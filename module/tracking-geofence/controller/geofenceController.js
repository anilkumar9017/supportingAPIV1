const geofenceService = require('../services/geofenceService');

async function receiveEvent(req, res) {
  const event = req.body;

  if (
    !event ||
    typeof event !== 'object' ||
    Array.isArray(event) ||
    (event.id !== undefined &&
      event.id !== null &&
      (typeof event.id !== 'string' || event.id.length > 100)) ||
    (event.topic !== undefined &&
      event.topic !== null &&
      (typeof event.topic !== 'string' || event.topic.length > 100))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event payload'
    });
  }

  if (!req.databaseName) {
    return res.status(400).json({
      success: false,
      message: 'Database name not resolved'
    });
  }

  try {
    const logId = await geofenceService.storeEvent(req.databaseName, {
      eventId: event.id ?? null,
      topic: event.topic ?? null,
      payload: JSON.stringify(event)
    });

    return res.json({
      success: true,
      message: 'Geofence event received',
      id: logId
    });
  } catch (error) {
    console.error('Error storing geofence event:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to store geofence event'
    });
  }
}

module.exports = {
  receiveEvent
};