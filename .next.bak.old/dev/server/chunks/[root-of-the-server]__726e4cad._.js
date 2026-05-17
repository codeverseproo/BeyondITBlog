module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/src/lib/beehiiv.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"00bcfeaee438ded205d238d65949679d02ef0267bf":"getPublicationStats","401cac569548394927a49917370b20ac11a9911496":"subscribeToNewsletter"},"",""] */ __turbopack_context__.s([
    "getPublicationStats",
    ()=>getPublicationStats,
    "subscribeToNewsletter",
    ()=>subscribeToNewsletter
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-route] (ecmascript)");
;
const BEEHIIV_API_KEY = process.env.BEEHIIV_API_KEY;
const BEEHIIV_PUBLICATION_ID = process.env.BEEHIIV_PUBLICATION_ID;
async function subscribeToNewsletter(email) {
    if (!email || !email.includes("@")) {
        return {
            success: false,
            error: "Please enter a valid email address."
        };
    }
    if (!BEEHIIV_API_KEY || !BEEHIIV_PUBLICATION_ID) {
        return {
            success: false,
            error: "Newsletter service is not configured."
        };
    }
    try {
        const response = await fetch(`https://api.beehiiv.com/v2/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${BEEHIIV_API_KEY}`
            },
            body: JSON.stringify({
                email: email.trim(),
                reactivate_existing: false
            })
        });
        const data = await response.json();
        if (response.ok) {
            return {
                success: true,
                message: "You are in. Check your inbox for the welcome email."
            };
        }
        if (data.errors && Array.isArray(data.errors)) {
            const msg = data.errors.map((e)=>e.message).join(" ");
            return {
                success: false,
                error: msg || "Subscription failed."
            };
        }
        if (data.message) {
            return {
                success: false,
                error: data.message
            };
        }
        return {
            success: false,
            error: "Something went wrong. Please try again."
        };
    } catch (err) {
        return {
            success: false,
            error: "Network error. Please try again."
        };
    }
}
async function getPublicationStats() {
    if (!BEEHIIV_API_KEY || !BEEHIIV_PUBLICATION_ID) {
        return {
            success: false,
            error: "Newsletter service is not configured."
        };
    }
    try {
        const response = await fetch(`https://api.beehiiv.com/v2/publications/${BEEHIIV_PUBLICATION_ID}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${BEEHIIV_API_KEY}`
            }
        });
        const data = await response.json();
        if (response.ok && data.data) {
            return {
                success: true,
                stats: {
                    name: data.data.name,
                    totalSubscribers: data.data.total_subscribers,
                    activeSubscribers: data.data.active_subscribers,
                    created_at: data.data.created_at
                }
            };
        }
        return {
            success: false,
            error: data.message || "Failed to fetch stats."
        };
    } catch (err) {
        return {
            success: false,
            error: "Network error. Please try again."
        };
    }
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    subscribeToNewsletter,
    getPublicationStats
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["registerServerReference"])(subscribeToNewsletter, "401cac569548394927a49917370b20ac11a9911496", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["registerServerReference"])(getPublicationStats, "00bcfeaee438ded205d238d65949679d02ef0267bf", null);
}),
"[project]/src/app/api/newsletter-stats/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/beehiiv.js [app-route] (ecmascript)");
;
async function GET() {
    const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPublicationStats"])();
    if (!result.success) {
        return Response.json({
            success: false,
            error: result.error
        }, {
            status: 500
        });
    }
    return Response.json({
        success: true,
        stats: result.stats,
        cached: false
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__726e4cad._.js.map