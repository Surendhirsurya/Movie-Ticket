const mongoose = require('mongoose');
const dns = require('dns');

// Use Google's public DNS servers to resolve MongoDB Atlas SRV records
// This fixes ECONNREFUSED errors on networks that block SRV lookups
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      family: 4 // Force IPv4 to avoid DNS resolution issues
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
