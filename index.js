// server/index.js - Production Ready
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);

// Investment Schema
const investmentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    quantity: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    currentPrice: { type: Number, required: true },
    purchaseDate: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Investment = mongoose.model('Investment', investmentSchema);

// Auth Middleware
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ MongoDB error:', err.message));

// ========== AUTH ROUTES ==========

app.post('/api/auth/register', async (req, res) => {
    try {
        console.log('📝 Register attempt:', req.body.email);
        const { name, email, password } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }
        
        const user = new User({ name, email, password });
        await user.save();
        
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
        
        res.json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        console.log('🔑 Login attempt:', req.body.email);
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
        
        res.json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== INVESTMENT ROUTES ==========

app.get('/api/investments', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId }).sort({ createdAt: -1 });
        res.json({ success: true, data: investments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/investments', authMiddleware, async (req, res) => {
    try {
        const { name, type, quantity, purchasePrice, currentPrice, purchaseDate } = req.body;
        const investment = new Investment({
            user: req.userId,
            name,
            type,
            quantity,
            purchasePrice,
            currentPrice,
            purchaseDate: purchaseDate || Date.now()
        });
        await investment.save();
        res.status(201).json({ success: true, data: investment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.put('/api/investments/:id', authMiddleware, async (req, res) => {
    try {
        const { name, type, quantity, purchasePrice, currentPrice, purchaseDate } = req.body;
        const investment = await Investment.findOne({ _id: req.params.id, user: req.userId });
        if (!investment) {
            return res.status(404).json({ success: false, message: 'Investment not found' });
        }
        if (name) investment.name = name;
        if (type) investment.type = type;
        if (quantity) investment.quantity = quantity;
        if (purchasePrice) investment.purchasePrice = purchasePrice;
        if (currentPrice) investment.currentPrice = currentPrice;
        if (purchaseDate) investment.purchaseDate = purchaseDate;
        await investment.save();
        res.json({ success: true, data: investment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.delete('/api/investments/:id', authMiddleware, async (req, res) => {
    try {
        await Investment.findOneAndDelete({ _id: req.params.id, user: req.userId });
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/investments/summary/stats', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId });
        let totalInvestment = 0, currentValue = 0;
        investments.forEach(inv => {
            totalInvestment += inv.quantity * inv.purchasePrice;
            currentValue += inv.quantity * inv.currentPrice;
        });
        res.json({
            success: true,
            data: {
                totalInvestment,
                currentValue,
                totalProfitLoss: currentValue - totalInvestment,
                profitLossPercentage: totalInvestment > 0 ? ((currentValue - totalInvestment) / totalInvestment) * 100 : 0,
                totalInvestments: investments.length
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Start Server
const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Health: http://localhost:${PORT}/api/health`);
    console.log(`🔐 Register: POST http://localhost:${PORT}/api/auth/register`);
    console.log(`🔑 Login: POST http://localhost:${PORT}/api/auth/login\n`);
});