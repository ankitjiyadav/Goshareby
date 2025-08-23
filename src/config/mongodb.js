const mongoose = require('mongoose');
const { mongoURI } = require('../../envConfig');

console.log("mongo",mongoURI)

const connectMongo = async () => {
    try {
      await mongoose.connect(mongoURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB successfully connected');
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      process.exit(1);
    }
  };
  
  
  module.exports = connectMongo;