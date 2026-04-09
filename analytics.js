// server/routes/analytics.js
const express = require('express');
const Investment = require('../models/Investment');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get portfolio analytics
router.get('/portfolio', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId });
        
        // Calculate portfolio metrics
        let totalInvestment = 0;
        let currentValue = 0;
        let sectorWise = {};
        let typeWise = {};
        
        investments.forEach(inv => {
            const invValue = inv.quantity * inv.purchasePrice;
            const currValue = inv.quantity * inv.currentPrice;
            totalInvestment += invValue;
            currentValue += currValue;
            
            // Sector distribution
            if (inv.sector) {
                sectorWise[inv.sector] = (sectorWise[inv.sector] || 0) + currValue;
            }
            
            // Type distribution
            typeWise[inv.type] = (typeWise[inv.type] || 0) + currValue;
        });
        
        const totalProfitLoss = currentValue - totalInvestment;
        const profitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
        
        // Calculate Sharpe Ratio (simplified)
        const dailyReturns = []; // Would need historical data
        const sharpeRatio = 1.5; // Placeholder
        
        // Calculate Beta (volatility)
        const beta = 1.2; // Placeholder
        
        res.json({
            success: true,
            data: {
                summary: {
                    totalInvestment,
                    currentValue,
                    totalProfitLoss,
                    profitLossPercentage,
                    totalInvestments: investments.length
                },
                distribution: {
                    bySector: sectorWise,
                    byType: typeWise
                },
                metrics: {
                    sharpeRatio,
                    beta,
                    absoluteReturn: profitLossPercentage,
                    cagr: profitLossPercentage // Simplified
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get investment performance over time
router.get('/performance', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({ user: req.userId });
        
        const performanceData = investments.map(inv => ({
            name: inv.name,
            type: inv.type,
            return: inv.profitLossPercentage,
            currentValue: inv.currentValue,
            totalInvestment: inv.totalInvestment
        }));
        
        res.json({
            success: true,
            data: performanceData
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;