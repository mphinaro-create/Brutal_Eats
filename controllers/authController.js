// Part 12, endpoints 26-28.
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const makeToken = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

// 26. POST /api/auth/sign-up
export const signUp = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw createError(400, 'name, email and password are required');
  }
  if (password.length < 8) {
    throw createError(400, 'Password must be at least 8 characters');
  }
  if (Buffer.byteLength(password) > 72) {
    throw createError(400, 'Password must be at most 72 bytes');
  }

  // pre-save hook ប្តូរ password ទៅជា hash មុន save
  const user = await User.create({ name, email, passwordHash: password });

  res.status(201).json({
    success: true,
    data: { token: makeToken(user), user },
  });
};

// 27. POST /api/auth/sign-in
export const signIn = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw createError(400, 'email and password are required');
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  const isMatch = user ? await user.comparePassword(password) : false;

  if (!isMatch) {
    throw createError(401, 'Email or password is wrong');
  }

  res.status(200).json({
    success: true,
    data: { token: makeToken(user), user },
  });
};

// 28. GET /api/auth/me
export const getMe = async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};
