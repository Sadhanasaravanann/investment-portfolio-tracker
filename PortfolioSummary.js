// client/src/components/dashboard/PortfolioSummary.js
import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';

const PortfolioSummary = ({ summary, loading }) => {
  if (loading) {
    return <div className="summary-loading">Loading summary...</div>;
  }

  const stats = [
    { 
      title: 'Total Investment', 
      value: summary?.totalInvestment || 0, 
      icon: DollarSign, 
      color: '#6366f1',
      prefix: '₹'
    },
    { 
      title: 'Current Value', 
      value: summary?.currentValue || 0, 
      icon: TrendingUp, 
      color: '#10b981',
      prefix: '₹'
    },
    { 
      title: 'Total P&L', 
      value: Math.abs(summary?.totalProfitLoss || 0), 
      icon: summary?.totalProfitLoss >= 0 ? TrendingUp : TrendingDown, 
      color: summary?.totalProfitLoss >= 0 ? '#10b981' : '#ef4444',
      prefix: summary?.totalProfitLoss >= 0 ? '+₹' : '-₹'
    },
    { 
      title: 'Total Holdings', 
      value: summary?.totalInvestments || 0, 
      icon: PieChart, 
      color: '#8b5cf6',
      prefix: ''
    }
  ];

  return (
    <div className="summary-grid">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="summary-card" style={{ borderTopColor: stat.color }}>
            <div className="summary-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
              <Icon size={24} />
            </div>
            <div className="summary-content">
              <span className="summary-title">{stat.title}</span>
              <span className="summary-value">
                {stat.prefix}{stat.value.toLocaleString('en-IN')}
              </span>
              {stat.title === 'Total P&L' && (
                <span className="summary-percent" style={{ color: stat.color }}>
                  ({summary?.profitLossPercentage >= 0 ? '+' : ''}
                  {summary?.profitLossPercentage?.toFixed(2)}%)
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PortfolioSummary;