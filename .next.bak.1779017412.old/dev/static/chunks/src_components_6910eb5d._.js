(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/ads/InArticleAd.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>InArticleAd
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function InArticleAd(param) {
    let { index = 0, className = "" } = param;
    _s();
    const adRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [isMobile, setIsMobile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "InArticleAd.useEffect": ()=>{
            const mql = window.matchMedia("(max-width: 767px)");
            setIsMobile(mql.matches);
            const handleResize = {
                "InArticleAd.useEffect.handleResize": (e)=>setIsMobile(e.matches)
            }["InArticleAd.useEffect.handleResize"];
            mql.addEventListener("change", handleResize);
            return ({
                "InArticleAd.useEffect": ()=>mql.removeEventListener("change", handleResize)
            })["InArticleAd.useEffect"];
        }
    }["InArticleAd.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "InArticleAd.useEffect": ()=>{
            if (isMobile === null) return;
            let adSlot;
            const baseSlotId = isMobile ? "div-gpt-ad-1778226176953-0" : "div-gpt-ad-1778226131432-0";
            const slotId = `${baseSlotId}-${index}`;
            const adUnitPath = isMobile ? "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile" : "/22883051288/ca-pub-1469539638475845-tag/In-Article";
            const sizes = isMobile ? [
                'fluid',
                [
                    300,
                    250
                ]
            ] : [
                [
                    300,
                    250
                ],
                'fluid',
                [
                    336,
                    280
                ]
            ];
            if (("TURBOPACK compile-time value", "object") !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-ad-loaded')) {
                adRef.current.setAttribute('data-ad-loaded', 'true');
                window.googletag = window.googletag || {
                    cmd: []
                };
                window.googletag.cmd.push({
                    "InArticleAd.useEffect": ()=>{
                        const existingSlots = window.googletag.pubads().getSlots();
                        const existingSlot = existingSlots.find({
                            "InArticleAd.useEffect.existingSlot": (s)=>s.getSlotElementId() === slotId
                        }["InArticleAd.useEffect.existingSlot"]);
                        if (existingSlot) {
                            window.googletag.destroySlots([
                                existingSlot
                            ]);
                        }
                        adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);
                        if (adSlot) {
                            adSlot.addService(window.googletag.pubads());
                            window.googletag.display(slotId);
                            window.googletag.pubads().refresh([
                                adSlot
                            ]);
                        }
                    }
                }["InArticleAd.useEffect"]);
            }
            return ({
                "InArticleAd.useEffect": ()=>{
                    if (("TURBOPACK compile-time value", "object") !== "undefined" && window.googletag && adSlot) {
                        window.googletag.cmd.push({
                            "InArticleAd.useEffect": ()=>{
                                window.googletag.destroySlots([
                                    adSlot
                                ]);
                            }
                        }["InArticleAd.useEffect"]);
                    }
                }
            })["InArticleAd.useEffect"];
        }
    }["InArticleAd.useEffect"], [
        isMobile,
        index
    ]);
    if (isMobile === null) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: `w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`,
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/src/components/ads/InArticleAd.jsx",
            lineNumber: 59,
            columnNumber: 14
        }, this);
    }
    const baseSlotId = isMobile ? "div-gpt-ad-1778226176953-0" : "div-gpt-ad-1778226131432-0";
    const slotId = `${baseSlotId}-${index}`;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`,
        "aria-hidden": true,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: slotId,
            ref: adRef,
            style: {
                minWidth: "300px",
                minHeight: "250px"
            }
        }, isMobile ? `mob-${index}` : `desk-${index}`, false, {
            fileName: "[project]/src/components/ads/InArticleAd.jsx",
            lineNumber: 67,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/ads/InArticleAd.jsx",
        lineNumber: 66,
        columnNumber: 5
    }, this);
}
_s(InArticleAd, "eF10aMBeiByQcsAW+ZIvbDcbMoo=");
_c = InArticleAd;
var _c;
__turbopack_context__.k.register(_c, "InArticleAd");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ChapterNavigation/ChapterNavigation.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
"use client";
;
;
const ChapterNavigation = (param)=>{
    let { prev, next } = param;
    if (!prev && !next) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-16 mb-8 flex flex-col md:flex-row justify-between items-stretch gap-4 px-4 sm:px-6 lg:px-8",
        children: [
            prev && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: prev.href,
                className: "group flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl p-5 transition-all shadow-md",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm text-gray-500 dark:text-gray-400",
                        children: "Previous Chapter"
                    }, void 0, false, {
                        fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                        lineNumber: 14,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-1 text-lg font-semibold text-gray-900 dark:text-white group-hover:underline",
                        children: [
                            "← ",
                            prev.title
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                        lineNumber: 15,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                lineNumber: 10,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0)),
            next && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: next.href,
                className: "group flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl p-5 transition-all shadow-md text-right",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm text-gray-500 dark:text-gray-400",
                        children: "Next Chapter"
                    }, void 0, false, {
                        fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                        lineNumber: 26,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-1 text-lg font-semibold text-gray-900 dark:text-white group-hover:underline",
                        children: [
                            next.title,
                            " →"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                        lineNumber: 27,
                        columnNumber: 11
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
                lineNumber: 22,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ChapterNavigation/ChapterNavigation.jsx",
        lineNumber: 8,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_c = ChapterNavigation;
const __TURBOPACK__default__export__ = ChapterNavigation;
var _c;
__turbopack_context__.k.register(_c, "ChapterNavigation");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/JsonLd.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
;
const JsonLd = (param)=>{
    let { data } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
        type: "application/ld+json",
        dangerouslySetInnerHTML: {
            __html: JSON.stringify(data)
        }
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/JsonLd.js",
        lineNumber: 5,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_c = JsonLd;
const __TURBOPACK__default__export__ = JsonLd;
var _c;
__turbopack_context__.k.register(_c, "JsonLd");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/MDX/Blockquote.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
;
const Blockquote = (param)=>{
    let { children } = param;
    // Convert children to string to check for keywords
    let textContent = '';
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].Children.forEach(children, (child)=>{
        if (typeof child === 'string') {
            textContent += child;
        } else if (child.props && child.props.children) {
            // Handle nested elements like <p> or <strong>
            if (Array.isArray(child.props.children)) {
                child.props.children.forEach((c)=>{
                    if (typeof c === 'string') textContent += c;
                    else if (c.props && c.props.children) textContent += c.props.children; // deeper nesting if needed
                });
            } else if (typeof child.props.children === 'string') {
                textContent += child.props.children;
            }
        }
    });
    const isWarning = textContent.includes('TL;DR') || textContent.includes('Warning');
    const isError = textContent.includes('Error') || textContent.includes('Fail');
    // Default Style (Blue/Gray)
    let containerClass = "my-8 p-6 bg-slate-50 dark:bg-slate-900/50 border-l-4 border-slate-500 rounded-r-lg shadow-sm";
    let bodyClass = "text-slate-700 dark:text-slate-300";
    let icon = "💡";
    if (isWarning) {
        // Amber Style
        containerClass = "my-8 p-6 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-r-lg shadow-sm";
        bodyClass = "text-amber-900/90 dark:text-amber-100/90";
        icon = "⚡";
    } else if (isError) {
        // Red/Rose Style
        containerClass = "my-8 p-6 bg-rose-50 dark:bg-rose-900/10 border-l-4 border-rose-500 rounded-r-lg shadow-sm";
        bodyClass = "text-rose-900/90 dark:text-rose-100/90";
        icon = "🛑";
    }
    // Explicitly style children to enforce structure even with not-prose
    // [&_p]:mb-2 -> Paragraphs have bottom margin
    // [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2 -> Unordered lists have bullets and margin
    // [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2 -> Ordered lists have numbers and margin
    // [&_li]:mb-1 -> List items have slight spacing
    // [&_strong]:font-bold -> Strong text is bold
    // [&_a]:underline -> Links are underlined
    const structuralClasses = "[&_p]:mb-2 [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2 [&_li]:mb-1 [&_strong]:font-bold [&_a]:underline";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `${containerClass} not-prose text-base leading-relaxed`,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex gap-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "text-2xl select-none pt-1",
                    children: icon
                }, void 0, false, {
                    fileName: "[project]/src/components/MDX/Blockquote.js",
                    lineNumber: 54,
                    columnNumber: 17
                }, ("TURBOPACK compile-time value", void 0)),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: `space-y-1 flex-1 ${bodyClass} ${structuralClasses}`,
                    children: children
                }, void 0, false, {
                    fileName: "[project]/src/components/MDX/Blockquote.js",
                    lineNumber: 55,
                    columnNumber: 17
                }, ("TURBOPACK compile-time value", void 0))
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/MDX/Blockquote.js",
            lineNumber: 53,
            columnNumber: 13
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/src/components/MDX/Blockquote.js",
        lineNumber: 52,
        columnNumber: 9
    }, ("TURBOPACK compile-time value", void 0));
};
_c = Blockquote;
const __TURBOPACK__default__export__ = Blockquote;
var _c;
__turbopack_context__.k.register(_c, "Blockquote");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/CopyCodeButton.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CopyCodeButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function CopyCodeButton() {
    _s();
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const handleCopy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CopyCodeButton.useCallback[handleCopy]": async (e)=>{
            const button = e.currentTarget;
            const wrapper = button.closest('.relative.group');
            const pre = wrapper?.querySelector('pre');
            const code = pre?.innerText || '';
            if (!code) return;
            try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                setTimeout({
                    "CopyCodeButton.useCallback[handleCopy]": ()=>setCopied(false)
                }["CopyCodeButton.useCallback[handleCopy]"], 2000);
            } catch (err) {
                const textArea = document.createElement("textarea");
                textArea.value = code;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    document.execCommand("copy");
                    setCopied(true);
                    setTimeout({
                        "CopyCodeButton.useCallback[handleCopy]": ()=>setCopied(false)
                    }["CopyCodeButton.useCallback[handleCopy]"], 2000);
                } catch (e) {
                // ignore
                }
                document.body.removeChild(textArea);
            }
        }
    }["CopyCodeButton.useCallback[handleCopy]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        onClick: handleCopy,
        "aria-label": copied ? "Copied" : "Copy code",
        className: `
        absolute top-3 right-3
        px-3 py-1.5 rounded-md text-xs font-medium
        transition-all duration-200
        border opacity-0 group-hover:opacity-100 focus:opacity-100
        ${copied ? "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400 opacity-100" : "bg-dark/5 dark:bg-light/10 border-dark/10 dark:border-light/10 text-dark/60 dark:text-light/60 hover:bg-dark/10 dark:hover:bg-light/20 hover:text-dark dark:hover:text-light"}
      `,
        children: copied ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: "flex items-center gap-1.5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                    width: "14",
                    height: "14",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2.5",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: "M20 6 9 17l-5-5"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Blog/CopyCodeButton.js",
                        lineNumber: 57,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Blog/CopyCodeButton.js",
                    lineNumber: 56,
                    columnNumber: 11
                }, this),
                "Copied"
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/Blog/CopyCodeButton.js",
            lineNumber: 55,
            columnNumber: 9
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: "flex items-center gap-1.5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                    width: "14",
                    height: "14",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                            width: "14",
                            height: "14",
                            x: "8",
                            y: "8",
                            rx: "2",
                            ry: "2"
                        }, void 0, false, {
                            fileName: "[project]/src/components/Blog/CopyCodeButton.js",
                            lineNumber: 64,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
                        }, void 0, false, {
                            fileName: "[project]/src/components/Blog/CopyCodeButton.js",
                            lineNumber: 65,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/Blog/CopyCodeButton.js",
                    lineNumber: 63,
                    columnNumber: 11
                }, this),
                "Copy"
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/Blog/CopyCodeButton.js",
            lineNumber: 62,
            columnNumber: 9
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/CopyCodeButton.js",
        lineNumber: 40,
        columnNumber: 5
    }, this);
}
_s(CopyCodeButton, "p/6Yo8FQEJZXv4gOdZmefYkNrGA=");
_c = CopyCodeButton;
var _c;
__turbopack_context__.k.register(_c, "CopyCodeButton");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/MdxContent.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ads$2f$InArticleAd$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ads/InArticleAd.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ChapterNavigation$2f$ChapterNavigation$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ChapterNavigation/ChapterNavigation.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$JsonLd$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Blog/JsonLd.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$MDX$2f$Blockquote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/MDX/Blockquote.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$CopyCodeButton$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Blog/CopyCodeButton.js [app-client] (ecmascript)");
;
;
;
;
var _s = __turbopack_context__.k.signature();
;
;
;
;
;
;
;
const CurrentTaxSavingsCalculator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(_c = ()=>__turbopack_context__.A("[project]/src/components/algoviz/finance/CurrentTaxSavingsCalculator.jsx [app-client] (ecmascript, next/dynamic entry, async loader)"), {
    loadableGenerated: {
        modules: [
            "[project]/src/components/algoviz/finance/CurrentTaxSavingsCalculator.jsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false
});
_c1 = CurrentTaxSavingsCalculator;
const TaxBracketAnalysisTool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(_c2 = ()=>__turbopack_context__.A("[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx [app-client] (ecmascript, next/dynamic entry, async loader)"), {
    loadableGenerated: {
        modules: [
            "[project]/src/components/algoviz/finance/TaxBracketAnalysisTool.jsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false
});
_c3 = TaxBracketAnalysisTool;
const RetirementContributionPlanner = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(_c4 = ()=>__turbopack_context__.A("[project]/src/components/algoviz/finance/RetirementContributionPlanner.jsx [app-client] (ecmascript, next/dynamic entry, async loader)"), {
    loadableGenerated: {
        modules: [
            "[project]/src/components/algoviz/finance/RetirementContributionPlanner.jsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false
});
_c5 = RetirementContributionPlanner;
;
;
const PreWithCopy = (param)=>{
    let { children, ...props } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative group",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                ...props,
                children: children
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/MdxContent.js",
                lineNumber: 20,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$CopyCodeButton$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/Blog/MdxContent.js",
                lineNumber: 23,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Blog/MdxContent.js",
        lineNumber: 19,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_c6 = PreWithCopy;
const sharedComponents = {
    blockquote: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$MDX$2f$Blockquote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    h1: (props)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
            ...props
        }, void 0, false, {
            fileName: "[project]/src/components/Blog/MdxContent.js",
            lineNumber: 30,
            columnNumber: 18
        }, ("TURBOPACK compile-time value", void 0)),
    pre: PreWithCopy,
    Image: (props)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex justify-center",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                ...props,
                sizes: props.sizes || '100vw'
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/MdxContent.js",
                lineNumber: 35,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/src/components/Blog/MdxContent.js",
            lineNumber: 34,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0)),
    img: (props)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: "flex justify-center my-6",
            style: {
                display: 'flex'
            },
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                ...props,
                loading: props.loading || 'lazy',
                decoding: "async",
                className: "rounded-lg shadow-md max-w-full h-auto"
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/MdxContent.js",
                lineNumber: 40,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/src/components/Blog/MdxContent.js",
            lineNumber: 39,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0)),
    AdSlot: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ads$2f$InArticleAd$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    SubscriptionComponent: ()=>null,
    JsonLd: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$JsonLd$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    ChapterNavigation: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ChapterNavigation$2f$ChapterNavigation$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    CurrentTaxSavingsCalculator,
    TaxBracketAnalysisTool,
    RetirementContributionPlanner
};
const useMDXComponent = (code)=>{
    const fn = new Function(code);
    return fn({
        ...__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__
    }).default;
};
const MDXContent = (param)=>{
    let { code, components, ...props } = param;
    _s();
    const Component = useMDXComponent(code);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Component, {
        components: {
            ...sharedComponents,
            ...components
        },
        ...props
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/MdxContent.js",
        lineNumber: 65,
        columnNumber: 10
    }, ("TURBOPACK compile-time value", void 0));
};
_s(MDXContent, "ay+478d+xzeaLqCW1xqT/ZP8GZU=", false, function() {
    return [
        useMDXComponent
    ];
});
_c7 = MDXContent;
const __TURBOPACK__default__export__ = MDXContent;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7;
__turbopack_context__.k.register(_c, "CurrentTaxSavingsCalculator$dynamic");
__turbopack_context__.k.register(_c1, "CurrentTaxSavingsCalculator");
__turbopack_context__.k.register(_c2, "TaxBracketAnalysisTool$dynamic");
__turbopack_context__.k.register(_c3, "TaxBracketAnalysisTool");
__turbopack_context__.k.register(_c4, "RetirementContributionPlanner$dynamic");
__turbopack_context__.k.register(_c5, "RetirementContributionPlanner");
__turbopack_context__.k.register(_c6, "PreWithCopy");
__turbopack_context__.k.register(_c7, "MDXContent");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/AdInjector.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AdInjector
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$client$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react-dom/client.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ads$2f$InArticleAd$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ads/InArticleAd.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function AdInjector(param) {
    let { children } = param;
    _s();
    const contentRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AdInjector.useEffect": ()=>{
            if (!contentRef.current) return;
            const paragraphs = contentRef.current.querySelectorAll("p");
            if (paragraphs.length < 6) return;
            const timer = setTimeout({
                "AdInjector.useEffect.timer": ()=>{
                    const interval = 6;
                    const injectionPoints = [];
                    for(let i = interval; i < paragraphs.length; i += interval){
                        injectionPoints.push(paragraphs[i]);
                    }
                    injectionPoints.slice(0, 2).forEach({
                        "AdInjector.useEffect.timer": (paragraph, index)=>{
                            if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
                                return;
                            }
                            const adContainer = document.createElement("div");
                            adContainer.className = "injected-ad my-8";
                            adContainer.setAttribute("data-ad-index", String(index));
                            adContainer.style.minHeight = "250px";
                            paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
                            const root = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$client$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createRoot"])(adContainer);
                            contentRef.current.roots = contentRef.current.roots || [];
                            contentRef.current.roots.push(root);
                            root.render(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ads$2f$InArticleAd$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                index: index,
                                className: index > 1 ? "my-8" : ""
                            }, void 0, false, {
                                fileName: "[project]/src/components/Blog/AdInjector.jsx",
                                lineNumber: 39,
                                columnNumber: 21
                            }, this));
                        }
                    }["AdInjector.useEffect.timer"]);
                }
            }["AdInjector.useEffect.timer"], 2000);
            return ({
                "AdInjector.useEffect": ()=>{
                    clearTimeout(timer);
                    if (contentRef.current && contentRef.current.roots) {
                        contentRef.current.roots.forEach({
                            "AdInjector.useEffect": (root)=>{
                                setTimeout({
                                    "AdInjector.useEffect": ()=>root.unmount()
                                }["AdInjector.useEffect"], 0);
                            }
                        }["AdInjector.useEffect"]);
                        contentRef.current.roots = [];
                    }
                }
            })["AdInjector.useEffect"];
        }
    }["AdInjector.useEffect"], [
        children
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: contentRef,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/AdInjector.jsx",
        lineNumber: 54,
        columnNumber: 10
    }, this);
}
_s(AdInjector, "4DWJwh4NdgM1uDLuR5KKKiIo21Q=");
_c = AdInjector;
var _c;
__turbopack_context__.k.register(_c, "AdInjector");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/RenderMdx.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$MdxContent$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Blog/MdxContent.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ChapterNavigation$2f$ChapterNavigation$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ChapterNavigation/ChapterNavigation.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$AdInjector$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Blog/AdInjector.jsx [app-client] (ecmascript)");
"use client";
;
;
;
;
;
const mdxComponents = {
    // Add any custom components here
    ChapterNavigation: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ChapterNavigation$2f$ChapterNavigation$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
};
const RenderMdx = (param)=>{
    let { blog } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "col-span-1 lg:col-span-8 font-in prose prose-lg md:prose-xl max-w-[700px] w-full mx-auto leading-relaxed text-dark/80 dark:text-light/80  prose-blockquote:bg-transparent prose-blockquote:p-0 prose-blockquote:pl-6 prose-blockquote:border-l-4 prose-blockquote:border-dark prose-blockquote:font-serif prose-blockquote:italic prose-blockquote:text-dark/70  prose-figure:relative prose-figcaption:mt-2 prose-figcaption:mb-4 prose-figcaption:text-center prose-figcaption:text-sm  prose-li:marker:text-dark/50  dark:prose-invert dark:prose-blockquote:border-light dark:prose-blockquote:text-light/70 dark:prose-li:marker:text-light/50  first-letter:text-5xl sm:first-letter:text-6xl first-letter:font-bold first-letter:mr-2 first-letter:float-left",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$AdInjector$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Blog$2f$MdxContent$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                code: blog.body,
                components: mdxComponents
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/RenderMdx.js",
                lineNumber: 48,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/src/components/Blog/RenderMdx.js",
            lineNumber: 47,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/RenderMdx.js",
        lineNumber: 17,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_c = RenderMdx;
const __TURBOPACK__default__export__ = RenderMdx;
var _c;
__turbopack_context__.k.register(_c, "RenderMdx");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ads/GoogleAdProvider.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>GoogleAdProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$script$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/script.js [app-client] (ecmascript)");
"use client";
;
;
function GoogleAdProvider() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$script$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                id: "gpt-script",
                src: "https://securepubads.g.doubleclick.net/tag/js/gpt.js",
                crossOrigin: "anonymous",
                strategy: "afterInteractive"
            }, void 0, false, {
                fileName: "[project]/src/components/ads/GoogleAdProvider.jsx",
                lineNumber: 7,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$script$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                id: "gpt-init",
                strategy: "afterInteractive",
                dangerouslySetInnerHTML: {
                    __html: `
            window.googletag = window.googletag || {cmd: []};
            googletag.cmd.push(function() {
              // Legitimate Device & OS Targeting
              var ua = navigator.userAgent.toLowerCase();
              var os = 'unknown';
              if (ua.indexOf('mac') !== -1) os = 'mac';
              else if (ua.indexOf('win') !== -1) os = 'windows';
              else if (ua.indexOf('iphone') !== -1 || ua.indexOf('ipad') !== -1) os = 'ios';
              else if (ua.indexOf('android') !== -1) os = 'android';
              
              googletag.pubads().setTargeting('os', os);
              
              // Legitimate Engagement Tracking
              try {
                var pageViews = parseInt(sessionStorage.getItem('page_views') || '0') + 1;
                sessionStorage.setItem('page_views', pageViews);
                
                var engagementLevel = 'low';
                if (pageViews >= 3) engagementLevel = 'medium';
                if (pageViews >= 5) engagementLevel = 'high';
                
                googletag.pubads().setTargeting('engagement', engagementLevel);
              } catch(e) {}
              
              // Content Context
              var path = window.location.pathname;
              var section = path.split('/')[1] || 'home';
              googletag.pubads().setTargeting('section', section);

              googletag.pubads().enableSingleRequest();
              googletag.pubads().collapseEmptyDivs();
              googletag.enableServices();
            });
          `
                }
            }, void 0, false, {
                fileName: "[project]/src/components/ads/GoogleAdProvider.jsx",
                lineNumber: 13,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
_c = GoogleAdProvider;
var _c;
__turbopack_context__.k.register(_c, "GoogleAdProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ads/HeaderAd.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>HeaderAd
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function HeaderAd() {
    _s();
    const adRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [isMobile, setIsMobile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "HeaderAd.useEffect": ()=>{
            const mql = window.matchMedia("(max-width: 767px)");
            setIsMobile(mql.matches);
            const handleResize = {
                "HeaderAd.useEffect.handleResize": (e)=>setIsMobile(e.matches)
            }["HeaderAd.useEffect.handleResize"];
            mql.addEventListener("change", handleResize);
            return ({
                "HeaderAd.useEffect": ()=>mql.removeEventListener("change", handleResize)
            })["HeaderAd.useEffect"];
        }
    }["HeaderAd.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "HeaderAd.useEffect": ()=>{
            if (isMobile === null) return;
            let adSlot;
            const slotId = isMobile ? "div-gpt-ad-1778226017617-0" : "div-gpt-ad-1778226067806-0";
            const adUnitPath = isMobile ? "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall" : "/22883051288/ca-pub-1469539638475845-tag/Header";
            const sizes = isMobile ? [
                [
                    320,
                    100
                ],
                [
                    320,
                    50
                ]
            ] : [
                [
                    970,
                    250
                ],
                [
                    970,
                    90
                ],
                [
                    728,
                    90
                ]
            ];
            if (("TURBOPACK compile-time value", "object") !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-ad-loaded')) {
                adRef.current.setAttribute('data-ad-loaded', 'true');
                window.googletag = window.googletag || {
                    cmd: []
                };
                window.googletag.cmd.push({
                    "HeaderAd.useEffect": ()=>{
                        const existingSlots = window.googletag.pubads().getSlots();
                        const existingSlot = existingSlots.find({
                            "HeaderAd.useEffect.existingSlot": (s)=>s.getSlotElementId() === slotId
                        }["HeaderAd.useEffect.existingSlot"]);
                        if (existingSlot) {
                            window.googletag.destroySlots([
                                existingSlot
                            ]);
                        }
                        adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);
                        if (adSlot) {
                            adSlot.addService(window.googletag.pubads());
                            window.googletag.display(slotId);
                            window.googletag.pubads().refresh([
                                adSlot
                            ]);
                        }
                    }
                }["HeaderAd.useEffect"]);
            }
            return ({
                "HeaderAd.useEffect": ()=>{
                    if (("TURBOPACK compile-time value", "object") !== "undefined" && window.googletag && adSlot) {
                        window.googletag.cmd.push({
                            "HeaderAd.useEffect": ()=>{
                                window.googletag.destroySlots([
                                    adSlot
                                ]);
                            }
                        }["HeaderAd.useEffect"]);
                    }
                }
            })["HeaderAd.useEffect"];
        }
    }["HeaderAd.useEffect"], [
        isMobile
    ]);
    if (isMobile === null) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]",
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/src/components/ads/HeaderAd.jsx",
            lineNumber: 58,
            columnNumber: 14
        }, this);
    }
    const slotId = isMobile ? "div-gpt-ad-1778226017617-0" : "div-gpt-ad-1778226067806-0";
    const minW = isMobile ? "320px" : "728px";
    const minH = isMobile ? "50px" : "90px";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]",
        "aria-hidden": true,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: slotId,
            ref: adRef,
            style: {
                minWidth: minW,
                minHeight: minH
            }
        }, isMobile ? 'mobile' : 'desktop', false, {
            fileName: "[project]/src/components/ads/HeaderAd.jsx",
            lineNumber: 67,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/ads/HeaderAd.jsx",
        lineNumber: 66,
        columnNumber: 5
    }, this);
}
_s(HeaderAd, "eF10aMBeiByQcsAW+ZIvbDcbMoo=");
_c = HeaderAd;
var _c;
__turbopack_context__.k.register(_c, "HeaderAd");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/RelatedPosts.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RelatedPosts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$velite$2f$generated$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/.velite/generated/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$velite$2f$generated$2f$blogs$2e$json__$28$json$29$__$3c$export__default__as__blogs$3e$__ = __turbopack_context__.i("[project]/.velite/generated/blogs.json (json) <export default as blogs>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
"use client";
;
;
;
;
;
;
function getRelatedPosts(currentSlug, currentTags) {
    let count = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 3;
    if (!currentTags || currentTags.length === 0) return [];
    const scored = __TURBOPACK__imported__module__$5b$project$5d2f2e$velite$2f$generated$2f$blogs$2e$json__$28$json$29$__$3c$export__default__as__blogs$3e$__["blogs"].filter((b)=>b.slug !== currentSlug && b.isPublished !== false).map((b)=>{
        const sharedTags = b.tags.filter((t)=>currentTags.includes(t));
        return {
            blog: b,
            score: sharedTags.length
        };
    }).filter((s)=>s.score > 0).sort((a, b)=>{
        if (b.score !== a.score) return b.score - a.score;
        return new Date(b.blog.publishedAt) - new Date(a.blog.publishedAt);
    });
    if (scored.length >= count) {
        return scored.slice(0, count).map((s)=>s.blog);
    }
    // Fallback: fill with recent posts from same tag, then any recent
    const related = scored.map((s)=>s.blog);
    const needed = count - related.length;
    const sameTagRecent = __TURBOPACK__imported__module__$5b$project$5d2f2e$velite$2f$generated$2f$blogs$2e$json__$28$json$29$__$3c$export__default__as__blogs$3e$__["blogs"].filter((b)=>b.slug !== currentSlug && !related.find((r)=>r.slug === b.slug) && b.tags.some((t)=>currentTags.includes(t))).sort((a, b)=>new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, needed);
    related.push(...sameTagRecent);
    if (related.length < count) {
        const stillNeeded = count - related.length;
        const recentAny = __TURBOPACK__imported__module__$5b$project$5d2f2e$velite$2f$generated$2f$blogs$2e$json__$28$json$29$__$3c$export__default__as__blogs$3e$__["blogs"].filter((b)=>b.slug !== currentSlug && !related.find((r)=>r.slug === b.slug)).sort((a, b)=>new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, stillNeeded);
        related.push(...recentAny);
    }
    return related;
}
function RelatedPosts(param) {
    let { currentSlug, currentTags } = param;
    const related = getRelatedPosts(currentSlug, currentTags, 3);
    if (related.length === 0) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "w-full mt-16 pt-12 border-t border-dark/10 dark:border-light/10",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                className: "text-2xl font-bold text-dark dark:text-light mb-8",
                children: "Continue Reading"
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                lineNumber: 66,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
                children: related.map((blog)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                        className: "group flex flex-col bg-light/50 dark:bg-dark/50 border border-dark/10 dark:border-light/10 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: `/blogs/${blog.slug}`,
                                className: "block relative aspect-[16/10] overflow-hidden",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    src: blog.image.src,
                                    alt: blog.title,
                                    fill: true,
                                    className: "object-cover group-hover:scale-105 transition-transform duration-500",
                                    sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                    lineNumber: 76,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                lineNumber: 75,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "p-4 flex flex-col flex-grow",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap gap-2 mb-3",
                                        children: blog.tags.slice(0, 2).map((tag)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs font-medium px-2.5 py-1 rounded-full bg-accent/10 dark:bg-accentDark/10 text-accent dark:text-accentDark",
                                                children: tag
                                            }, tag, false, {
                                                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                                lineNumber: 87,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                        lineNumber: 85,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                        className: "text-base font-semibold text-dark dark:text-light leading-snug mb-2 line-clamp-2 group-hover:text-accent dark:group-hover:text-accentDark transition-colors",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: `/blogs/${blog.slug}`,
                                            children: blog.title
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                            lineNumber: 96,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                        lineNumber: 95,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-muted-foreground dark:text-gray-400 line-clamp-2 mb-3 flex-grow",
                                        children: blog.description
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                        lineNumber: 98,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between text-xs text-muted-foreground dark:text-gray-500 mt-auto",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: blog.readingTime?.text || ""
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                                lineNumber: 102,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: new Date(blog.publishedAt).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric"
                                                })
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                                lineNumber: 103,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                        lineNumber: 101,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                                lineNumber: 84,
                                columnNumber: 13
                            }, this)
                        ]
                    }, blog.slug, true, {
                        fileName: "[project]/src/components/Blog/RelatedPosts.js",
                        lineNumber: 71,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/RelatedPosts.js",
                lineNumber: 69,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Blog/RelatedPosts.js",
        lineNumber: 65,
        columnNumber: 5
    }, this);
}
_c = RelatedPosts;
var _c;
__turbopack_context__.k.register(_c, "RelatedPosts");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Blog/ScrollToTop.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ScrollToTop
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function ScrollToTop() {
    _s();
    const [visible, setVisible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ScrollToTop.useEffect": ()=>{
            const onScroll = {
                "ScrollToTop.useEffect.onScroll": ()=>{
                    setVisible(window.scrollY > 600);
                }
            }["ScrollToTop.useEffect.onScroll"];
            window.addEventListener("scroll", onScroll, {
                passive: true
            });
            return ({
                "ScrollToTop.useEffect": ()=>window.removeEventListener("scroll", onScroll)
            })["ScrollToTop.useEffect"];
        }
    }["ScrollToTop.useEffect"], []);
    const scrollToTop = ()=>{
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        onClick: scrollToTop,
        "aria-label": "Scroll to top",
        className: `
        fixed bottom-6 right-6 z-50
        w-11 h-11 rounded-full
        flex items-center justify-center
        bg-dark dark:bg-light
        text-light dark:text-dark
        shadow-lg hover:shadow-xl
        transition-all duration-300
        hover:scale-110
        ${visible ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"}
      `,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
            xmlns: "http://www.w3.org/2000/svg",
            width: "20",
            height: "20",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2.5",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m18 15-6-6-6 6"
            }, void 0, false, {
                fileName: "[project]/src/components/Blog/ScrollToTop.js",
                lineNumber: 47,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/Blog/ScrollToTop.js",
            lineNumber: 36,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Blog/ScrollToTop.js",
        lineNumber: 21,
        columnNumber: 5
    }, this);
}
_s(ScrollToTop, "cz/DzCD06IMMsoBJ0A1IgCy1P5M=");
_c = ScrollToTop;
var _c;
__turbopack_context__.k.register(_c, "ScrollToTop");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_components_6910eb5d._.js.map