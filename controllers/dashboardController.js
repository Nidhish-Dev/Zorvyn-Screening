const { getDashboardSummary } = require('../services/dashboardService');

const getSummary = async (req, res, next) => {
  const summary = await getDashboardSummary(req.user.id);
  res.json({ success: true, summary });
};

module.exports = { getSummary };