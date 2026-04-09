// client/src/components/analytics/SectorDistribution.js
import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { PieChart } from 'lucide-react';

const SectorDistribution = ({ investments }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        // Calculate sector-wise distribution
        const sectorMap = {};
        investments.forEach(inv => {
            const sector = inv.sector || 'other';
            const value = inv.currentValue;
            sectorMap[sector] = (sectorMap[sector] || 0) + value;
        });

        const sectors = Object.keys(sectorMap);
        const values = Object.values(sectorMap);
        
        const colors = [
            '#6366f1', '#10b981', '#f59e0b', '#ef4444', 
            '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16'
        ];

        const ctx = chartRef.current.getContext('2d');
        chartInstance.current = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: sectors.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
                datasets: [{
                    data: values,
                    backgroundColor: colors.slice(0, sectors.length),
                    borderWidth: 0,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            usePointStyle: true,
                            boxWidth: 10
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ₹${value.toLocaleString('en-IN')} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [investments]);

    return (
        <div className="sector-distribution">
            <div className="card-header">
                <PieChart size={20} />
                <h3>Sector Distribution</h3>
            </div>
            <div className="chart-wrapper">
                <canvas ref={chartRef}></canvas>
            </div>
        </div>
    );
};

export default SectorDistribution;