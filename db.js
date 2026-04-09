// server/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const MONGODB_URI = 'mongodb+srv://portfoliouser:portfolio123@cluster0.jmp7yh8.mongodb.net/investment_portfolio?retryWrites=true&w=majority&appName=Cluster0';
        
        await mongoose.connect(MONGODB_URI);
        console.log('✅ MongoDB Connected Successfully');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;