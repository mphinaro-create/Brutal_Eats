// TODO: write one error handler for the whole API.
// See Part 3 (Response format).

export default function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Server error';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = err.path === '_id' ? 'Invalid id' : `Invalid ${err.path}`;
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  if (err.code === 11000 && err.keyPattern?.email) {
    statusCode = 409;
    message = 'Email is already registered';
  } else if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field[0].toUpperCase()}${field.slice(1)} already exists`;
  }

  if (['JsonWebTokenError', 'TokenExpiredError'].includes(err.name)) {
    statusCode = 401;
    message = 'Your sign-in is old or wrong. Sign in again';
  }

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}
