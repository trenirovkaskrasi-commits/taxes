import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface FitTaxDB extends DBSchema {
  transactions: {
    key: number;
    value: {
      id?: number;
      amount: number;
      description: string;
      date: string; // ISO string
      createdAt: number;
    };
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: {
      name: string;
      eik: string;
      isTelk: boolean;
    };
  };
}

const DB_NAME = 'fittax-bg-2026';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<FitTaxDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<FitTaxDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Transactions store
        const txStore = db.createObjectStore('transactions', {
          keyPath: 'id',
          autoIncrement: true,
        });
        txStore.createIndex('by-date', 'date');

        // Settings store
        db.createObjectStore('settings');
      },
    });
  }
  return dbPromise;
};

export const addTransaction = async (amount: number, description: string, date: string) => {
  const db = await initDB();
  return db.add('transactions', {
    amount,
    description,
    date,
    createdAt: Date.now(),
  });
};

export const getTransactions = async () => {
  const db = await initDB();
  return db.getAllFromIndex('transactions', 'by-date');
};

export const deleteTransaction = async (id: number) => {
  const db = await initDB();
  return db.delete('transactions', id);
};

export const getSettings = async () => {
  const db = await initDB();
  return db.get('settings', 'user-profile');
};

export const saveSettings = async (settings: { name: string; eik: string; isTelk: boolean }) => {
  const db = await initDB();
  return db.put('settings', settings, 'user-profile');
};

export const exportData = async () => {
  const db = await initDB();
  const transactions = await db.getAll('transactions');
  const settings = await db.get('settings', 'user-profile');
  
  const data = {
    transactions,
    settings,
    exportDate: new Date().toISOString(),
    version: 1
  };
  
  return JSON.stringify(data);
};

export const importData = async (jsonString: string) => {
  try {
    const data = JSON.parse(jsonString);
    const db = await initDB();
    
    const tx = db.transaction(['transactions', 'settings'], 'readwrite');
    
    // Clear existing
    await tx.objectStore('transactions').clear();
    await tx.objectStore('settings').clear();
    
    // Import settings
    if (data.settings) {
      await tx.objectStore('settings').put(data.settings, 'user-profile');
    }
    
    // Import transactions
    if (Array.isArray(data.transactions)) {
      for (const t of data.transactions) {
        // Ensure we don't keep old IDs to avoid conflicts if autoIncrement logic changes, 
        // but for restore it's usually better to keep them if possible or let DB assign new ones.
        // We will let DB assign new ones to be safe, or use put if we want to preserve.
        // Let's just add them back.
        const { id, ...rest } = t;
        await tx.objectStore('transactions').add(rest);
      }
    }
    
    await tx.done;
    return true;
  } catch (e) {
    console.error('Import failed', e);
    return false;
  }
};

export const persistStorage = async () => {
  if (navigator.storage && navigator.storage.persist) {
    const isPersisted = await navigator.storage.persisted();
    if (!isPersisted) {
      await navigator.storage.persist();
    }
  }
};
