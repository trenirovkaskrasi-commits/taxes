import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { formatCurrency, cn } from '../utils/format';
import { TAX_CONSTANTS } from '../utils/tax';

const Dashboard = () => {
  const { monthlyStats, currentYearTotal, loading } = useApp();
  const [view, setView] = useState<'month' | 'year'>('month');

  if (loading) return <div className="p-8 text-center">Зареждане...</div>;

  const data = [
    { name: 'Чист доход', value: monthlyStats.netIncome, color: '#84cc16' }, // Primary Green
    { name: 'Осигуровки', value: monthlyStats.insuranceAmount, color: '#ef4444' }, // Red
    { name: 'Данък', value: monthlyStats.taxAmount, color: '#eab308' }, // Yellow
  ];

  // Filter out zero values for cleaner chart
  const chartData = data.filter(d => d.value > 0);

  // VAT Progress
  const vatPercentage = Math.min((currentYearTotal / TAX_CONSTANTS.VAT_THRESHOLD) * 100, 100);
  const isVatDanger = vatPercentage > 80;

  return (
    <div className="space-y-6 pb-24">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Табло</h1>
        <div className="text-sm text-gray-400">
          {new Date().toLocaleDateString('bg-BG', { month: 'long', year: 'numeric' })}
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs text-text-secondary uppercase">Приход (Месец)</p>
          <p className="text-xl font-bold text-white mt-1">{formatCurrency(monthlyStats.grossIncome)}</p>
        </div>
        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs text-text-secondary uppercase">Чист (Месец)</p>
          <p className="text-xl font-bold text-primary mt-1">{formatCurrency(monthlyStats.netIncome)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-surface p-6 rounded-2xl border border-border">
        <h2 className="text-lg font-semibold mb-4">Разпределение</h2>
        <div className="h-64 w-full">
          {monthlyStats.grossIncome > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  itemStyle={{ color: '#f4f4f5' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-text-secondary">
              Няма данни за този месец
            </div>
          )}
        </div>
      </div>

      {/* VAT Monitor */}
      <div className="bg-surface p-6 rounded-2xl border border-border">
        <div className="flex justify-between items-end mb-2">
          <div>
            <h2 className="text-lg font-semibold">ДДС Праг</h2>
            <p className="text-xs text-text-secondary">Годишен оборот (2026)</p>
          </div>
          <div className="text-right">
            <span className={cn("text-lg font-bold", isVatDanger ? "text-red-500" : "text-white")}>
              {formatCurrency(currentYearTotal)}
            </span>
            <span className="text-xs text-text-secondary block">
              / {formatCurrency(TAX_CONSTANTS.VAT_THRESHOLD)}
            </span>
          </div>
        </div>
        <div className="h-3 w-full bg-black rounded-full overflow-hidden">
          <div 
            className={cn("h-full transition-all duration-500", isVatDanger ? "bg-red-500" : "bg-primary")}
            style={{ width: `${vatPercentage}%` }}
          />
        </div>
        <p className="text-xs text-text-secondary mt-2 text-right">
          {vatPercentage.toFixed(1)}% достигнат
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
