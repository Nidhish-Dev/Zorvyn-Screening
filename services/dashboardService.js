const mongoose = require('mongoose');
const FinancialRecord = require('../models/FinancialRecord');

const getDashboardSummary = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error('Invalid user ID');
  }

  const match = { userId: new mongoose.Types.ObjectId(userId) };


  const totals = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;

  totals.forEach(t => {
    if (t._id === 'income') totalIncome = t.total || 0;
    if (t._id === 'expense') totalExpenses = t.total || 0;
  });


  const categoryTotals = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' }
      }
    },
    { $sort: { total: -1 } }
  ]);


  const recentActivity = await FinancialRecord.find(match)
    .sort({ date: -1, createdAt: -1 })
    .limit(5)
    .lean();   

  const monthlyTrends = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  const weeklyTrends = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $isoWeekYear: '$date' },
          week: { $isoWeek: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.week': -1 } },
    { $limit: 16 }
  ]);

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    categoryTotals: categoryTotals || [],
    recentActivity: recentActivity || [],
    recordCount: await FinancialRecord.countDocuments(match),
    monthlyTrends,
    weeklyTrends
  };
};

module.exports = { getDashboardSummary };