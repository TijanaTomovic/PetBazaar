const jwt = require('jsonwebtoken');
const User = require('../modeli/user');
const ErrorHandler = require('../utils/errorHandler');
const catchAsyncErrors = require('./catchAsyncErrors');




exports.isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.startsWith('Bearer') && req.headers.authorization.split(' ')[1]);

  if (!token) return next(new ErrorHandler('Niste ulogovani', 401));

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new ErrorHandler('Nevažeći token', 401));
  }

  const user = await User.findById(decoded.id);
  if (!user) return next(new ErrorHandler('Korisnik ne postoji', 401));

  req.user = user; 
  next();
});







exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Uloga (${req.user.role}) nema dozvolu za ovu akciju`,
          403
        )
      );
    }
    next();
  };
};
