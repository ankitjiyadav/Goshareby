// middleware/logActivity.js
const {ActivityLog} = require('../models/User');

async function logActivity(req, user_id, action, details = '', parent_user_id, parent_user_type, requested_by) {
  const ip_address = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  const log = new ActivityLog({
    user_id,
    action,
    ip_address,
    details,
    parent_user_id,
    parent_user_type,
    requested_by
  });

  await log.save();
}

module.exports = logActivity;
