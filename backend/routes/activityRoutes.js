const express = require("express");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

const User = require("../models/User");
const { trackActivity } = require("../controllers/activityController");

const router = express.Router();

// Optional authentication
// Anonymous visitors are also allowed.

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    req.user = user || null;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token."
    });
  }
};

// Activity rate limiter
const activityLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: {
    success: false,
    message: "Too many activity requests."
  }
});

router.post(
  "/",
  activityLimiter,
  optionalAuth,
  trackActivity
);

module.exports = router;