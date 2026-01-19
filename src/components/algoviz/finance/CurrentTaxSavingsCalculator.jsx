"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";

// --- Helper Components ---

// AnimatedCounter component to animate number changes smoothly
function AnimatedCounter({ value, prefix = "", suffix = "" }) {
  const [currentValue, setCurrentValue] = useState(value);

  useEffect(() => {
    const controls = animate(currentValue, value, {
      duration: 0.5,
      ease: "easeOut",
      onUpdate(latest) {
        setCurrentValue(Math.round(latest));
      }
    });
    
    return () => controls.stop();

  }, [value, currentValue]);

  return (
    <motion.span>
      {prefix}
      {currentValue.toLocaleString()}
      {suffix}
    </motion.span>
  );
}

// --- Main Calculator Component ---

export default function CurrentTaxSavingsCalculator() {
  const [annualSalary, setAnnualSalary] = useState(95000);
  const [contributionPercent, setContributionPercent] = useState(8);

  // Simplified 2025 tax brackets for demonstration purposes
  const taxBrackets = [
    { threshold: 243725, rate: 0.35 },
    { threshold: 191950, rate: 0.32 },
    { threshold: 100525, rate: 0.24 },
    { threshold: 47150, rate: 0.22 },
    { threshold: 11600, rate: 0.12 },
    { threshold: 0, rate: 0.10 },
  ];

  const calculateTax = (income) => {
    let tax = 0;
    let remainingIncome = income;
    for (let i = 0; i < taxBrackets.length; i++) {
      const { threshold, rate } = taxBrackets[i];
      if (remainingIncome > threshold) {
        tax += (remainingIncome - threshold) * rate;
        remainingIncome = threshold;
      }
    }
    return tax;
  };

  const { contributionAmount, taxableIncome, originalTax, newTax, taxSavings } = useMemo(() => {
    const contribution = (annualSalary * contributionPercent) / 100;
    const newTaxableIncome = annualSalary - contribution;

    const originalTaxPayable = calculateTax(annualSalary);
    const newTaxPayable = calculateTax(newTaxableIncome);
    const savings = originalTaxPayable - newTaxPayable;

    return {
      contributionAmount: contribution,
      taxableIncome: newTaxableIncome,
      originalTax: originalTaxPayable,
      newTax: newTaxPayable,
      taxSavings: savings,
    };
  }, [annualSalary, contributionPercent, taxBrackets]);


  const InfoBox = ({ label, value, isSavings = false, isEmphasized = false }) => (
    <div className={`p-4 rounded-lg ${isEmphasized ? 'bg-blue-500/10' : 'bg-slate-200/50 dark:bg-slate-800/50'}`}>
      <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
      <p className={`font-bold text-2xl ${isSavings ? 'text-green-500 dark:text-green-400' : 'text-slate-900 dark:text-white'}`}>
        <AnimatedCounter value={value} prefix="$" />
      </p>
    </div>
  );

  return (
    <div id="tax-savings-calculator" className="w-full max-w-4xl mx-auto p-4 sm:p-6 font-sans bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">401(k) Contribution Tax Savings</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Adjust the sliders to see your potential annual tax savings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Input Controls */}
        <div>
          <label htmlFor="annualSalary" className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">Your Annual Salary</label>
          <input
            type="range"
            id="annualSalary"
            min="30000"
            max="300000"
            step="1000"
            value={annualSalary}
            onChange={(e) => setAnnualSalary(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="text-center mt-2 text-xl font-bold text-slate-900 dark:text-white">
            <AnimatedCounter value={annualSalary} prefix="$"/>
          </div>
        </div>
        <div>
          <label htmlFor="contributionPercent" className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">401(k) Contribution</label>
           <input
            type="range"
            id="contributionPercent"
            min="0"
            max="20"
            step="1"
            value={contributionPercent}
            onChange={(e) => setContributionPercent(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="text-center mt-2 text-xl font-bold text-slate-900 dark:text-white">
            <AnimatedCounter value={contributionPercent} suffix="%"/>
          </div>
        </div>
      </div>

      {/* Results Display */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoBox label="Your 401(k) Contribution" value={contributionAmount} />
            <InfoBox label="New Taxable Income" value={taxableIncome} />
        </div>
        
        <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
            <p className="text-base font-medium text-green-800 dark:text-green-300">Estimated Annual Tax Savings</p>
            <p className="text-4xl sm:text-5xl font-extrabold text-green-600 dark:text-green-400 mt-2">
                <AnimatedCounter value={taxSavings} prefix="$" />
            </p>
            <p className="text-xs text-slate-500 mt-3">*Based on simplified 2025 tax brackets. This is an estimate for illustrative purposes only.</p>
        </div>
      </div>
    </div>
  );
}

