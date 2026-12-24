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

const AllocationBar = ({ label, amount, total, color, step }) => {
  const percentage = total > 0 ? (amount / total) * 100 : 0;
  
  const stepVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.3,
        duration: 0.5,
      },
    }),
  };

  return (
    <motion.div 
      className="mb-4"
      variants={stepVariants}
      initial="hidden"
      animate="visible"
      custom={step}
    >
      <div className="flex justify-between items-center mb-1 text-sm">
        <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-bold text-slate-900 dark:text-white"><AnimatedCounter value={amount} prefix="$" /></span>
      </div>
      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
        <motion.div
          className={`${color} h-4 rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
};


// --- Main Planner Component ---

export default function RetirementContributionPlanner() {
  const [annualSalary, setAnnualSalary] = useState(110000);
  const [monthlySavings, setMonthlySavings] = useState(1500);
  const [matchPercent, setMatchPercent] = useState(5);

  // --- Constants for Retirement Limits (Illustrative for 2025) ---
  const ROTH_IRA_LIMIT = 7000;
  const FOUROHONEK_LIMIT = 23000;

  const {
    totalAnnualSavings,
    amountForMatch,
    employerMatchAmount,
    rothContribution,
    extra401kContribution,
    total401kContribution,
    totalContribution,
    unallocatedSavings
  } = useMemo(() => {
    const annualSavings = monthlySavings * 12;
    let remainingSavings = annualSavings;

    // Step 1: Calculate amount needed for full 401(k) match
    const neededForMatch = (annualSalary * matchPercent) / 100;
    const contributionForMatch = Math.min(remainingSavings, neededForMatch);
    const matchAmount = contributionForMatch; // Assuming 100% match up to the percentage
    remainingSavings -= contributionForMatch;

    // Step 2: Allocate to Roth IRA up to the limit
    const allocatedToRoth = Math.min(remainingSavings, ROTH_IRA_LIMIT);
    remainingSavings -= allocatedToRoth;
    
    // Step 3: Allocate remaining back to 401(k) up to its limit
    const remaining401kSpace = FOUROHONEK_LIMIT - contributionForMatch;
    const allocatedToExtra401k = Math.min(remainingSavings, remaining401kSpace);
    remainingSavings -= allocatedToExtra401k;
    
    const total401k = contributionForMatch + allocatedToExtra401k;
    const total = total401k + allocatedToRoth;

    return {
      totalAnnualSavings: annualSavings,
      amountForMatch: contributionForMatch,
      employerMatchAmount: matchAmount,
      rothContribution: allocatedToRoth,
      extra401kContribution: allocatedToExtra401k,
      total401kContribution: total401k,
      totalContribution: total,
      unallocatedSavings: remainingSavings,
    };
  }, [annualSalary, monthlySavings, matchPercent]);

  return (
    <div id="retirement-planner" className="w-full max-w-5xl mx-auto p-4 sm:p-6 font-sans bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Optimal Retirement Contribution Plan</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Based on the &quot;Match, Roth, Max&quot; strategy.</p>
      </div>

      {/* --- Input Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 bg-white/50 dark:bg-slate-800/50 rounded-xl mb-8">
        <div>
          <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Annual Salary</label>
          <input type="range" min="40000" max="350000" step="1000" value={annualSalary} onChange={(e) => setAnnualSalary(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
          <div className="text-center mt-2 text-lg font-bold text-slate-900 dark:text-white"><AnimatedCounter value={annualSalary} prefix="$" /></div>
        </div>
        <div>
          <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Monthly Savings Goal</label>
          <input type="range" min="100" max="4000" step="50" value={monthlySavings} onChange={(e) => setMonthlySavings(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
          <div className="text-center mt-2 text-lg font-bold text-slate-900 dark:text-white"><AnimatedCounter value={monthlySavings} prefix="$" /></div>
        </div>
        <div>
          <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Employer Match (up to %)</label>
          <input type="range" min="0" max="10" step="1" value={matchPercent} onChange={(e) => setMatchPercent(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
          <div className="text-center mt-2 text-lg font-bold text-slate-900 dark:text-white"><AnimatedCounter value={matchPercent} suffix="%" /></div>
        </div>
      </div>

      {/* --- Results Section --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side: Allocation Breakdown */}
        <div>
            <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-4">Your Savings Allocation:</h3>
            <div className="p-6 bg-white/50 dark:bg-slate-800/50 rounded-xl">
                <AnimatePresence>
                  {amountForMatch > 0 && <AllocationBar label="Step 1: 401(k) for Full Match" amount={amountForMatch} total={totalAnnualSavings} color="bg-blue-500" step={1} />}
                  {rothContribution > 0 && <AllocationBar label="Step 2: Roth IRA Contribution" amount={rothContribution} total={totalAnnualSavings} color="bg-purple-500" step={2} />}
                  {extra401kContribution > 0 && <AllocationBar label="Step 3: Extra 401(k) Contribution" amount={extra401kContribution} total={totalAnnualSavings} color="bg-sky-500" step={3} />}
                  {unallocatedSavings > 0 && <AllocationBar label="Unallocated Savings" amount={unallocatedSavings} total={totalAnnualSavings} color="bg-slate-400" step={4} />}
                </AnimatePresence>
            </div>
        </div>
        
        {/* Right Side: Summary */}
        <div className="space-y-4">
            <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-4">Annual Summary:</h3>
            <div className="p-6 bg-slate-200/80 dark:bg-slate-800/80 rounded-xl">
                <div className="flex justify-between items-center">
                    <p className="text-base text-slate-600 dark:text-slate-300">Your Total Contribution</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white"><AnimatedCounter value={totalContribution} prefix="$" /></p>
                </div>
            </div>
            <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-xl">
                <div className="flex justify-between items-center">
                    <p className="text-base text-green-800 dark:text-green-300">Employer Match (Free Money!)</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400"><AnimatedCounter value={employerMatchAmount} prefix="$" /></p>
                </div>
            </div>
             <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <div className="flex justify-between items-center">
                    <p className="text-base text-blue-800 dark:text-blue-300">Total Retirement Savings</p>
                    <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400"><AnimatedCounter value={totalContribution + employerMatchAmount} prefix="$" /></p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
