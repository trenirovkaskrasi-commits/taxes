export const TAX_CONSTANTS = {
  CURRENCY_RATE: 1.95583, // BGN to EUR (Fixed) - Wait, prompt says Currency is EUR. 
  // "Валута: Евро (€). Фиксиран курс за справка: 1.95583 лв."
  // We will work in EUR.
  
  NPR_PERCENTAGE: 0.25, // 25% Recognized Expenses
  
  INSURANCE: {
    MIN_BASE: 550.66,
    MAX_BASE: 2111.64,
    RATE: 0.245, // 24.5% (Pension + Health + DZPO)
  },
  
  TAX: {
    TELK_RELIEF_MONTHLY: 337.45,
    TELK_RELIEF_YEARLY: 4049.43,
    RATE: 0.10, // 10%
  },
  
  VAT_THRESHOLD: 51130,
};

export interface TaxSummary {
  grossIncome: number;
  taxableIncomeBase: number; // After NPR
  insuranceBase: number;
  insuranceAmount: number;
  taxableAmountAfterRelief: number;
  taxAmount: number;
  netIncome: number;
}

export const calculateTax = (grossIncome: number, isTelk: boolean = true, period: 'month' | 'year' = 'month'): TaxSummary => {
  // 1. Recognized Expenses (NPR)
  const nprAmount = grossIncome * TAX_CONSTANTS.NPR_PERCENTAGE;
  const taxableIncomeBase = grossIncome - nprAmount;
  
  // 2. Insurance
  let insuranceBase = 0;
  if (taxableIncomeBase > 0) {
    // Limits are monthly. If yearly, we should multiply limits by 12?
    // Usually self-employed calculate monthly. 
    // If we are doing a yearly summary, strictly speaking we sum up monthly insurance.
    // But for a rough estimation:
    const minBase = period === 'year' ? TAX_CONSTANTS.INSURANCE.MIN_BASE * 12 : TAX_CONSTANTS.INSURANCE.MIN_BASE;
    const maxBase = period === 'year' ? TAX_CONSTANTS.INSURANCE.MAX_BASE * 12 : TAX_CONSTANTS.INSURANCE.MAX_BASE;
    
    insuranceBase = Math.max(minBase, Math.min(taxableIncomeBase, maxBase));
  }
  
  if (grossIncome === 0) {
     return {
        grossIncome: 0,
        taxableIncomeBase: 0,
        insuranceBase: 0,
        insuranceAmount: 0,
        taxableAmountAfterRelief: 0,
        taxAmount: 0,
        netIncome: 0
     };
  }

  const insuranceAmount = insuranceBase * TAX_CONSTANTS.INSURANCE.RATE;
  
  // 3. Tax
  const relief = isTelk ? (period === 'year' ? TAX_CONSTANTS.TAX.TELK_RELIEF_YEARLY : TAX_CONSTANTS.TAX.TELK_RELIEF_MONTHLY) : 0;
  
  let taxableAmountAfterRelief = taxableIncomeBase - insuranceAmount - relief;
  if (taxableAmountAfterRelief < 0) taxableAmountAfterRelief = 0;
  
  const taxAmount = taxableAmountAfterRelief * TAX_CONSTANTS.TAX.RATE;
  
  // 4. Net
  const netIncome = grossIncome - insuranceAmount - taxAmount;
  
  return {
    grossIncome,
    taxableIncomeBase,
    insuranceBase,
    insuranceAmount,
    taxableAmountAfterRelief,
    taxAmount,
    netIncome
  };
};
