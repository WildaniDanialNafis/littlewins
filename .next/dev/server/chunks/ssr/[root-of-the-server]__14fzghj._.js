module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[project]/components/auth/auth-provider.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/client-api.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function AuthProvider({ children }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [hydrated, setHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let cancelled = false;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clearClientSession"])();
        const timer = window.setTimeout(async ()=>{
            try {
                const response = await fetch("/api/auth/session", {
                    cache: "no-store"
                });
                const payload = await response.json();
                if (!cancelled) setUser(payload.data ?? null);
            } catch  {
                if (!cancelled) setUser(null);
            } finally{
                if (!cancelled) setHydrated(true);
            }
        }, 0);
        return ()=>{
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, []);
    const login = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (username, password, remember = false)=>{
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username.trim(),
                password,
                remember
            })
        });
        const payload = await response.json();
        if (!response.ok || !payload.data) throw new Error(payload.error?.message ?? "Login gagal");
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["invalidateClientReadCache"])();
        setUser(payload.data);
        return payload.data;
    }, []);
    const logout = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                cache: "no-store"
            });
        } finally{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clearClientSession"])();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["invalidateClientReadCache"])();
            setUser(null);
            router.replace("/login");
            router.refresh();
        }
    }, [
        router
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>({
            user,
            hydrated,
            login,
            logout,
            hasRole: (role)=>user?.role === role
        }), [
        hydrated,
        login,
        logout,
        user
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/auth/auth-provider.tsx",
        lineNumber: 78,
        columnNumber: 10
    }, this);
}
function useAuth() {
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
}
}),
"[project]/components/ui/little-mascot.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LittleMascot",
    ()=>LittleMascot
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
;
function LittleMascot(props) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        viewBox: "0 0 120 120",
        role: "img",
        "aria-label": "Maskot LittleWins",
        className: `chibi-mascot ${props.className ?? ""}`,
        ...props,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "60",
                cy: "60",
                r: "56",
                fill: "#F6EEDB"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 12,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M24 70c2-27 15-45 36-45s34 18 36 45c-5 9-18 17-36 17S29 79 24 70Z",
                fill: "#2E8B68"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 13,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M31 67c0-17 12-31 29-31s29 14 29 31c0 11-10 25-29 25S31 78 31 67Z",
                fill: "#FFE5C5"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 14,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M26 64c5-27 18-39 34-39 17 0 30 13 34 39-7-8-15-12-24-12H48c-9 0-16 4-22 12Z",
                fill: "#3D9A78"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 15,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "48",
                cy: "66",
                r: "3.2",
                fill: "#334C42"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 16,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "72",
                cy: "66",
                r: "3.2",
                fill: "#334C42"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 17,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M55 77c3 2.5 7 2.5 10 0",
                fill: "none",
                stroke: "#9D6956",
                strokeWidth: "2.5",
                strokeLinecap: "round"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 18,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "39",
                cy: "74",
                r: "5.2",
                fill: "#F1B5AC",
                opacity: ".7"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 19,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "81",
                cy: "74",
                r: "5.2",
                fill: "#F1B5AC",
                opacity: ".7"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 20,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M38 88c6 7 14 10 22 10s16-3 22-10v13c-6 7-13 11-22 11s-16-4-22-11Z",
                fill: "#F4DDBB"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 21,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M31 43c-5 0-11 5-12 11 5 2 11 1 15-3",
                fill: "#C9A958"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 22,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M89 43c5 0 11 5 12 11-5 2-11 1-15-3",
                fill: "#C9A958"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M60 8l2.4 5.1 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z",
                fill: "#C9A958"
            }, void 0, false, {
                fileName: "[project]/components/ui/little-mascot.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/little-mascot.tsx",
        lineNumber: 5,
        columnNumber: 5
    }, this);
}
}),
"[project]/components/ui/toast.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Toast",
    ()=>Toast,
    "ToastHost",
    ()=>ToastHost
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/info.mjs [app-ssr] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-x.mjs [app-ssr] (ecmascript) <export default as XCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-dom.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/little-mascot.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
const STORAGE_KEY = "littlewins-toast";
const EVENT_NAME = "littlewins:toast";
const iconMap = {
    success: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
        className: "size-4"
    }, void 0, false, {
        fileName: "[project]/components/ui/toast.tsx",
        lineNumber: 25,
        columnNumber: 12
    }, ("TURBOPACK compile-time value", void 0)),
    error: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__["XCircle"], {
        className: "size-4"
    }, void 0, false, {
        fileName: "[project]/components/ui/toast.tsx",
        lineNumber: 26,
        columnNumber: 10
    }, ("TURBOPACK compile-time value", void 0)),
    info: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"], {
        className: "size-4"
    }, void 0, false, {
        fileName: "[project]/components/ui/toast.tsx",
        lineNumber: 27,
        columnNumber: 9
    }, ("TURBOPACK compile-time value", void 0))
};
const styleMap = {
    success: "border-success/20 bg-[var(--lw-paper)] text-success",
    error: "border-danger/20 bg-[var(--lw-paper)] text-danger",
    info: "border-primary/20 bg-[var(--lw-paper)] text-primary"
};
const durationMap = {
    success: 4200,
    error: 6500,
    info: 5200
};
function readPersistedToastSnapshot() {
    try {
        return window.sessionStorage.getItem(STORAGE_KEY);
    } catch  {
        return null;
    }
}
function parsePersistedToast(snapshot) {
    if (!snapshot) return null;
    try {
        const payload = JSON.parse(snapshot);
        if (!payload?.title || !payload?.variant) return null;
        return payload;
    } catch  {
        return null;
    }
}
function persistToast(payload) {
    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch  {
    // Storage may be unavailable in privacy-restricted contexts.
    }
}
function clearPersistedToast() {
    try {
        window.sessionStorage.removeItem(STORAGE_KEY);
    } catch  {
    // Ignore unavailable storage.
    }
    window.dispatchEvent(new Event("littlewins:toast-clear"));
}
function Toast({ open, title, description, variant = "success" }) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!open) return;
        const payload = {
            title,
            description,
            variant
        };
        persistToast(payload);
        window.dispatchEvent(new CustomEvent(EVENT_NAME, {
            detail: payload
        }));
    }, [
        open,
        title,
        description,
        variant
    ]);
    return null;
}
function ToastView({ payload, onClose }) {
    const [paused, setPaused] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const remainingRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(durationMap[payload.variant]);
    const startedAtRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const timerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        remainingRef.current = durationMap[payload.variant];
        startedAtRef.current = null;
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = null;
    }, [
        payload.variant,
        payload.title,
        payload.description
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (paused) return;
        startedAtRef.current = performance.now();
        timerRef.current = window.setTimeout(()=>{
            timerRef.current = null;
            onClose();
        }, remainingRef.current);
        return ()=>{
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
                timerRef.current = null;
            }
            if (startedAtRef.current !== null) {
                remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - startedAtRef.current));
                startedAtRef.current = null;
            }
        };
    }, [
        paused,
        onClose
    ]);
    const isError = payload.variant === "error";
    const duration = durationMap[payload.variant];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "toast-container fixed top-[max(.75rem,var(--safe-top))] z-[9990]",
        onMouseEnter: ()=>setPaused(true),
        onMouseLeave: ()=>setPaused(false),
        onFocusCapture: ()=>setPaused(true),
        onBlurCapture: (event)=>{
            if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: isError ? "alert" : "status",
            "aria-live": isError ? "assertive" : "polite",
            className: `relative flex items-start gap-3 overflow-hidden rounded-[1.25rem] border p-3.5 shadow-[0_20px_48px_-24px_rgba(31,52,44,.32)] ${styleMap[payload.variant]}`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    "aria-hidden": "true",
                    className: "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary/[0.06] ring-1 ring-primary/10 sm:size-11",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["LittleMascot"], {
                        className: "size-full p-0.5"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/toast.tsx",
                        lineNumber: 145,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/ui/toast.tsx",
                    lineNumber: 144,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "min-w-0 flex-1 pt-0.5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    "aria-hidden": "true",
                                    className: "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-current/10",
                                    children: iconMap[payload.variant]
                                }, void 0, false, {
                                    fileName: "[project]/components/ui/toast.tsx",
                                    lineNumber: 149,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "min-w-0 break-words text-sm font-semibold text-foreground",
                                    children: payload.title
                                }, void 0, false, {
                                    fileName: "[project]/components/ui/toast.tsx",
                                    lineNumber: 152,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/ui/toast.tsx",
                            lineNumber: 148,
                            columnNumber: 11
                        }, this),
                        payload.description ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-1 break-words pl-8 text-sm leading-5 text-muted",
                            children: payload.description
                        }, void 0, false, {
                            fileName: "[project]/components/ui/toast.tsx",
                            lineNumber: 154,
                            columnNumber: 34
                        }, this) : null
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/ui/toast.tsx",
                    lineNumber: 147,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    onClick: onClose,
                    className: "grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    "aria-label": "Tutup notifikasi",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                        className: "size-4"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/toast.tsx",
                        lineNumber: 162,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/ui/toast.tsx",
                    lineNumber: 156,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    "aria-hidden": "true",
                    className: "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-current/10",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "toast-progress h-full origin-left bg-current/35",
                        style: {
                            animationDuration: `${duration}ms`,
                            animationPlayState: paused ? "paused" : "running"
                        }
                    }, void 0, false, {
                        fileName: "[project]/components/ui/toast.tsx",
                        lineNumber: 165,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/ui/toast.tsx",
                    lineNumber: 164,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/ui/toast.tsx",
            lineNumber: 139,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/ui/toast.tsx",
        lineNumber: 130,
        columnNumber: 5
    }, this), document.body);
}
function ToastHost() {
    const snapshot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSyncExternalStore"])((onStoreChange)=>{
        window.addEventListener(EVENT_NAME, onStoreChange);
        window.addEventListener("littlewins:toast-clear", onStoreChange);
        window.addEventListener("storage", onStoreChange);
        return ()=>{
            window.removeEventListener(EVENT_NAME, onStoreChange);
            window.removeEventListener("littlewins:toast-clear", onStoreChange);
            window.removeEventListener("storage", onStoreChange);
        };
    }, readPersistedToastSnapshot, ()=>null);
    const payload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>parsePersistedToast(snapshot), [
        snapshot
    ]);
    return payload ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ToastView, {
        payload: payload,
        onClose: clearPersistedToast
    }, void 0, false, {
        fileName: "[project]/components/ui/toast.tsx",
        lineNumber: 194,
        columnNumber: 20
    }, this) : null;
}
}),
"[project]/lib/auth.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authAccounts",
    ()=>authAccounts,
    "clearClientSession",
    ()=>clearClientSession,
    "getClientSession",
    ()=>getClientSession,
    "setClientSession",
    ()=>setClientSession
]);
function getClientSession() {
    return null;
}
function setClientSession(_user) {
    void _user;
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
}
function clearClientSession() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
}
const authAccounts = {
    admin: {
        username: "wildani",
        label: "Wildani Danial Nafis",
        route: "/admin/dashboard"
    },
    teacher: {
        username: "laila",
        label: "Laila Hafidzah",
        route: "/teacher/dashboard"
    },
    student: {
        username: "azka",
        label: "Azka Ghifari Hidayat",
        route: "/student/dashboard"
    }
};
}),
"[project]/lib/client-api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClass",
    ()=>createClass,
    "createProgram",
    ()=>createProgram,
    "createReport",
    ()=>createReport,
    "createStudent",
    ()=>createStudent,
    "createTeacher",
    ()=>createTeacher,
    "deleteClass",
    ()=>deleteClass,
    "deleteProgram",
    ()=>deleteProgram,
    "deleteReport",
    ()=>deleteReport,
    "deleteReportPhoto",
    ()=>deleteReportPhoto,
    "deleteStudent",
    ()=>deleteStudent,
    "deleteTeacher",
    ()=>deleteTeacher,
    "getDashboardSummary",
    ()=>getDashboardSummary,
    "getReportDetail",
    ()=>getReportDetail,
    "invalidateClientReadCache",
    ()=>invalidateClientReadCache,
    "listReportsPage",
    ()=>listReportsPage,
    "loadAll",
    ()=>loadAll,
    "mapClass",
    ()=>mapClass,
    "mapProgram",
    ()=>mapProgram,
    "mapReport",
    ()=>mapReport,
    "mapStudent",
    ()=>mapStudent,
    "mapTeacher",
    ()=>mapTeacher,
    "request",
    ()=>request,
    "searchReports",
    ()=>searchReports,
    "updateClass",
    ()=>updateClass,
    "updateProgram",
    ()=>updateProgram,
    "updateReport",
    ()=>updateReport,
    "updateStudent",
    ()=>updateStudent,
    "updateTeacher",
    ()=>updateTeacher,
    "uploadReportPhoto",
    ()=>uploadReportPhoto
]);
const CACHE_TTL_BY_PREFIX = [
    [
        "/api/bootstrap",
        5_000
    ],
    [
        "/api/dashboard",
        2_000
    ],
    [
        "/api/reports?",
        1_500
    ],
    [
        "/api/classes",
        10_000
    ],
    [
        "/api/programs",
        10_000
    ],
    [
        "/api/students",
        10_000
    ],
    [
        "/api/tutors",
        10_000
    ]
];
const DEFAULT_GET_CACHE_TTL_MS = 2_000;
function cacheTtlFor(path) {
    return CACHE_TTL_BY_PREFIX.find(([prefix])=>path === prefix.slice(0, -1) || path.startsWith(prefix))?.[1] ?? DEFAULT_GET_CACHE_TTL_MS;
}
const getCache = new Map();
const getInFlight = new Map();
let loadAllCached = null;
let cacheGeneration = 0;
function isCacheableGet(init) {
    return (init.method ?? "GET").toUpperCase() === "GET" && !init.signal;
}
function invalidateClientReadCache() {
    cacheGeneration += 1;
    getCache.clear();
    getInFlight.clear();
    loadAllCached = null;
    loadAllInFlight = null;
}
async function request(path, init = {}) {
    const generation = cacheGeneration;
    const cacheable = isCacheableGet(init);
    const cacheKey = path;
    if (cacheable) {
        const now = Date.now();
        const cached = getCache.get(cacheKey);
        if (cached && cached.expiresAt > now) return cached.value;
        if (cached) getCache.delete(cacheKey);
        const inFlight = getInFlight.get(cacheKey);
        if (inFlight) return inFlight;
    }
    const headers = new Headers(init.headers);
    if (!headers.has("Content-Type") && init.body !== undefined) headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
    const timeout = new AbortController();
    const timer = window.setTimeout(()=>timeout.abort(), 15000);
    const signal = init.signal ? AbortSignal.any([
        init.signal,
        timeout.signal
    ]) : timeout.signal;
    const operation = (async ()=>{
        try {
            const response = await fetch(path, {
                ...init,
                headers,
                credentials: "same-origin",
                cache: "no-store",
                signal
            });
            let payload = null;
            try {
                payload = await response.json();
            } catch  {
                payload = null;
            }
            if (!response.ok) {
                const message = payload && "error" in payload ? payload.error?.message : undefined;
                throw new Error(message || `Request failed: ${response.status}`);
            }
            const value = !payload || !("data" in payload) ? undefined : payload.data;
            if (cacheable && generation === cacheGeneration) {
                getCache.set(cacheKey, {
                    value,
                    expiresAt: Date.now() + cacheTtlFor(cacheKey)
                });
            }
            if (!cacheable) invalidateClientReadCache();
            return value;
        } finally{
            window.clearTimeout(timer);
        }
    })();
    if (cacheable) {
        getInFlight.set(cacheKey, operation);
        try {
            return await operation;
        } finally{
            if (getInFlight.get(cacheKey) === operation) getInFlight.delete(cacheKey);
        }
    }
    return operation;
}
const rating = (value)=>{
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(5, Math.max(1, Math.round(n))) : null;
};
const attendanceToUi = {
    present: "Present",
    late: "Late",
    absent: "Absent",
    excused: "Excused"
};
const attendanceToDb = (v)=>({
        Present: "present",
        Late: "late",
        Absent: "absent",
        Excused: "excused"
    })[v];
const mapStudent = (row)=>({
        id: String(row.id),
        name: String(row.full_name ?? ""),
        studentId: String(row.username ?? row.id),
        username: String(row.username ?? ""),
        email: String(row.email ?? ""),
        status: Number(row.is_active) === 0 ? "Inactive" : "Active"
    });
const mapTeacher = (row)=>({
        id: String(row.id),
        name: String(row.full_name ?? ""),
        email: String(row.email ?? ""),
        tutorCode: String(row.username ?? row.id),
        username: String(row.username ?? ""),
        subject: String(row.subject ?? "Tutor"),
        classes: 0,
        status: Number(row.is_active) === 0 ? "Inactive" : "Active"
    });
const mapProgram = (row)=>({
        id: String(row.id),
        name: String(row.name ?? ""),
        description: "",
        active: true
    });
const mapClass = (row)=>({
        id: String(row.id),
        name: String(row.name ?? ""),
        status: row.status === "inactive" ? "inactive" : "active"
    });
function mapReport(row) {
    return {
        id: String(row.id ?? ""),
        studentId: String(row.student_id ?? ""),
        teacherId: String(row.teacher_id ?? ""),
        programId: String(row.program_id ?? ""),
        classId: String(row.class_id ?? ""),
        date: String(row.report_date ?? ""),
        meetingNumber: Number.isSafeInteger(Number(row.meeting_number)) && Number(row.meeting_number) > 0 ? Number(row.meeting_number) : null,
        subject: String(row.subject ?? ""),
        studentName: String(row.student_name ?? ""),
        teacher: String(row.teacher_name ?? ""),
        programName: String(row.program_name ?? ""),
        className: String(row.class_name ?? ""),
        status: String(row.status) === "completed" ? "Published" : "Draft",
        duration: Number(row.duration ?? 0),
        averageScore: row.average_score === null || row.average_score === undefined || !Number.isFinite(Number(row.average_score)) ? null : Number(row.average_score),
        averageRating: row.average_rating === null || row.average_rating === undefined || !Number.isFinite(Number(row.average_rating)) ? null : Number(row.average_rating),
        attendance: attendanceToUi[String(row.attendance ?? "present")] ?? "Present",
        summary: String(row.summary ?? ""),
        homework: String(row.homework ?? ""),
        teacherNote: String(row.teacher_note ?? ""),
        recommendation: String(row.recommendation ?? ""),
        activities: Array.isArray(row.activities) ? row.activities.map((x)=>({
                id: String(x.id),
                title: String(x.activity ?? ""),
                description: "",
                score: x.score === null || x.score === undefined ? null : Number.isFinite(Number(x.score)) ? Number(x.score) : null,
                ratings: {
                    understanding: rating(x.rating_understanding),
                    activity: rating(x.rating_activity),
                    discipline: rating(x.rating_discipline),
                    communication: rating(x.rating_communication)
                },
                materials: Array.isArray(x.materials) ? x.materials.map((m)=>({
                        id: String(m.id),
                        title: String(m.material ?? ""),
                        description: ""
                    })) : []
            })) : [],
        photos: Array.isArray(row.photos) ? row.photos.map((x)=>({
                id: String(x.id),
                src: String(x.photo ?? ""),
                alt: "Dokumentasi sesi"
            })) : []
    };
}
async function listReportsPage(params = {}) {
    const query = new URLSearchParams({
        limit: String(params.limit ?? 50)
    });
    if (params.cursor) query.set("cursor", params.cursor);
    if (params.studentId) query.set("studentId", params.studentId);
    if (params.teacherId) query.set("teacherId", params.teacherId);
    if (params.classId) query.set("classId", params.classId);
    if (params.status) query.set("status", params.status);
    const page = await request(`/api/reports?${query.toString()}`);
    return {
        ...page,
        items: page.items.map(mapReport)
    };
}
async function searchReports(query, signal) {
    const params = new URLSearchParams({
        q: query.trim()
    });
    return (await request(`/api/reports/search?${params.toString()}`, {
        signal
    })).map(mapReport);
}
async function getDashboardSummary(init = {}) {
    return request("/api/dashboard", init);
}
let loadAllInFlight = null;
async function loadAll() {
    if (loadAllInFlight) return loadAllInFlight;
    if (loadAllCached && loadAllCached.expiresAt > Date.now()) return loadAllCached.value;
    const generation = cacheGeneration;
    const operation = request("/api/bootstrap").then((remote)=>{
        const students = Array.isArray(remote?.students) ? remote.students : [];
        const teachers = Array.isArray(remote?.teachers) ? remote.teachers : [];
        const programs = Array.isArray(remote?.programs) ? remote.programs : [];
        const classes = Array.isArray(remote?.classes) ? remote.classes : [];
        const reports = remote?.reports && typeof remote.reports === "object" && Array.isArray(remote.reports.items) ? remote.reports : {
            items: [],
            nextCursor: null
        };
        const result = {
            students: students.map(mapStudent),
            teachers: teachers.map(mapTeacher),
            programs: programs.map(mapProgram),
            classes: classes.map(mapClass),
            reports: reports.items.map(mapReport),
            reportsNextCursor: reports.nextCursor ?? null,
            dashboard: remote?.dashboard ?? {
                students: 0,
                teachers: 0,
                classes: 0,
                reports: 0,
                completed_reports: 0,
                average_score: null
            }
        };
        if (generation === cacheGeneration) {
            loadAllCached = {
                value: result,
                expiresAt: Date.now() + cacheTtlFor("/api/bootstrap")
            };
        }
        return result;
    }).finally(()=>{
        if (loadAllInFlight === operation) loadAllInFlight = null;
    });
    loadAllInFlight = operation;
    return operation;
}
async function getReportDetail(id) {
    const data = await request(`/api/reports/${id}`);
    return mapReport({
        ...data.report ?? {},
        activities: data.activities,
        materials: data.materials,
        photos: data.photos
    });
}
async function createStudent(student) {
    return mapStudent(await request("/api/students", {
        method: "POST",
        body: JSON.stringify({
            name: student.name,
            username: student.username,
            password: student.accountPassword,
            isActive: student.status !== "Inactive"
        })
    }));
}
async function updateStudent(id, student) {
    return mapStudent(await request(`/api/students/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            name: student.name,
            username: student.username,
            password: student.accountPassword,
            isActive: student.status !== "Inactive"
        })
    }));
}
async function deleteStudent(id) {
    await request(`/api/students/${id}`, {
        method: "DELETE"
    });
}
async function createTeacher(teacher) {
    return mapTeacher(await request("/api/tutors", {
        method: "POST",
        body: JSON.stringify({
            name: teacher.name,
            username: teacher.username,
            password: teacher.accountPassword,
            isActive: teacher.status !== "Inactive"
        })
    }));
}
async function updateTeacher(id, teacher) {
    return mapTeacher(await request(`/api/tutors/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            name: teacher.name,
            username: teacher.username,
            password: teacher.accountPassword,
            isActive: teacher.status !== "Inactive"
        })
    }));
}
async function deleteTeacher(id) {
    await request(`/api/tutors/${id}`, {
        method: "DELETE"
    });
}
async function createClass(c) {
    return mapClass(await request("/api/classes", {
        method: "POST",
        body: JSON.stringify({
            name: c.name
        })
    }));
}
async function updateClass(id, c) {
    return mapClass(await request(`/api/classes/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            name: c.name
        })
    }));
}
async function deleteClass(id) {
    await request(`/api/classes/${id}`, {
        method: "DELETE"
    });
}
async function createProgram(p) {
    return mapProgram(await request("/api/programs", {
        method: "POST",
        body: JSON.stringify({
            name: p.name
        })
    }));
}
async function updateProgram(id, p) {
    return mapProgram(await request(`/api/programs/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            name: p.name
        })
    }));
}
async function deleteProgram(id) {
    await request(`/api/programs/${id}`, {
        method: "DELETE"
    });
}
async function createReport(report) {
    const data = await request("/api/reports", {
        method: "POST",
        body: JSON.stringify({
            studentId: Number(report.studentId),
            teacherId: Number(report.teacherId),
            classId: Number(report.classId),
            programId: Number(report.programId),
            subject: report.subject,
            reportDate: report.date,
            meetingNumber: report.meetingNumber,
            duration: report.duration,
            attendance: attendanceToDb(report.attendance),
            homework: report.homework,
            teacherNote: report.teacherNote,
            recommendation: report.recommendation,
            summary: report.summary,
            status: report.status === "Published" ? "completed" : "draft",
            activities: report.activities.map((x)=>({
                    title: x.title,
                    score: x.score,
                    ratings: x.ratings,
                    materials: x.materials.map((m)=>({
                            title: m.title
                        }))
                }))
        })
    });
    return mapReport({
        ...data.report ?? {},
        activities: data.activities,
        materials: data.materials,
        photos: data.photos
    });
}
async function updateReport(id, report) {
    const data = await request(`/api/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            studentId: Number(report.studentId),
            teacherId: Number(report.teacherId),
            classId: Number(report.classId),
            programId: Number(report.programId),
            subject: report.subject,
            reportDate: report.date,
            meetingNumber: report.meetingNumber,
            duration: report.duration,
            attendance: attendanceToDb(report.attendance),
            homework: report.homework,
            teacherNote: report.teacherNote,
            recommendation: report.recommendation,
            summary: report.summary,
            status: report.status === "Published" ? "completed" : "draft",
            activities: report.activities.map((x)=>({
                    title: x.title,
                    score: x.score,
                    ratings: x.ratings,
                    materials: x.materials.map((m)=>({
                            title: m.title
                        }))
                }))
        })
    });
    return mapReport({
        ...data.report ?? {},
        activities: data.activities,
        materials: data.materials,
        photos: data.photos
    });
}
async function deleteReport(id) {
    await request(`/api/reports/${id}`, {
        method: "DELETE"
    });
}
async function deleteReportPhoto(reportId, photoId) {
    await request(`/api/reports/${reportId}/photos/${photoId}`, {
        method: "DELETE"
    });
}
async function uploadReportPhoto(reportId, photo) {
    if (!photo.src.startsWith("data:")) return;
    await request(`/api/reports/${reportId}/photos`, {
        method: "POST",
        body: JSON.stringify({
            dataUrl: photo.src,
            mimeType: photo.src.slice(5, photo.src.indexOf(";")),
            fileName: photo.alt
        })
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__14fzghj._.js.map