const db = require('../../../config/database');

async function storeEvent(databaseName, event) {
  const query = `
    INSERT INTO dbo.third_party_geofence_tracking_logs
      (source, event_id, topic, payload)
    OUTPUT INSERTED.id AS id
    VALUES
      ('NAVIREC', @eventId, @topic, @payload)
  `;

  const result = await db.executeQuery(databaseName, query, event, true);
  if (!Array.isArray(result) || result.length === 0) {
    throw new Error('Geofence event insert did not return a log id');
  }

  return result[0].id;
}

module.exports = {
  storeEvent
};
