// client/src/context/InvestmentContext.js
import React, { createContext, useState, useContext } from 'react';

const InvestmentContext = createContext();

export const useInvestments = () => useContext(InvestmentContext);

export const InvestmentProvider = ({ children }) => {
    const [investments, setInvestments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const refreshInvestments = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <InvestmentContext.Provider value={{
            investments,
            setInvestments,
            loading,
            setLoading,
            refreshKey,
            refreshInvestments
        }}>
            {children}
        </InvestmentContext.Provider>
    );
};