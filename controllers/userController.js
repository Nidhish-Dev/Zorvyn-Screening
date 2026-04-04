const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const bcrypt = require('bcryptjs');
const Joi = require('joi');

const createUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('viewer', 'analyst', 'admin').default('viewer'),
  status: Joi.string().valid('active', 'inactive').default('active')
});

const updateUserSchema = Joi.object({
  role: Joi.string().valid('viewer', 'analyst', 'admin'),
  status: Joi.string().valid('active', 'inactive')
}).min(1);

const createUser = async (req, res, next) => {
  const { error, value } = createUserSchema.validate(req.body);
  if (error) return next(new ApiError(400, error.details[0].message));

  const existingUser = await User.findOne({ email: value.email.toLowerCase().trim() });
  if (existingUser) return next(new ApiError(400, 'User with this email already exists'));

  const hashedPassword = await bcrypt.hash(value.password, 10);
  const user = await User.create({
    name: value.name.trim(),
    email: value.email.toLowerCase().trim(),
    password: hashedPassword,
    role: value.role,
    status: value.status
  });

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
};

const getAllUsers = async (req, res, next) => {
  const { page = 1, limit = 20, role, status, search } = req.query;
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedPage) || parsedPage < 1) return next(new ApiError(400, 'page must be a positive integer'));
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) return next(new ApiError(400, 'limit must be between 1 and 100'));

  const query = {};
  if (role) query.role = role;
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);
  const total = await User.countDocuments(query);

  res.json({
    success: true,
    users,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit)
    }
  });
};

const updateUser = async (req, res, next) => {
  const { error, value } = updateUserSchema.validate(req.body);
  if (error) return next(new ApiError(400, error.details[0].message));

  const { role, status } = value;
  const user = await User.findById(req.params.id);
  if (!user) return next(new ApiError(404, 'User not found'));

  if (role) user.role = role;
  if (status) user.status = status;

  await user.save();
  res.json({ success: true, message: 'User updated', user: { id: user._id, role: user.role, status: user.status } });
};

module.exports = { createUser, getAllUsers, updateUser };