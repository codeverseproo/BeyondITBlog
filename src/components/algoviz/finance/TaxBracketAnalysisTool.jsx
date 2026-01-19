"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";

// --- Reusable Helper Components ---

function AnimatedCounter({ value, prefix = "", suffix = "" }) {
  const [currentValue, setCurrentValue] = useState(value);

  useEffect(() => {
    const controls = animate(currentValue, value, {
      duration: 0.7,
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

const InfoIcon = () => (
    <svg className="h-4 w-4 text-slate-500 inline-block ml-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


// --- Main Tool Component ---

export default function TaxBracketAnalysisTool() {
  const [currentIncome, setCurrentIncome] = useState(90000);
  const [retirementIncome, setRetirementIncome] = useState(70000);
  const [taxScenario, setTaxScenario] = useState("current"); // 'current', 'higher', 'lower'

  const scenarios = {
    current: { rateModifier: 1, label: "Stay the Same" },
    higher: { rateModifier: 1.15, label: "Go Up 15%" },
    lower: { rateModifier: 0.85, label: "Go Down 15%" },
  };

  const baseBrackets = [
    { threshold: 191950, rate: 0.32 },
    { threshold: 100525, rate: 0.24 },
    { threshold: 47150, rate: 0.22 },
    { threshold: 11600, rate: 0.12 },
    { threshold: 0, rate: 0.10 },
  ];

  const getEffectiveTaxRate = (income, brackets) => {
    if (income <= 0) return 0;
    let tax = 0;
    let remainingIncome = income;
    for (const { threshold, rate } of brackets) {
      if (remainingIncome > threshold) {
        tax += (remainingIncome - threshold) * rate;
        remainingIncome = threshold;
      }
    }
    return (tax / income) * 100;
  };
  
  const { payNowCost, payLaterCost, currentRate, futureRate, betterOption } = useMemo(() => {
    const investmentAmount = 10000; // A fixed amount for comparison
    const currentBrackets = baseBrackets;
    
    const futureBrackets = baseBrackets.map(bracket => ({
      ...bracket,
      rate: bracket.rate * scenarios[taxScenario].rateModifier
    }));

    const effectiveCurrentRate = getEffectiveTaxRate(currentIncome, currentBrackets) / 100;
    const effectiveFutureRate = getEffectiveTaxRate(retirementIncome, futureBrackets) / 100;
    
    const nowCost = investmentAmount * effectiveCurrentRate;
    const laterCost = investmentAmount * effectiveFutureRate;

    return {
      payNowCost: nowCost,
      payLaterCost: laterCost,
      currentRate: effectiveCurrentRate * 100,
      futureRate: effectiveFutureRate * 100,
      betterOption: nowCost < laterCost ? 'now' : 'later'
    };
  }, [currentIncome, retirementIncome, taxScenario]);


  const ResultCard = ({ title, accountType, taxCost, effectiveRate, isBetter }) => (
    <motion.div 
      className={`p-6 rounded-2xl border-2 transition-all duration-300 ${isBetter ? 'bg-green-500/10 border-green-500' : 'bg-slate-200/50 dark:bg-slate-800/50 border-transparent'}`}
      animate={{ scale: isBetter ? 1.05 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <p className="font-bold text-lg text-slate-900 dark:text-white">{title}</p>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{accountType}</p>
      <p className="text-4xl font-extrabold text-red-500"><AnimatedCounter value={taxCost} prefix="$" /></p>
      <p className="text-sm text-slate-500">Tax on $10,000 at ~<AnimatedCounter value={effectiveRate} suffix="%" /> effective rate</p>
    </motion.div>
  );

  return (
    <div id="tax-analysis-tool" className="w-full max-w-5xl mx-auto p-4 sm:p-6 font-sans bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Your Future Tax Bracket Simulator</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Is it better to pay taxes now (Roth) or later (Traditional)?</p>
      </div>

      {/* --- Input Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 bg-white/50 dark:bg-slate-800/50 rounded-xl mb-8">
        <div>
          <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Current Annual Income</label>
          <input type="range" min="30000" max="400000" step="1000" value={currentIncome} onChange={(e) => setCurrentIncome(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
          <div className="text-center mt-2 text-lg font-bold text-slate-900 dark:text-white"><AnimatedCounter value={currentIncome} prefix="$" /></div>
        </div>
        <div>
          <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Est. Retirement Income Need</label>
          <input type="range" min="30000" max="250000" step="1000" value={retirementIncome} onChange={(e) => setRetirementIncome(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
          <div className="text-center mt-2 text-lg font-bold text-slate-900 dark:text-white"><AnimatedCounter value={retirementIncome} prefix="$" /></div>
        </div>
      </div>

      {/* --- Scenario Selection --- */}
       <div className="text-center mb-8">
        <p className="font-semibold text-slate-800 dark:text-slate-200 mb-3">I predict future tax rates will...</p>
        <div className="inline-flex rounded-lg shadow-sm bg-white dark:bg-slate-800 p-1">
          {Object.entries(scenarios).map(([key, { label }]) => (
            <button key={key} onClick={() => setTaxScenario(key)} className={`px-4 sm:px-6 py-2 text-sm font-medium rounded-md transition-colors ${taxScenario === key ? 'bg-blue-500 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* --- Results Section --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ResultCard title="Pay Taxes Now" accountType="Roth IRA / Roth 401(k)" taxCost={payNowCost} effectiveRate={currentRate} isBetter={betterOption === 'now'} />
        <ResultCard title="Pay Taxes Later" accountType="Traditional IRA / 401(k)" taxCost={payLaterCost} effectiveRate={futureRate} isBetter={betterOption === 'later'} />
      </div>
      
      {/* --- Verdict --- */}
      <AnimatePresence>
        <motion.div 
          key={betterOption}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-4 text-center bg-yellow-400/10 border border-yellow-500/20 rounded-lg"
        >
          <p className="font-bold text-yellow-800 dark:text-yellow-300">The Verdict:</p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {betterOption === 'now' 
              ? "Based on these numbers, your lower current tax rate makes paying taxes now (Roth) the more cost-effective choice."
              : "Since your estimated future tax rate is lower, deferring taxes until retirement (Traditional) appears to be the better strategy."
            }
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
