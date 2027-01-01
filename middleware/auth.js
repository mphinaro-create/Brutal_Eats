import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { hasPermission } from '../config/permissions.js';
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const authenticate = async (req, res, next) => {
  // 1) យក token ពី header
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError(401, 'Please sign in');
  }
  const token = authHeader.split(' ')[1];

  // 2) ពិនិត្យត្រា និងថ្ងៃផុតកំណត់
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
  } catch {
    throw createError(401, 'Your sign-in is old or wrong. Sign in again');
  }

  // 3) រក user
  const user = await User.findById(payload.sub);
  if (!user) {
    throw createError(401, 'Your sign-in is old or wrong. Sign in again');
  }

  // 4) ភ្ជាប់ user ហើយឲ្យទៅមុខ
  req.user = user;
  next();
};

export const can = (permission) => (req, res, next) => {
  if (!hasPermission(req.user.role, permission)) {
    throw createError(403, 'You are not allowed to do this');
  }
  next();
};
