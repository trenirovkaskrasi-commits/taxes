import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTransactions, getSettings, saveSettings as dbSaveSettings, initDB, persistStorage } from '../services/db';
import { calculateTax, TaxSummary } from '../utils/tax';

interface Transaction {
  id?: number;
  amount: number;
  description: string;
  date: string;
  createdAt: number;
}

interface Settings {
  name: string;
  eik: string;
  isTelk: boolean;
}

interface AppContextType {
  transactions: Transaction[];
  settings: Settings;
  loading: boolean;
  refreshData: () => Promise<void>;
  updateSettings: (newSettings: Settings) => Promise<void>;
  monthlyStats: TaxSummary;
  yearlyStats: TaxSummary;
  currentMonthTotal: number;
  currentYearTotal: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings>({
    name: '',
    eik: '',
    isTelk: true, // Default as per prompt
  });
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    setLoading(true);
    try {
      const txs = await getTransactions();
      // Sort by date desc
      txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(txs);

      const savedSettings = await getSettings();
      if (savedSettings) {
        setSettings(savedSettings);
      }
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Settings) => {
    await dbSaveSettings(newSettings);
    setSettings(newSettings);
  };

  useEffect(() => {
    initDB().then(() => {
      persistStorage();
      refreshData();
    });
  }, []);

  // Calculate Stats
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const currentYearTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === currentYear;
  });

  const currentMonthTotal = currentMonthTransactions.reduce((sum, t) => sum + t.amount, 0);
  const currentYearTotal = currentYearTransactions.reduce((sum, t) => sum + t.amount, 0);

  const monthlyStats = calculateTax(currentMonthTotal, settings.isTelk, 'month');
  const yearlyStats = calculateTax(currentYearTotal, settings.isTelk, 'year');

  return (
    <AppContext.Provider value={{
      transactions,
      settings,
      loading,
      refreshData,
      updateSettings,
      monthlyStats,
      yearlyStats,
      currentMonthTotal,
      currentYearTotal
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
