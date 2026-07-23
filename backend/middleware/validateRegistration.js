const logger = require('../utils/logger');

/**
 * Input Validation & Sanitization Middleware for Registration
 */
const validateRegistration = (req, res, next) => {
  let { fullName, registerNumber, phoneNumber, email, course, year, section } = req.body || {};

  // 1. Sanitize & Trim inputs
  fullName = typeof fullName === 'string' ? fullName.trim() : '';
  registerNumber = typeof registerNumber === 'string' ? registerNumber.trim() : '';
  phoneNumber = typeof phoneNumber === 'string' ? phoneNumber.trim() : '';
  email = typeof email === 'string' ? email.trim() : '';
  course = typeof course === 'string' ? course.trim() : '';
  year = typeof year === 'string' ? year.trim() : '';
  section = typeof section === 'string' ? section.trim() : '';

  const errors = {};

  // 2. Validate Full Name
  if (!fullName) {
    errors.fullName = 'Full Name is required.';
  } else if (fullName.length < 3) {
    errors.fullName = 'Full Name must be at least 3 characters long.';
  }

  // 3. Validate Register Number
  if (!registerNumber) {
    errors.registerNumber = 'Register Number is required.';
  }

  // 4. Validate Phone Number (Exactly 10 digits)
  // Remove hyphens, spaces, and country code prefix if present for digit count check
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const digitsOnly = cleanPhone.length > 10 && cleanPhone.startsWith('91') ? cleanPhone.slice(2) : cleanPhone;
  
  if (!phoneNumber) {
    errors.phoneNumber = 'Phone Number is required.';
  } else if (digitsOnly.length !== 10) {
    errors.phoneNumber = 'Phone Number must be exactly 10 digits.';
  }

  // 5. Validate Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  // 6. Validate Course
  if (!course) {
    errors.course = 'Course selection is required.';
  }

  // 7. Validate Year
  if (!year) {
    errors.year = 'Year selection is required.';
  }

  // 8. Validate Section
  if (!section) {
    errors.section = 'Section selection is required.';
  }

  // If validation errors exist, return HTTP 400
  if (Object.keys(errors).length > 0) {
    logger.warn('Registration validation failed', errors);
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please check your form input.',
      errors,
    });
  }

  // Store sanitized values back onto req.body
  req.body = {
    fullName,
    registerNumber: registerNumber.toUpperCase(),
    phoneNumber: digitsOnly,
    email: email.toLowerCase(),
    course,
    year,
    section,
  };

  next();
};

module.exports = validateRegistration;
