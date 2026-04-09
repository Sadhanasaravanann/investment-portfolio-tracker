// client/src/components/dashboard/Dashboard.js
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, DollarSign, 
  PieChart, PlusCircle, Eye, BarChart3,
  Calendar, ArrowUpRight, ArrowDownRight,
  RefreshCw, AlertCircle, CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import PortfolioSummary from './PortfolioSummary';
import PerformanceChart from './PerformanceChart';
import AssetAllocation from './AssetAllocation';
import RecentActivities from './RecentActivities';
import AddInvestment from '../investments/AddInvestment';
import InvestmentList from '../investments/InvestmentList';
import LoadingSpinner from '../common/LoadingSpinner';
import ToastNotification, { showToast } from '../common/ToastNotification';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [investments, setInvestments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Fetch all data
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        logout();
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };
      
      const [investmentsRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/investments`, { headers }),
        axios.get(`${API_URL}/investments/summary/stats`, { headers })
      ]);
      
      setInvestments(investmentsRes.data.data || []);
      setSummary(summaryRes.data.data);
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    showToast('Dashboard refreshed successfully!', 'success');
  };

  const handleInvestmentAdded = () => {
    fetchData();
    showToast('Investment added successfully!', 'success');
  };

  const handleInvestmentDeleted = () => {
    fetchData();
    showToast('Investment deleted successfully!', 'success');
  };

  // Calculate real-time stats
  const calculateStats = () => {
    if (!investments.length) return null;
    
    let totalInvestment = 0;
    let currentValue = 0;
    let bestPerformer = { name: '', return: -Infinity };
    let worstPerformer = { name: '', return: Infinity };
    
    investments.forEach(inv => {
      const invValue = inv.quantity * inv.purchasePrice;
      const currValue = inv.quantity * inv.currentPrice;
      const returnPct = ((currValue - invValue) / invValue) * 100;
      
      totalInvestment += invValue;
      currentValue += currValue;
      
      if (returnPct > bestPerformer.return) {
        bestPerformer = { name: inv.name, return: returnPct };
      }
      if (returnPct < worstPerformer.return) {
        worstPerformer = { name: inv.name, return: returnPct };
      }
    });
    
    const totalProfitLoss = currentValue - totalInvestment;
    const profitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
    
    return {
      totalInvestment,
      currentValue,
      totalProfitLoss,
      profitLossPercentage,
      bestPerformer,
      worstPerformer,
      totalInvestments: investments.length
    };
  };

  const stats = calculateStats();

  // Tab configurations
  const tabs = [
    { id: 'overview', label: 'Overview', icon: PieChart },
    { id: 'investments', label: 'Investments', icon: DollarSign },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'watchlist', label: 'Watchlist', icon: Eye }
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <LoadingSpinner />
        <p>Loading your portfolio...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1 className="dashboard-title">
            <span className="title-icon">📊</span>
            Portfolio Dashboard
          </h1>
          <div className="last-updated">
            <Calendar size={14} />
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>
        
        <div className="header-right">
          <button 
            className="refresh-btn" 
            onClick={handleRefresh} 
            disabled={refreshing}
          >
            <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button className="add-btn" onClick={() => setShowAddModal(true)}>
            <PlusCircle size={18} />
            Add Investment
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {/* Stats Cards Row */}
      {stats && (
        <div className="stats-row">
          <motion.div 
            className="stat-card-large"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0 }}
          >
            <div className="stat-icon-bg" style={{ background: '#6366f1' }}>
              <DollarSign size={24} color="white" />
            </div>
            <div className="stat-info">
              <span className="stat-label">Total Investment</span>
              <span className="stat-value">₹{stats.totalInvestment.toLocaleString('en-IN')}</span>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card-large"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-icon-bg" style={{ background: '#10b981' }}>
              <TrendingUp size={24} color="white" />
            </div>
            <div className="stat-info">
              <span className="stat-label">Current Value</span>
              <span className="stat-value">₹{stats.currentValue.toLocaleString('en-IN')}</span>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card-large"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon-bg" style={{ background: stats.totalProfitLoss >= 0 ? '#10b981' : '#ef4444' }}>
              {stats.totalProfitLoss >= 0 ? <TrendingUp size={24} color="white" /> : <TrendingDown size={24} color="white" />}
            </div>
            <div className="stat-info">
              <span className="stat-label">Total P&L</span>
              <span className="stat-value" style={{ color: stats.totalProfitLoss >= 0 ? '#10b981' : '#ef4444' }}>
                {stats.totalProfitLoss >= 0 ? '+' : ''}₹{stats.totalProfitLoss.toLocaleString('en-IN')}
              </span>
              <span className="stat-percent" style={{ color: stats.profitLossPercentage >= 0 ? '#10b981' : '#ef4444' }}>
                {stats.profitLossPercentage >= 0 ? '+' : ''}{stats.profitLossPercentage.toFixed(2)}%
              </span>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card-large"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon-bg" style={{ background: '#8b5cf6' }}>
              <PieChart size={24} color="white" />
            </div>
            <div className="stat-info">
              <span className="stat-label">Total Holdings</span>
              <span className="stat-value">{stats.totalInvestments}</span>
              <span className="stat-sub">Investments</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Best/Worst Performers */}
      {stats && stats.bestPerformer.name && (
        <div className="performers-row">
          <div className="performer-card best">
            <div className="performer-icon">🏆</div>
            <div className="performer-info">
              <span className="performer-label">Best Performer</span>
              <span className="performer-name">{stats.bestPerformer.name}</span>
              <span className="performer-return positive">
                <ArrowUpRight size={14} />
                +{stats.bestPerformer.return.toFixed(2)}%
              </span>
            </div>
          </div>
          <div className="performer-card worst">
            <div className="performer-icon">📉</div>
            <div className="performer-info">
              <span className="performer-label">Worst Performer</span>
              <span className="performer-name">{stats.worstPerformer.name}</span>
              <span className="performer-return negative">
                <ArrowDownRight size={14} />
                {stats.worstPerformer.return.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="dashboard-tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="overview-tab"
          >
            <div className="charts-row">
              <PerformanceChart investments={investments} />
              <AssetAllocation investments={investments} />
            </div>
            <RecentActivities investments={investments} />
          </motion.div>
        )}

        {activeTab === 'investments' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="investments-tab"
          >
            <InvestmentList 
              investments={investments}
              onInvestmentDeleted={handleInvestmentDeleted}
              onRefresh={fetchData}
            />
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="analytics-tab"
          >
            <div className="analytics-placeholder">
              <BarChart3 size={48} />
              <h3>Advanced Analytics Coming Soon</h3>
              <p>Detailed performance metrics, risk analysis, and projections will be available here.</p>
            </div>
          </motion.div>
        )}

        {activeTab === 'watchlist' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="watchlist-tab"
          >
            <div className="watchlist-placeholder">
              <Eye size={48} />
              <h3>Watchlist Coming Soon</h3>
              <p>Track stocks and assets you're interested in before investing.</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Add Investment Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddInvestment
            onAdded={handleInvestmentAdded}
            onClose={() => setShowAddModal(false)}
          />
        )}
      </AnimatePresence>

      <ToastNotification />

      <style jsx>{`
        .dashboard-container {
          padding: 24px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .dashboard-title {
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .title-icon {
          font-size: 32px;
        }

        .last-updated {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
          font-size: 12px;
          margin-top: 4px;
        }

        .header-right {
          display: flex;
          gap: 12px;
        }

        .refresh-btn, .add-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 10px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }

        .refresh-btn {
          background: #f3f4f6;
          color: #374151;
        }

        .refresh-btn:hover {
          background: #e5e7eb;
        }

        .add-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .add-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-banner {
          background: #fee2e2;
          color: #dc2626;
          padding: 12px 20px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .error-banner button {
          margin-left: auto;
          background: #dc2626;
          color: white;
          border: none;
          padding: 6px 16px;
          border-radius: 8px;
          cursor: pointer;
        }

        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card-large {
          background: white;
          border-radius: 20px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
        }

        .stat-card-large:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .stat-icon-bg {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-info {
          flex: 1;
        }

        .stat-label {
          font-size: 13px;
          color: #6b7280;
          display: block;
          margin-bottom: 4px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
          display: block;
        }

        .stat-percent {
          font-size: 13px;
          font-weight: 600;
          margin-left: 8px;
        }

        .stat-sub {
          font-size: 12px;
          color: #9ca3af;
        }

        .performers-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }

        .performer-card {
          background: white;
          border-radius: 16px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .performer-icon {
          font-size: 36px;
        }

        .performer-info {
          flex: 1;
        }

        .performer-label {
          font-size: 12px;
          color: #6b7280;
          display: block;
        }

        .performer-name {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          display: block;
          margin: 4px 0;
        }

        .performer-return {
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .performer-return.positive {
          color: #10b981;
        }

        .performer-return.negative {
          color: #ef4444;
        }

        .dashboard-tabs {
          display: flex;
          gap: 8px;
          background: white;
          padding: 8px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .tab-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: transparent;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab-btn:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .tab-btn.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .tab-content {
          min-height: 400px;
        }

        .charts-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        .overview-tab,
        .investments-tab,
        .analytics-tab,
        .watchlist-tab {
          animation: fadeIn 0.3s ease;
        }

        .analytics-placeholder,
        .watchlist-placeholder {
          background: white;
          border-radius: 20px;
          padding: 60px;
          text-align: center;
          color: #6b7280;
        }

        .analytics-placeholder svg,
        .watchlist-placeholder svg {
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .analytics-placeholder h3,
        .watchlist-placeholder h3 {
          font-size: 20px;
          color: #1f2937;
          margin-bottom: 8px;
        }

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          gap: 16px;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .dashboard-container {
            padding: 16px;
          }

          .stats-row {
            grid-template-columns: 1fr;
          }

          .performers-row {
            grid-template-columns: 1fr;
          }

          .charts-row {
            grid-template-columns: 1fr;
          }

          .dashboard-header {
            flex-direction: column;
            align-items: stretch;
          }

          .header-right {
            justify-content: stretch;
          }

          .refresh-btn, .add-btn {
            flex: 1;
            justify-content: center;
          }

          .dashboard-tabs {
            overflow-x: auto;
          }

          .tab-btn {
            white-space: nowrap;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;