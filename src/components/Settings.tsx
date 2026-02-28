import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { exportData, importData } from '../services/db';
import { Save, Upload, Check, AlertTriangle } from 'lucide-react';

const Settings = () => {
  const { settings, updateSettings, refreshData } = useApp();
  const [name, setName] = useState(settings.name);
  const [eik, setEik] = useState(settings.eik);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    await updateSettings({ ...settings, name, eik });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    const json = await exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fittax_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const json = event.target?.result as string;
      const success = await importData(json);
      if (success) {
        alert('Данните са възстановени успешно!');
        await refreshData();
      } else {
        alert('Грешка при възстановяване на данните.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-24">
      <header>
        <h1 className="text-2xl font-bold text-white">Настройки</h1>
      </header>

      {/* Profile */}
      <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
        <h2 className="text-lg font-semibold">Профил</h2>
        <div>
          <label className="text-xs text-text-secondary uppercase block mb-1">Име</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-black border border-border rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-text-secondary uppercase block mb-1">ЕИК / БУЛСТАТ</label>
          <input
            type="text"
            value={eik}
            onChange={(e) => setEik(e.target.value)}
            className="w-full bg-black border border-border rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none"
          />
        </div>
        
        <div className="flex items-center gap-3 p-3 bg-black/50 rounded-lg border border-border">
          <Check className="text-primary" size={20} />
          <div>
            <p className="text-sm font-medium text-white">ТЕЛК Статус</p>
            <p className="text-xs text-text-secondary">Над 50% (Активно)</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-primary text-black font-bold py-3 rounded-lg hover:bg-primary-hover flex items-center justify-center gap-2"
        >
          {saved ? <Check size={20} /> : <Save size={20} />}
          {saved ? 'Запазено' : 'Запази Промените'}
        </button>
      </div>

      {/* Data Management */}
      <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
        <h2 className="text-lg font-semibold">Данни и Архиви</h2>
        <p className="text-sm text-text-secondary">
          Създайте резервно копие на вашите данни или възстановете от файл.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleExport}
            className="bg-black border border-border text-white py-3 rounded-xl hover:bg-surface-hover flex flex-col items-center justify-center gap-2"
          >
            <Download size={24} className="text-primary" />
            <span className="text-sm">Експорт (JSON)</span>
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-black border border-border text-white py-3 rounded-xl hover:bg-surface-hover flex flex-col items-center justify-center gap-2"
          >
            <Upload size={24} className="text-primary" />
            <span className="text-sm">Импорт</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".json" 
            className="hidden" 
          />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex gap-3">
        <AlertTriangle className="text-yellow-500 shrink-0" />
        <p className="text-xs text-yellow-200">
          Приложението работи офлайн. Данните се съхраняват само на това устройство. 
          Правете редовни архиви!
        </p>
      </div>
    </div>
  );
};

export default Settings;
