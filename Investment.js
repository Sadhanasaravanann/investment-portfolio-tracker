// server/models/Investment.js
const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    symbol: {
        type: String,
        uppercase: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['stock', 'mutual_fund', 'etf', 'bond', 'crypto', 'fd', 'real_estate', 'commodity'],
        required: true
    },
    sector: {
        type: String,
        enum: ['technology', 'healthcare', 'finance', 'energy', 'consumer', 'real_estate', 'other']
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    purchasePrice: {
        type: Number,
        required: true,
        min: 0
    },
    currentPrice: {
        type: Number,
        required: true,
        min: 0
    },
    purchaseDate: {
        type: Date,
        required: true
    },
    broker: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        maxlength: 500
    },
    tags: [{
        type: String,
        trim: true
    }],
    dividends: [{
        amount: Number,
        date: Date,
        reinvested: Boolean
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Virtuals
investmentSchema.virtual('totalInvestment').get(function() {
    return this.quantity * this.purchasePrice;
});

investmentSchema.virtual('currentValue').get(function() {
    return this.quantity * this.currentPrice;
});

investmentSchema.virtual('profitLoss').get(function() {
    return this.currentValue - this.totalInvestment;
});

investmentSchema.virtual('profitLossPercentage').get(function() {
    return (this.profitLoss / this.totalInvestment) * 100;
});

investmentSchema.virtual('annualizedReturn').get(function() {
    const daysHeld = (Date.now() - this.purchaseDate) / (1000 * 60 * 60 * 24);
    const yearsHeld = daysHeld / 365;
    const totalReturn = this.currentValue / this.totalInvestment;
    return (Math.pow(totalReturn, 1 / yearsHeld) - 1) * 100;
});

module.exports = mongoose.model('Investment', investmentSchema);