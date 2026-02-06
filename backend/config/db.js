const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  
  if (!uri || uri.includes('username')) {
    console.log('ℹ️  MongoDB not configured. Using in-memory mock database.');
    console.log('📖 To use MongoDB Atlas:\n   1. Go to https://www.mongodb.com/cloud/atlas\n   2. Create free cluster\n   3. Get connection string\n   4. Update MONGO_URI in .env');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('✓ MongoDB connected successfully');
  } catch (err) {
    console.warn('⚠️  MongoDB connection failed:', err.message);
    console.log('Falling back to in-memory database...');
  }
};

module.exports = connectDB;
