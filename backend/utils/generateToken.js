const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_quiz_token_2026_key_for_assessment', {
    expiresIn: '30d' // Token valid for 30 days
  });
};

module.exports = generateToken;
