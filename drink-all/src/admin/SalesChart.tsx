import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

interface Props {
  data: { date: string; amount: number }[];
}

const SalesChart: React.FC<Props> = ({ data }) => {
  const labels = data.slice().sort((a,b) => a.date.localeCompare(b.date)).map(d => d.date);
  const amounts = data.slice().sort((a,b) => a.date.localeCompare(b.date)).map(d => d.amount);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Sales',
        data: amounts,
        backgroundColor: 'rgba(34,197,94,0.6)',
        borderColor: 'rgba(16,185,129,0.9)',
        borderWidth: 1,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false },
      title: { display: false }
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        ticks: {
          callback: function(value: any) { try { return Number(value).toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `\u20b1${Number(value).toFixed(2)}`; } }
        }
      }
    }
  };

  return (
    <div style={{ height: 320, width: '100%' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default SalesChart;
