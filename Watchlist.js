// server/models/Watchlist.js
const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [{
        symbol: {
            type: String,
            required: true,
            uppercase: true
        },
        name: String,
        type: String,
        addedAt: {
            type: Date,
            default: Date.now
        },
        notes: String,
        targetPrice: Number,
        alertPrice: Number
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

module.exports = mongoose.model('Watchlist', watchlistSchema);