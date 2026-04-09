// client/src/components/dashboard/RecentActivities.js
import React from 'react';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

const RecentActivities = ({ investments }) => {
  // Get recent activities (last 5 investments or top performers)
  const recentInvestments = [...investments]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const getActivityIcon = (profit) => {
    return profit >= 0 ? 
      <TrendingUp size={16} color="#10b981" /> : 
      <TrendingDown size={16} color="#ef4444" />;
  };

  if (!investments.length) {
    return (
      <div className="activities-empty">
        <Activity size={32} />
        <p>No recent activities</p>
      </div>
    );
  }

  return (
    <div className="recent-activities">
      <div className="activities-header">
        <h3>🕐 Recent Activities</h3>
      </div>
      <div className="activities-list">
        {recentInvestments.map((inv, index) => {
          const profit = (inv.currentPrice - inv.purchasePrice) * inv.quantity;
          const profitPercent = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
          
          return (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {getActivityIcon(profit)}
              </div>
              <div className="activity-details">
                <div className="activity-name">{inv.name}</div>
                <div className="activity-meta">
                  {inv.quantity} shares • Added {new Date(inv.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className={`activity-profit ${profit >= 0 ? 'positive' : 'negative'}`}>
                {profit >= 0 ? '+' : ''}₹{profit.toLocaleString('en-IN')}
                <span>({profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivities;