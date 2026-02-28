import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { addTransaction, deleteTransaction } from '../services/db';
import { formatCurrency, formatDate } from '../utils/format';
import { Trash2, Plus, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const QUICK_AMOUNTS = [
  { label: 'Тренировка', value: 15 },
  { label: 'Карта x8', value: 100 },
  { label: 'Карта x10', value: 125 },
  { label: 'Карта x12', value: 150 },
  { label: 'Карта x16', value: 200 },
  { label: 'Карта x20', value: 250 },
];

const Income = () => {
  const { transactions, refreshData } = useApp();
  const [customAmount, setCustomAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdd = async (amount: number, desc: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    try {
      await addTransaction(amount, desc, new Date().toISOString());
      await refreshData();
      setCustomAmount('');
      setDescription('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Сигурни ли сте, че искате да изтриете този запис?')) {
      await deleteTransaction(id);
      await refreshData();
    }
  };

  const recentTransactions = transactions.slice(0, 10);

  return (
    <div className="space-y-6 pb-24">
      <header>
        <h1 className="text-2xl font-bold text-white">Нов Приход</h1>
      </header>

      {/* Quick Add Grid */}
      <div className="grid grid-cols-2 gap-3">
        {QUICK_AMOUNTS.map((item) => (
          <button
            key={item.label}
            onClick={() => handleAdd(item.value, item.label)}
            disabled={isSubmitting}
            className="bg-surface hover:bg-surface-hover border border-border active:scale-95 transition-all p-4 rounded-xl flex flex-col items-center justify-center gap-1"
          >
            <span className="text-sm text-text-secondary">{item.label}</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(item.value)}</span>
          </button>
        ))}
      </div>

      {/* Custom Amount */}
      <div className="bg-surface p-4 rounded-xl border border-border space-y-4">
        <h3 className="text-sm font-medium text-text-secondary uppercase">Друга сума</h3>
        <div className="flex gap-2">
          <input
            type="number"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="0.00"
            className="flex-1 bg-black border border-border rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none text-lg"
          />
        </div>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Описание (опционално)"
          className="w-full bg-black border border-border rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none"
        />
        <button
          onClick={() => {
            const val = parseFloat(customAmount);
            if (val > 0) handleAdd(val, description || 'Друг приход');
          }}
          disabled={!customAmount || parseFloat(customAmount) <= 0 || isSubmitting}
          className="w-full bg-primary text-black font-bold py-3 rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          Добави
        </button>
      </div>

      {/* Recent Transactions */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Последни транзакции</h3>
        <div className="space-y-3">
          <AnimatePresence>
            {recentTransactions.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-surface p-4 rounded-xl border border-border flex justify-between items-center"
              >
                <div>
                  <p className="font-medium text-white">{t.description}</p>
                  <p className="text-xs text-text-secondary">{formatDate(t.date)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-primary">{formatCurrency(t.amount)}</span>
                  <button 
                    onClick={() => t.id && handleDelete(t.id)}
                    className="text-text-secondary hover:text-red-500 transition-colors p-2"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {recentTransactions.length === 0 && (
            <div className="text-center text-text-secondary py-8 bg-surface rounded-xl border border-dashed border-border">
              <AlertCircle className="mx-auto mb-2 opacity-50" />
              Няма скорошни транзакции
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Income;
