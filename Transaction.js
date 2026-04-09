// server/models/Transaction.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    investment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Investment'
    },
    type: {
        type: String,
        enum: ['buy', 'sell', 'dividend', 'split', 'bonus'],
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    brokerage: {
        type: Number,
        default: 0
    },
    taxes: {
        type: Number,
        default: 0
    },
    date: {
        type: Date,
        default: Date.now,
        required: true
    },
    notes: String
});

module.exports = mongoose.model('Transaction', transactionSchema);