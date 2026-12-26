export default function pagination(req, res, next) {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  if (!Number.isSafeInteger(page) || page < 1) {
    return res.status(400).json({
      success: false,
      error: 'Page must be 1 or more',
    });
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      error: 'Limit must be between 1 and 100',
    });
  }

  req.pagination = {
    page,
    limit,
    sort: req.query.sort || '-createdAt',
  };

  next();
}
