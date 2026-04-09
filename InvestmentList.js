// client/src/components/investments/InvestmentList.js
import React, { useState, useEffect } from 'react';
import investmentService from '../../services/investmentService';

const InvestmentList = ({ refresh, onAdd }) => {
    const [investments, setInvestments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvestments();
    }, [refresh]);

    const fetchInvestments = async () => {
        try {
            const response = await investmentService.getAllInvestments();
            setInvestments(response.data);
        } catch (error) {
            console.error('Error fetching investments:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-shimmer">Loading investments...</div>;

    return (
        <div className="investments-section">
            <div className="section-header">
                <h2>Your Investments</h2>
                <button className="btn-primary" onClick={onAdd}>
                    + Add Investment
                </button>
            </div>
            {investments.length === 0 ? (
                <div className="empty-state">
                    <p>No investments yet. Add your first investment!</p>
                </div>
            ) : (
                <div className="investments-grid">
                    {investments.map(inv => (
                        <div key={inv._id} className="investment-card">
                            <div className="card-header">
                                <div className="investment-info">
                                    <div className="investment-icon">📈</div>
                                    <div className="investment-name">
                                        <h4>{inv.name}</h4>
                                        <span className="investment-symbol">{inv.type}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="card-details">
                                <div className="detail-row">
                                    <span className="detail-label">Quantity:</span>
                                    <span className="detail-value">{inv.quantity}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Purchase Price:</span>
                                    <span className="detail-value">₹{inv.purchasePrice}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Current Price:</span>
                                    <span className="detail-value">₹{inv.currentPrice}</span>
                                </div>
                                <div className="detail-row profit">
                                    <span className="detail-label">P&L:</span>
                                    <span className="detail-value">
                                        ₹{(inv.currentPrice - inv.purchasePrice) * inv.quantity}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default InvestmentList;