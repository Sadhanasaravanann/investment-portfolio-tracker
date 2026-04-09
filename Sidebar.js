// client/src/components/common/Sidebar.js
import React, { useState } from 'react';
import { 
  LayoutDashboard, TrendingUp, PlusCircle, 
  Eye, BarChart3, History, Settings, 
  LogOut, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: TrendingUp, label: 'Investments', path: '/investments' },
    { icon: PlusCircle, label: 'Add Investment', path: '/add', isAction: true },
    { icon: Eye, label: 'Watchlist', path: '/watchlist' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: History, label: 'Transactions', path: '/transactions' },
    { icon: Settings, label: 'Settings', path: '/settings' }
];

const Sidebar = ({ activeTab, setActiveTab }) => {
    const [collapsed, setCollapsed] = useState(false);
    const { logout } = useAuth();

    return (
        <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                {!collapsed && <h2>📈 Portfolio</h2>}
                <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={index}
                            className={`nav-item ${activeTab === item.path ? 'active' : ''} ${item.isAction ? 'action-btn' : ''}`}
                            onClick={() => setActiveTab(item.path)}
                        >
                            <Icon size={20} />
                            {!collapsed && <span>{item.label}</span>}
                        </button>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                <button className="nav-item logout" onClick={logout}>
                    <LogOut size={20} />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;