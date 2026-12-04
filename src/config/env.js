require('dotenv').config({ quiet: true });

const env = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  exchangeApiUrl: process.env.EXCHANGE_API_URL || 'https://open.er-api.com/v6/latest/USD'
};

module.exports = env;