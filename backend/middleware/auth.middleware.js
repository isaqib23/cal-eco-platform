const jwt = require('jsonwebtoken');
const config = require('../config');
const { unauthorizedResponse, forbiddenResponse } = require('../utils/response');

function ensureWebToken(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) {
    const { response, statusCode } = unauthorizedResponse('No token provided');
    return res.status(statusCode).json(response);
  }
  jwt.verify(token, config.JWT_SECRET_KEY, function (err, decoded) {
    if (err) {
      const { response, statusCode } = unauthorizedResponse('Invalid token');
      return res.status(statusCode).json(response);
    }
    req.user = decoded;
    req.user_id = decoded.id;
    req.email = decoded.email;
    req.address = decoded.address;
    return next();
  });
}

function ensureWebTokenForAdmin(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) {
    const { response, statusCode } = unauthorizedResponse('No token provided');
    return res.status(statusCode).json(response);
  }
  jwt.verify(token, config.JWT_SECRET_KEY, function (err, decoded) {
    if (err) {
      const { response, statusCode } = unauthorizedResponse('Invalid token');
      return res.status(statusCode).json(response);
    }
    req.user = decoded;
    if (decoded.role !== 'cpadmin') {
      const { response, statusCode } = forbiddenResponse('Admin access required');
      return res.status(statusCode).json(response);
    }
    return next();
  });
}

module.exports = { ensureWebToken, ensureWebTokenForAdmin };


