module.exports = [
"[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"00bcfeaee438ded205d238d65949679d02ef0267bf":"getPublicationStats","401cac569548394927a49917370b20ac11a9911496":"subscribeToNewsletter"},"",""] */ __turbopack_context__.s([
    "getPublicationStats",
    ()=>getPublicationStats,
    "subscribeToNewsletter",
    ()=>subscribeToNewsletter
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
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
                reactivate_existing: false,
                send_welcome_email: true,
                utm_source: "beyondit.blog",
                utm_medium: "website",
                referring_site: "beyondit.blog"
            })
        });
        const data = await response.json().catch(()=>({}));
        if (response.ok) {
            return {
                success: true,
                message: "You are in. Check your inbox for the welcome email."
            };
        }
        if (data.errors && Array.isArray(data.errors)) {
            const msg = data.errors.map((e)=>e.message).join(" ");
            if (msg.toLowerCase().includes("already subscribed")) {
                return {
                    success: true,
                    message: "You are already subscribed!"
                };
            }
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
            error: "Newsletter service not configured"
        };
    }
    try {
        const response = await fetch(`https://api.beehiiv.com/v2/publications/${BEEHIIV_PUBLICATION_ID}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${BEEHIIV_API_KEY}`,
                "Content-Type": "application/json"
            },
            next: {
                revalidate: 60
            }
        });
        const data = await response.json().catch(()=>({}));
        if (response.ok && data.data) {
            return {
                success: true,
                stats: {
                    totalSubscribers: data.data.total_subscribers || 0,
                    activeSubscribers: data.data.active_subscribers || 0,
                    name: data.data.name || "The Signal",
                    description: data.data.description || ""
                }
            };
        }
        return {
            success: false,
            error: "Failed to fetch stats"
        };
    } catch (err) {
        return {
            success: false,
            error: "Network error fetching stats"
        };
    }
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    subscribeToNewsletter,
    getPublicationStats
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(subscribeToNewsletter, "401cac569548394927a49917370b20ac11a9911496", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(getPublicationStats, "00bcfeaee438ded205d238d65949679d02ef0267bf", null);
}),
"[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)");
;
}),
"[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "401cac569548394927a49917370b20ac11a9911496",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["subscribeToNewsletter"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => "[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$beehiiv$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/beehiiv.js [app-rsc] (ecmascript)");
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

/* eslint-disable import/no-extraneous-dependencies */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "registerServerReference", {
    enumerable: true,
    get: function() {
        return _server.registerServerReference;
    }
});
const _server = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)"); //# sourceMappingURL=server-reference.js.map
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

// This function ensures that all the exported values are valid server actions,
// during the runtime. By definition all actions are required to be async
// functions, but here we can only check that they are functions.
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ensureServerEntryExports", {
    enumerable: true,
    get: function() {
        return ensureServerEntryExports;
    }
});
function ensureServerEntryExports(actions) {
    for(let i = 0; i < actions.length; i++){
        const action = actions[i];
        if (typeof action !== 'function') {
            throw Object.defineProperty(new Error(`A "use server" file can only export async functions, found ${typeof action}.\nRead more: https://nextjs.org/docs/messages/invalid-use-server-value`), "__NEXT_ERROR_CODE", {
                value: "E352",
                enumerable: false,
                configurable: true
            });
        }
    }
} //# sourceMappingURL=action-validate.js.map
}),
];

//# sourceMappingURL=_b96a7b36._.js.map