// client/src/components/AllocationChart.js
import React, { useEffect, useRef } from 'react';

const AllocationChart = ({ investments }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        // Destroy existing chart
        if (chartInstance.current) {
            chartInstance.current.destroy();
            chartInstance.current = null;
        }

        if (!investments || investments.length === 0) return;

        const loadChart = async () => {
            const Chart = (await import('chart.js/auto')).default;
            
            const allocation = {};
            investments.forEach(inv => {
                const type = inv.type.replace('_', ' ').toUpperCase();
                allocation[type] = (allocation[type] || 0) + (inv.quantity * inv.currentPrice);
            });

            const ctx = chartRef.current.getContext('2d');
            
            chartInstance.current = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(allocation),
                    datasets: [{ 
                        data: Object.values(allocation), 
                        backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                        borderWidth: 0,
                        hoverOffset: 15
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right' },
                        tooltip: { 
                            callbacks: { 
                                label: (ctx) => `${ctx.label}: ₹${ctx.raw.toLocaleString('en-IN')}` 
                            } 
                        }
                    },
                    cutout: '60%'
                }
            });
        };

        loadChart();

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }
        };
    }, [investments]);

    if (!investments || investments.length === 0) {
        return <div className="chart-empty"><p>Add investments to see allocation</p></div>;
    }

    return <canvas ref={chartRef} style={{ width: '100%', height: '100%' }}></canvas>;
};

export default AllocationChart;