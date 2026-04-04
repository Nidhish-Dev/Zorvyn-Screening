const FinancialRecord = require('../models/FinancialRecord');
const ApiError = require('../utils/ApiError');
const Joi = require('joi');

const recordSchema = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().trim().min(2).max(50).required(),
  date: Joi.date().required(),
  description: Joi.string().trim().max(300).allow('')
});

const updateRecordSchema = Joi.object({
  amount: Joi.number().positive(),
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().trim().min(2).max(50),
  date: Joi.date(),
  description: Joi.string().trim().max(300).allow('')
}).min(1);

const getRecords = async (req, res, next) => {
  const { page = 1, limit = 10, type, category, startDate, endDate, search } = req.query;
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    return next(new ApiError(400, 'page must be a positive integer'));
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    return next(new ApiError(400, 'limit must be an integer between 1 and 100'));
  }

  const query = { userId: req.user.id };

  if (type) query.type = type;
  if (category) query.category = new RegExp(`^${category}$`, 'i');
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  if (search) {
    query.$or = [
      { category: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const records = await FinancialRecord.find(query)
    .sort({ date: -1 })
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);

  const total = await FinancialRecord.countDocuments(query);

  res.json({
    success: true,
    records,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit)
    }
  });
};

const createRecord = async (req, res, next) => {
  const { error } = recordSchema.validate(req.body);
  if (error) return next(new ApiError(400, error.details[0].message));

  const record = await FinancialRecord.create({
    ...req.body,
    userId: req.user.id
  });

  res.status(201).json({ success: true, record });
};

const updateRecord = async (req, res, next) => {
  const { error } = updateRecordSchema.validate(req.body);
  if (error) return next(new ApiError(400, error.details[0].message));

  const record = await FinancialRecord.findOne({ _id: req.params.id, userId: req.user.id });
  if (!record) return next(new ApiError(404, 'Record not found or not yours'));

  const allowedFields = ['amount', 'type', 'category', 'date', 'description'];
  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      record[field] = req.body[field];
    }
  });

  await record.save();
  res.json({ success: true, record });
};

const deleteRecord = async (req, res, next) => {
  const record = await FinancialRecord.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!record) return next(new ApiError(404, 'Record not found or not yours'));
  res.json({ success: true, message: 'Record deleted' });
};

module.exports = { getRecords, createRecord, updateRecord, deleteRecord };