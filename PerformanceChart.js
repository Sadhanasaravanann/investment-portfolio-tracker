// client/src/components/dashboard/PerformanceChart.js
import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { TrendingUp } from 'lucide-react';

const PerformanceChart = ({ investments }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!investments.length) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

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
            borderColor: 'rgb(99, 102, 241)',
            borderWidth: 2,
            borderRadius: 8
          },
          {
            label: 'Current Value',
            data: currentValues,
            backgroundColor: 'rgba(16, 185, 129, 0.7)',
            borderColor: 'rgb(16, 185, 129)',
            borderWidth: 2,
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, boxWidth: 10 }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.dataset.label}: ₹${context.raw.toLocaleString('en-IN')}`;
              }
            }
          }
        },
        scales: {
          y: {
            ticks: {
              callback: function(value) {
                return '₹' + (value / 1000).toFixed(0) + 'k';
              }
            }
          }
        }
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
        <TrendingUp size={48} />
        <p>Add investments to see performance chart</p>
      </div>
    );
  }

  return (
    <div className="performance-chart">
      <div className="chart-header">
        <h3>📊 Investment Performance</h3>
      </div>
      <div className="chart-wrapper">
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};

export default PerformanceChart;