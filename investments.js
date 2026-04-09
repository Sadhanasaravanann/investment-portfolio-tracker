// server/routes/investments.js
const express = require('express');
const Investment = require('../models/Investment');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET all investments for logged-in user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId })
            .sort({ createdAt: -1 });
        
        res.json({
            success: true,
            count: investments.length,
            data: investments
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// GET single investment by ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const investment = await Investment.findOne({ 
            _id: req.params.id, 
            user: req.userId 
        });
        
        if (!investment) {
            return res.status(404).json({ 
                success: false, 
                message: 'Investment not found' 
            });
        }
        
        res.json({
            success: true,
            data: investment
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// POST - Add new investment
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { 
            name, 
            type, 
            quantity, 
            purchasePrice, 
            currentPrice, 
            purchaseDate,
            notes 
        } = req.body;
        
        // Validate required fields
        if (!name || !type || !quantity || !purchasePrice || !currentPrice) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }
        
        const investment = new Investment({
            user: req.userId,
            name,
            type,
            quantity,
            purchasePrice,
            currentPrice,
            purchaseDate: purchaseDate || Date.now(),
            notes: notes || ''
        });
        
        await investment.save();
        
        res.status(201).json({
            success: true,
            message: 'Investment added successfully',
            data: investment
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error: ' + error.message 
        });
    }
});

// PUT - Update investment
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { 
            name, 
            type, 
            quantity, 
            purchasePrice, 
            currentPrice, 
            purchaseDate,
            notes 
        } = req.body;
        
        let investment = await Investment.findOne({ 
            _id: req.params.id, 
            user: req.userId 
        });
        
        if (!investment) {
            return res.status(404).json({ 
                success: false, 
                message: 'Investment not found' 
            });
        }
        
        // Update fields
        if (name) investment.name = name;
        if (type) investment.type = type;
        if (quantity !== undefined) investment.quantity = quantity;
        if (purchasePrice !== undefined) investment.purchasePrice = purchasePrice;
        if (currentPrice !== undefined) investment.currentPrice = currentPrice;
        if (purchaseDate) investment.purchaseDate = purchaseDate;
        if (notes !== undefined) investment.notes = notes;
        
        await investment.save();
        
        res.json({
            success: true,
            message: 'Investment updated successfully',
            data: investment
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// DELETE - Remove investment
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const investment = await Investment.findOneAndDelete({ 
            _id: req.params.id, 
            user: req.userId 
        });
        
        if (!investment) {
            return res.status(404).json({ 
                success: false, 
                message: 'Investment not found' 
            });
        }
        
        res.json({
            success: true,
            message: 'Investment deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// GET portfolio summary/stats
router.get('/summary/stats', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId });
        
        let totalInvestment = 0;
        let currentValue = 0;
        
        investments.forEach(inv => {
            totalInvestment += inv.quantity * inv.purchasePrice;
            currentValue += inv.quantity * inv.currentPrice;
        });
        
        const totalProfitLoss = currentValue - totalInvestment;
        const profitLossPercentage = totalInvestment > 0 
            ? (totalProfitLoss / totalInvestment) * 100 
            : 0;
        
        res.json({
            success: true,
            data: {
                totalInvestment,
                currentValue,
                totalProfitLoss,
                profitLossPercentage,
                totalInvestments: investments.length
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

module.exports = router;