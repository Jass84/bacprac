const mongoose = require('mongoose');
const dns = require('dns');

dns.setServers(['1.1.1.1', '8.8.8.8']);

const connectDB = async (uri) => {
  const fallbackUri = 'mongodb://127.0.0.1:27017/ecommerce_catalog';

  try {
    await mongoose.connect(uri || fallbackUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected');
  } catch (error) {
    if (uri && uri !== fallbackUri) {
      console.error('Primary MongoDB connection failed:', error.message);
      console.warn('Trying local MongoDB fallback...');

      try {
        await mongoose.connect(fallbackUri, {
          serverSelectionTimeoutMS: 5000
        });
        console.log('MongoDB connected using local fallback');
        return;
      } catch (fallbackError) {
        console.error('Database connection failed:', fallbackError.message);
      }
    } else {
      console.error('Database connection failed:', error.message);
    }

    process.exit(1);
  }
};

module.exports = connectDB;
