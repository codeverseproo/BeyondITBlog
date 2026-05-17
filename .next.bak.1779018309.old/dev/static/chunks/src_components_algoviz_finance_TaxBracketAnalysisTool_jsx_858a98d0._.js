(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>TaxBracketAnalysisTool
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$animation$2f$animate$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/animation/animate/index.mjs [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
// --- Reusable Helper Components ---
function AnimatedCounter(param) {
    let { value, prefix = "", suffix = "" } = param;
    _s();
    const [currentValue, setCurrentValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(value);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AnimatedCounter.useEffect": ()=>{
            const controls = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$animation$2f$animate$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["animate"])(currentValue, value, {
                duration: 0.7,
                ease: "easeOut",
                onUpdate (latest) {
                    setCurrentValue(Math.round(latest));
                }
            });
            return ({
                "AnimatedCounter.useEffect": ()=>controls.stop()
            })["AnimatedCounter.useEffect"];
        }
    }["AnimatedCounter.useEffect"], [
        value,
        currentValue
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].span, {
        children: [
            prefix,
            currentValue.toLocaleString(),
            suffix
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
        lineNumber: 23,
        columnNumber: 5
    }, this);
}
_s(AnimatedCounter, "j5Oed6X0T7Cge/f5ej9FHv5vSpQ=");
_c = AnimatedCounter;
const InfoIcon = ()=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        className: "h-4 w-4 text-slate-500 inline-block ml-1",
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        strokeWidth: 2,
        stroke: "currentColor",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            strokeLinecap: "round",
            strokeLinejoin: "round",
            d: "M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        }, void 0, false, {
            fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
            lineNumber: 33,
            columnNumber: 9
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
        lineNumber: 32,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
_c1 = InfoIcon;
function TaxBracketAnalysisTool() {
    _s1();
    const [currentIncome, setCurrentIncome] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(90000);
    const [retirementIncome, setRetirementIncome] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(70000);
    const [taxScenario, setTaxScenario] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("current"); // 'current', 'higher', 'lower'
    const scenarios = {
        current: {
            rateModifier: 1,
            label: "Stay the Same"
        },
        higher: {
            rateModifier: 1.15,
            label: "Go Up 15%"
        },
        lower: {
            rateModifier: 0.85,
            label: "Go Down 15%"
        }
    };
    const baseBrackets = [
        {
            threshold: 191950,
            rate: 0.32
        },
        {
            threshold: 100525,
            rate: 0.24
        },
        {
            threshold: 47150,
            rate: 0.22
        },
        {
            threshold: 11600,
            rate: 0.12
        },
        {
            threshold: 0,
            rate: 0.10
        }
    ];
    const getEffectiveTaxRate = (income, brackets)=>{
        if (income <= 0) return 0;
        let tax = 0;
        let remainingIncome = income;
        for (const { threshold, rate } of brackets){
            if (remainingIncome > threshold) {
                tax += (remainingIncome - threshold) * rate;
                remainingIncome = threshold;
            }
        }
        return tax / income * 100;
    };
    const { payNowCost, payLaterCost, currentRate, futureRate, betterOption } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "TaxBracketAnalysisTool.useMemo": ()=>{
            const investmentAmount = 10000; // A fixed amount for comparison
            const currentBrackets = baseBrackets;
            const futureBrackets = baseBrackets.map({
                "TaxBracketAnalysisTool.useMemo.futureBrackets": (bracket)=>({
                        ...bracket,
                        rate: bracket.rate * scenarios[taxScenario].rateModifier
                    })
            }["TaxBracketAnalysisTool.useMemo.futureBrackets"]);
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
        }
    }["TaxBracketAnalysisTool.useMemo"], [
        currentIncome,
        retirementIncome,
        taxScenario
    ]);
    const ResultCard = (param)=>{
        let { title, accountType, taxCost, effectiveRate, isBetter } = param;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            className: `p-6 rounded-2xl border-2 transition-all duration-300 ${isBetter ? 'bg-green-500/10 border-green-500' : 'bg-slate-200/50 dark:bg-slate-800/50 border-transparent'}`,
            animate: {
                scale: isBetter ? 1.05 : 1
            },
            transition: {
                type: 'spring',
                stiffness: 300,
                damping: 20
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "font-bold text-lg text-slate-900 dark:text-white",
                    children: title
                }, void 0, false, {
                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                    lineNumber: 103,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm text-slate-600 dark:text-slate-400 mb-4",
                    children: accountType
                }, void 0, false, {
                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                    lineNumber: 104,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-4xl font-extrabold text-red-500",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AnimatedCounter, {
                        value: taxCost,
                        prefix: "$"
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 105,
                        columnNumber: 59
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                    lineNumber: 105,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm text-slate-500",
                    children: [
                        "Tax on $10,000 at ~",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AnimatedCounter, {
                            value: effectiveRate,
                            suffix: "%"
                        }, void 0, false, {
                            fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                            lineNumber: 106,
                            columnNumber: 64
                        }, this),
                        " effective rate"
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                    lineNumber: 106,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
            lineNumber: 98,
            columnNumber: 5
        }, this);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        id: "tax-analysis-tool",
        className: "w-full max-w-5xl mx-auto p-4 sm:p-6 font-sans bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center mb-8",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white",
                        children: "Your Future Tax Bracket Simulator"
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 113,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-slate-600 dark:text-slate-400 mt-1",
                        children: "Is it better to pay taxes now (Roth) or later (Traditional)?"
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 114,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                lineNumber: 112,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 bg-white/50 dark:bg-slate-800/50 rounded-xl mb-8",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300",
                                children: "Current Annual Income"
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 120,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "range",
                                min: "30000",
                                max: "400000",
                                step: "1000",
                                value: currentIncome,
                                onChange: (e)=>setCurrentIncome(Number(e.target.value)),
                                className: "w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 121,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center mt-2 text-lg font-bold text-slate-900 dark:text-white",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AnimatedCounter, {
                                    value: currentIncome,
                                    prefix: "$"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                    lineNumber: 122,
                                    columnNumber: 94
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 122,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 119,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300",
                                children: "Est. Retirement Income Need"
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 125,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "range",
                                min: "30000",
                                max: "250000",
                                step: "1000",
                                value: retirementIncome,
                                onChange: (e)=>setRetirementIncome(Number(e.target.value)),
                                className: "w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 126,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center mt-2 text-lg font-bold text-slate-900 dark:text-white",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AnimatedCounter, {
                                    value: retirementIncome,
                                    prefix: "$"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                    lineNumber: 127,
                                    columnNumber: 94
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 127,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 124,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                lineNumber: 118,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center mb-8",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "font-semibold text-slate-800 dark:text-slate-200 mb-3",
                        children: "I predict future tax rates will..."
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 133,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "inline-flex rounded-lg shadow-sm bg-white dark:bg-slate-800 p-1",
                        children: Object.entries(scenarios).map((param)=>{
                            let [key, { label }] = param;
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setTaxScenario(key),
                                className: `px-4 sm:px-6 py-2 text-sm font-medium rounded-md transition-colors ${taxScenario === key ? 'bg-blue-500 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`,
                                children: label
                            }, key, false, {
                                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                                lineNumber: 136,
                                columnNumber: 13
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 134,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                lineNumber: 132,
                columnNumber: 8
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 md:grid-cols-2 gap-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ResultCard, {
                        title: "Pay Taxes Now",
                        accountType: "Roth IRA / Roth 401(k)",
                        taxCost: payNowCost,
                        effectiveRate: currentRate,
                        isBetter: betterOption === 'now'
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 145,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ResultCard, {
                        title: "Pay Taxes Later",
                        accountType: "Traditional IRA / 401(k)",
                        taxCost: payLaterCost,
                        effectiveRate: futureRate,
                        isBetter: betterOption === 'later'
                    }, void 0, false, {
                        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                        lineNumber: 146,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                lineNumber: 144,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                    initial: {
                        opacity: 0,
                        y: 10
                    },
                    animate: {
                        opacity: 1,
                        y: 0
                    },
                    className: "mt-8 p-4 text-center bg-yellow-400/10 border border-yellow-500/20 rounded-lg",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "font-bold text-yellow-800 dark:text-yellow-300",
                            children: "The Verdict:"
                        }, void 0, false, {
                            fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                            lineNumber: 157,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-sm text-slate-700 dark:text-slate-300",
                            children: betterOption === 'now' ? "Based on these numbers, your lower current tax rate makes paying taxes now (Roth) the more cost-effective choice." : "Since your estimated future tax rate is lower, deferring taxes until retirement (Traditional) appears to be the better strategy."
                        }, void 0, false, {
                            fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                            lineNumber: 158,
                            columnNumber: 11
                        }, this)
                    ]
                }, betterOption, true, {
                    fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                    lineNumber: 151,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
                lineNumber: 150,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx",
        lineNumber: 111,
        columnNumber: 5
    }, this);
}
_s1(TaxBracketAnalysisTool, "Pt700huLMQsT4Jy8ARzC3nBtg7I=");
_c2 = TaxBracketAnalysisTool;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "AnimatedCounter");
__turbopack_context__.k.register(_c1, "InfoIcon");
__turbopack_context__.k.register(_c2, "TaxBracketAnalysisTool");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_components_algoviz_finance_TaxBracketAnalysisTool_jsx_858a98d0._.js.map