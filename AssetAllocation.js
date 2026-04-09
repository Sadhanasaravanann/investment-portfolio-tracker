// client/src/components/dashboard/AssetAllocation.js
import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { PieChart } from 'lucide-react';

const AssetAllocation = ({ investments }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!investments.length) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Group by type
    const allocation = {};
    investments.forEach(inv => {
      const type = inv.type.replace('_', ' ').toUpperCase();
      const value = inv.quantity * inv.currentPrice;
      allocation[type] = (allocation[type] || 0) + value;
    });

    const labels = Object.keys(allocation);
    const values = Object.values(allocation);
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a', '#06b6d4'];

    const ctx = chartRef.current.getContext('2d');
    chartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: colors.slice(0, labels.length),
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
            labels: { usePointStyle: true, boxWidth: 10 }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = ((context.raw / total) * 100).toFixed(1);
                return `${context.label}: ₹${context.raw.toLocaleString('en-IN')} (${percentage}%)`;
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

  if (!investments.length) {
    return (
      <div className="chart-empty">
        <PieChart size={48} />
        <p>Add investments to see allocation</p>
      </div>
    );
  }

  return (
    <div className="asset-allocation">
      <div className="chart-header">
        <h3>🥧 Asset Allocation</h3>
      </div>
      <div className="chart-wrapper">
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};

export default AssetAllocation;