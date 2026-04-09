// client/src/components/InvestmentChart.js
import React, { useEffect, useRef } from 'react';

const InvestmentChart = ({ investments }) => {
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
            
            const ctx = chartRef.current.getContext('2d');
            const labels = investments.map(inv => inv.name);
            const investmentValues = investments.map(inv => inv.quantity * inv.purchasePrice);
            const currentValues = investments.map(inv => inv.quantity * inv.currentPrice);

            chartInstance.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [
                        { 
                            label: 'Investment Value', 
                            data: investmentValues, 
                            backgroundColor: 'rgba(99, 102, 241, 0.7)',
                            borderRadius: 8
                        },
                        { 
                            label: 'Current Value', 
                            data: currentValues, 
                            backgroundColor: 'rgba(16, 185, 129, 0.7)',
                            borderRadius: 8
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { 
                            callbacks: { 
                                label: (ctx) => `₹${ctx.raw.toLocaleString('en-IN')}` 
                            } 
                        }
                    },
                    scales: { 
                        y: { 
                            ticks: { 
                                callback: (value) => '₹' + (value / 1000).toFixed(0) + 'k' 
                            } 
                        } 
                    }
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
        return <div className="chart-empty"><p>Add investments to see chart</p></div>;
    }

    return <canvas ref={chartRef} style={{ width: '100%', height: '100%' }}></canvas>;
};

export default InvestmentChart;