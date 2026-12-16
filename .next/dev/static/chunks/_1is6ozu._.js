(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/admin/use-unsaved-changes.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "UnsavedChangesProvider",
    ()=>UnsavedChangesProvider,
    "useNavigationGuard",
    ()=>useNavigationGuard,
    "useUnsavedChanges",
    ()=>useUnsavedChanges
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$confirm$2d$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/confirm-dialog.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
"use client";
;
;
;
const UnsavedChangesContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function UnsavedChangesProvider({ children }) {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [isDirty, setDirty] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [pendingHref, setPendingHref] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pendingCallback, setPendingCallback] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(undefined);
    const requestNavigation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "UnsavedChangesProvider.useCallback[requestNavigation]": (href, onNavigate)=>{
            if (!isDirty) {
                onNavigate?.();
                router.push(href);
                return;
            }
            setPendingHref(href);
            setPendingCallback({
                "UnsavedChangesProvider.useCallback[requestNavigation]": ()=>onNavigate
            }["UnsavedChangesProvider.useCallback[requestNavigation]"]);
        }
    }["UnsavedChangesProvider.useCallback[requestNavigation]"], [
        isDirty,
        router
    ]);
    const handleConfirm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "UnsavedChangesProvider.useCallback[handleConfirm]": ()=>{
            if (!pendingHref) {
                return;
            }
            const href = pendingHref;
            const callback = pendingCallback;
            setPendingHref(null);
            setPendingCallback(undefined);
            setDirty(false);
            callback?.();
            router.push(href);
        }
    }["UnsavedChangesProvider.useCallback[handleConfirm]"], [
        pendingHref,
        pendingCallback,
        router
    ]);
    const handleCancel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "UnsavedChangesProvider.useCallback[handleCancel]": ()=>{
            setPendingHref(null);
            setPendingCallback(undefined);
        }
    }["UnsavedChangesProvider.useCallback[handleCancel]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "UnsavedChangesProvider.useEffect": ()=>{
            if (!isDirty) {
                return;
            }
            function handleBeforeUnload(event) {
                event.preventDefault();
                event.returnValue = "";
            }
            window.addEventListener("beforeunload", handleBeforeUnload);
            return ({
                "UnsavedChangesProvider.useEffect": ()=>{
                    window.removeEventListener("beforeunload", handleBeforeUnload);
                }
            })["UnsavedChangesProvider.useEffect"];
        }
    }["UnsavedChangesProvider.useEffect"], [
        isDirty
    ]);
    const contextValue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "UnsavedChangesProvider.useMemo[contextValue]": ()=>({
                isDirty,
                setDirty,
                requestNavigation
            })
    }["UnsavedChangesProvider.useMemo[contextValue]"], [
        isDirty,
        requestNavigation
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(UnsavedChangesContext.Provider, {
        value: contextValue,
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$confirm$2d$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ConfirmDialog"], {
                open: pendingHref !== null,
                title: "Tinggalkan halaman?",
                description: "Perubahan yang belum disimpan akan hilang.",
                confirmLabel: "Tinggalkan",
                cancelLabel: "Tetap di sini",
                destructive: true,
                onConfirm: handleConfirm,
                onCancel: handleCancel
            }, void 0, false, {
                fileName: "[project]/components/admin/use-unsaved-changes.tsx",
                lineNumber: 108,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/admin/use-unsaved-changes.tsx",
        lineNumber: 105,
        columnNumber: 5
    }, this);
}
_s(UnsavedChangesProvider, "ckBD9arrQY/8uSmzcb147HoNfWw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = UnsavedChangesProvider;
function useUnsavedChanges(isDirty) {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(UnsavedChangesContext);
    const setDirty = context?.setDirty;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useUnsavedChanges.useEffect": ()=>{
            if (!setDirty) {
                return;
            }
            setDirty(isDirty);
            return ({
                "useUnsavedChanges.useEffect": ()=>{
                    setDirty(false);
                }
            })["useUnsavedChanges.useEffect"];
        }
    }["useUnsavedChanges.useEffect"], [
        setDirty,
        isDirty
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useUnsavedChanges.useEffect": ()=>{
            if (context) {
                return;
            }
            if (!isDirty) {
                return;
            }
            function handleBeforeUnload(event) {
                event.preventDefault();
                event.returnValue = "";
            }
            window.addEventListener("beforeunload", handleBeforeUnload);
            return ({
                "useUnsavedChanges.useEffect": ()=>{
                    window.removeEventListener("beforeunload", handleBeforeUnload);
                }
            })["useUnsavedChanges.useEffect"];
        }
    }["useUnsavedChanges.useEffect"], [
        context,
        isDirty
    ]);
}
_s1(useUnsavedChanges, "LH+0QL25+reXST9pi8Nhe127lCg=");
function useNavigationGuard() {
    _s2();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(UnsavedChangesContext);
    if (!context) {
        throw new Error("useNavigationGuard must be used inside UnsavedChangesProvider.");
    }
    return context;
}
_s2(useNavigationGuard, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "UnsavedChangesProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/auth/auth-guard.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthGuard",
    ()=>AuthGuard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$loading$2d$state$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/loading-state.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/auth/auth-provider.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const fallbackByRole = {
    admin: "/admin/dashboard",
    teacher: "/teacher/dashboard",
    student: "/student/dashboard"
};
function AuthGuard({ role, children }) {
    _s();
    const { user, hydrated } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthGuard.useEffect": ()=>{
            if (!hydrated) return;
            if (!user) {
                router.replace(`/login?next=${encodeURIComponent(pathname)}`);
                return;
            }
            if (user.role !== role) router.replace(fallbackByRole[user.role]);
        }
    }["AuthGuard.useEffect"], [
        hydrated,
        pathname,
        role,
        router,
        user
    ]);
    if (!hydrated || !user || user.role !== role) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "min-h-svh bg-background px-4 py-6 sm:px-6",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mx-auto flex min-h-[calc(100svh-3rem)] w-full max-w-3xl items-center justify-center",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$loading$2d$state$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LoadingState"], {
                    rows: 2
                }, void 0, false, {
                    fileName: "[project]/components/auth/auth-guard.tsx",
                    lineNumber: 31,
                    columnNumber: 173
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/auth/auth-guard.tsx",
                lineNumber: 31,
                columnNumber: 72
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/auth/auth-guard.tsx",
            lineNumber: 31,
            columnNumber: 12
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: children
    }, void 0, false, {
        fileName: "[project]/components/auth/auth-guard.tsx",
        lineNumber: 34,
        columnNumber: 10
    }, this);
}
_s(AuthGuard, "WDX82BRf4INZcCEizTaMyx5bvXw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c = AuthGuard;
var _c;
__turbopack_context__.k.register(_c, "AuthGuard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/simulation/simulation-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SimulationProvider",
    ()=>SimulationProvider,
    "useSimulation",
    ()=>useSimulation
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/auth/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/client-api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
function clampRating(value) {
    if (value === null || value === undefined || value === "") return null;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return null;
    return Math.min(5, Math.max(1, Math.round(numericValue)));
}
function createPersistedReportWarning(message, persistedReport) {
    const warning = new Error(message);
    warning.persistedReport = persistedReport;
    return warning;
}
function normalizeReport(report) {
    const duration = Number(report.duration);
    return {
        ...report,
        studentId: String(report.studentId ?? ""),
        teacherId: String(report.teacherId ?? ""),
        programId: String(report.programId ?? ""),
        classId: String(report.classId ?? ""),
        status: report.status === "Draft" ? "Draft" : "Published",
        duration: Number.isFinite(duration) ? Math.max(1, Math.round(duration)) : 60,
        activities: Array.isArray(report.activities) ? report.activities.map((item)=>({
                ...item,
                score: item.score == null ? null : Math.min(100, Math.max(0, Number(item.score))),
                ratings: {
                    understanding: clampRating(item.ratings?.understanding),
                    activity: clampRating(item.ratings?.activity),
                    discipline: clampRating(item.ratings?.discipline),
                    communication: clampRating(item.ratings?.communication)
                },
                materials: Array.isArray(item.materials) ? item.materials.map((material)=>({
                        ...material,
                        title: String(material.title ?? "")
                    })) : []
            })) : [],
        photos: Array.isArray(report.photos) ? report.photos.filter((photo)=>typeof photo?.src === "string" && photo.src.length > 0) : [],
        summary: report.summary ?? "",
        homework: report.homework ?? "",
        teacherNote: report.teacherNote ?? "",
        recommendation: report.recommendation ?? ""
    };
}
async function runBounded(items, worker, concurrency = 3) {
    if (!items.length) return;
    let nextIndex = 0;
    const runners = Array.from({
        length: Math.min(concurrency, items.length)
    }, async ()=>{
        while(true){
            const index = nextIndex++;
            if (index >= items.length) return;
            await worker(items[index]);
        }
    });
    await Promise.all(runners);
}
const defaultProfiles = {
    admin: {
        name: "Wildani Danial Nafis",
        email: "",
        phone: ""
    },
    teacher: {
        name: "Laila Hafidzah",
        email: "",
        phone: ""
    },
    student: {
        name: "Azka Ghifari Hidayat",
        email: "",
        phone: ""
    }
};
const defaultSettings = {
    notifications: true,
    emailNotifications: true,
    language: "id",
    meetingStartDate: ""
};
const SimulationContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function SimulationProvider({ children }) {
    _s();
    const { user, hydrated: authHydrated } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        reports: [],
        students: [],
        programs: [],
        teachers: [],
        classes: [],
        profiles: defaultProfiles,
        settings: defaultSettings,
        dashboard: null,
        reportsNextCursor: null
    });
    const [hydrated, setHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [storageError, setStorageError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const refreshFromApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[refreshFromApi]": async ()=>{
            if (!user) return;
            const remote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadAll"])();
            setState({
                "SimulationProvider.useCallback[refreshFromApi]": (current)=>({
                        ...current,
                        ...remote,
                        reports: remote.reports.map(normalizeReport),
                        dashboard: remote.dashboard,
                        reportsNextCursor: remote.reportsNextCursor
                    })
            }["SimulationProvider.useCallback[refreshFromApi]"]);
            setStorageError(false);
        }
    }["SimulationProvider.useCallback[refreshFromApi]"], [
        user
    ]);
    const refreshDashboard = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[refreshDashboard]": async ()=>{
            if (!user) return;
            const dashboard = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDashboardSummary"])();
            setState({
                "SimulationProvider.useCallback[refreshDashboard]": (current)=>({
                        ...current,
                        dashboard
                    })
            }["SimulationProvider.useCallback[refreshDashboard]"]);
        }
    }["SimulationProvider.useCallback[refreshDashboard]"], [
        user
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SimulationProvider.useEffect": ()=>{
            if (!authHydrated || !user) {
                const timer = window.setTimeout({
                    "SimulationProvider.useEffect.timer": ()=>{
                        setState({
                            "SimulationProvider.useEffect.timer": (current)=>({
                                    ...current,
                                    reports: [],
                                    students: [],
                                    teachers: [],
                                    classes: [],
                                    programs: [],
                                    dashboard: null,
                                    reportsNextCursor: null
                                })
                        }["SimulationProvider.useEffect.timer"]);
                        setHydrated(authHydrated);
                    }
                }["SimulationProvider.useEffect.timer"], 0);
                return ({
                    "SimulationProvider.useEffect": ()=>window.clearTimeout(timer)
                })["SimulationProvider.useEffect"];
            }
            let cancelled = false;
            let meetingStartDate = "";
            try {
                meetingStartDate = window.localStorage.getItem("littlewins.meeting-start-date") ?? "";
            } catch  {
            // Local preference persistence is best-effort only.
            }
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadAll"])().then({
                "SimulationProvider.useEffect": (remote)=>{
                    if (cancelled) return;
                    setState({
                        "SimulationProvider.useEffect": (current)=>({
                                ...current,
                                ...remote,
                                settings: meetingStartDate ? {
                                    ...current.settings,
                                    meetingStartDate
                                } : current.settings,
                                reports: remote.reports.map(normalizeReport),
                                dashboard: remote.dashboard,
                                reportsNextCursor: remote.reportsNextCursor
                            })
                    }["SimulationProvider.useEffect"]);
                    setHydrated(true);
                }
            }["SimulationProvider.useEffect"]).catch({
                "SimulationProvider.useEffect": ()=>{
                    if (cancelled) return;
                    setStorageError(true);
                    setHydrated(true);
                }
            }["SimulationProvider.useEffect"]);
            return ({
                "SimulationProvider.useEffect": ()=>{
                    cancelled = true;
                }
            })["SimulationProvider.useEffect"];
        }
    }["SimulationProvider.useEffect"], [
        authHydrated,
        user
    ]);
    const refreshReport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[refreshReport]": async (id)=>{
            const detail = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getReportDetail"])(id);
            setState({
                "SimulationProvider.useCallback[refreshReport]": (current)=>({
                        ...current,
                        reports: current.reports.some({
                            "SimulationProvider.useCallback[refreshReport]": (item)=>item.id === id
                        }["SimulationProvider.useCallback[refreshReport]"]) ? current.reports.map({
                            "SimulationProvider.useCallback[refreshReport]": (item)=>item.id === id ? normalizeReport(detail) : item
                        }["SimulationProvider.useCallback[refreshReport]"]) : [
                            normalizeReport(detail),
                            ...current.reports
                        ]
                    })
            }["SimulationProvider.useCallback[refreshReport]"]);
        }
    }["SimulationProvider.useCallback[refreshReport]"], []);
    const createReport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[createReport]": async (report)=>{
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createReport"])(normalizeReport(report));
            let failedPhotoCount = 0;
            await runBounded(report.photos, {
                "SimulationProvider.useCallback[createReport]": async (photo)=>{
                    try {
                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uploadReportPhoto"])(created.id, photo);
                    } catch  {
                        failedPhotoCount += 1;
                    }
                }
            }["SimulationProvider.useCallback[createReport]"]);
            let persisted = normalizeReport(created);
            try {
                persisted = normalizeReport(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getReportDetail"])(created.id));
            } catch  {
            // The report itself is already persisted; detail refresh can safely be retried from the detail page.
            }
            setState({
                "SimulationProvider.useCallback[createReport]": (current)=>({
                        ...current,
                        reports: [
                            persisted,
                            ...current.reports.filter({
                                "SimulationProvider.useCallback[createReport]": (item)=>item.id !== created.id
                            }["SimulationProvider.useCallback[createReport]"])
                        ]
                    })
            }["SimulationProvider.useCallback[createReport]"]);
            if (failedPhotoCount > 0) {
                throw createPersistedReportWarning(`${failedPhotoCount} foto belum tersinkronisasi. Sesi tetap tersimpan dan foto dapat dicoba lagi dari halaman edit.`, persisted);
            }
            return persisted;
        }
    }["SimulationProvider.useCallback[createReport]"], []);
    const updateReport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateReport]": async (id, report)=>{
            const before = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getReportDetail"])(id);
            const normalized = normalizeReport(report);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateReport"])(id, normalized);
            const existingIds = new Set(before.photos.map({
                "SimulationProvider.useCallback[updateReport]": (photo)=>photo.id
            }["SimulationProvider.useCallback[updateReport]"]));
            const currentIds = new Set(report.photos.map({
                "SimulationProvider.useCallback[updateReport]": (photo)=>photo.id
            }["SimulationProvider.useCallback[updateReport]"]));
            let failedPhotoCount = 0;
            const removedPhotos = before.photos.filter({
                "SimulationProvider.useCallback[updateReport].removedPhotos": (photo)=>existingIds.has(photo.id) && !currentIds.has(photo.id)
            }["SimulationProvider.useCallback[updateReport].removedPhotos"]);
            await runBounded(removedPhotos, {
                "SimulationProvider.useCallback[updateReport]": async (photo)=>{
                    try {
                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteReportPhoto"])(id, photo.id);
                    } catch  {
                        failedPhotoCount += 1;
                    }
                }
            }["SimulationProvider.useCallback[updateReport]"]);
            const newPhotos = report.photos.filter({
                "SimulationProvider.useCallback[updateReport].newPhotos": (photo)=>!before.photos.some({
                        "SimulationProvider.useCallback[updateReport].newPhotos": (item)=>item.id === photo.id
                    }["SimulationProvider.useCallback[updateReport].newPhotos"]) && photo.src.startsWith("data:")
            }["SimulationProvider.useCallback[updateReport].newPhotos"]);
            await runBounded(newPhotos, {
                "SimulationProvider.useCallback[updateReport]": async (photo)=>{
                    try {
                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uploadReportPhoto"])(id, photo);
                    } catch  {
                        failedPhotoCount += 1;
                    }
                }
            }["SimulationProvider.useCallback[updateReport]"]);
            let persisted = normalized;
            try {
                persisted = normalizeReport(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getReportDetail"])(id));
            } catch  {
            // Metadata is already persisted; keep the normalized form as a safe local representation.
            }
            setState({
                "SimulationProvider.useCallback[updateReport]": (current)=>({
                        ...current,
                        reports: current.reports.map({
                            "SimulationProvider.useCallback[updateReport]": (item)=>item.id === id ? persisted : item
                        }["SimulationProvider.useCallback[updateReport]"])
                    })
            }["SimulationProvider.useCallback[updateReport]"]);
            if (failedPhotoCount > 0) {
                throw createPersistedReportWarning(`${failedPhotoCount} perubahan dokumentasi belum tersinkronisasi. Perubahan sesi tetap tersimpan dan dapat dicoba lagi dari halaman edit.`, persisted);
            }
            return persisted;
        }
    }["SimulationProvider.useCallback[updateReport]"], []);
    const deleteReport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[deleteReport]": async (id)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteReport"])(id);
            setState({
                "SimulationProvider.useCallback[deleteReport]": (current)=>({
                        ...current,
                        reports: current.reports.filter({
                            "SimulationProvider.useCallback[deleteReport]": (item)=>item.id !== id
                        }["SimulationProvider.useCallback[deleteReport]"])
                    })
            }["SimulationProvider.useCallback[deleteReport]"]);
        }
    }["SimulationProvider.useCallback[deleteReport]"], []);
    const createStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[createStudent]": async (student)=>{
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createStudent"])(student);
            setState({
                "SimulationProvider.useCallback[createStudent]": (current)=>({
                        ...current,
                        students: [
                            ...current.students,
                            created
                        ]
                    })
            }["SimulationProvider.useCallback[createStudent]"]);
            return created;
        }
    }["SimulationProvider.useCallback[createStudent]"], []);
    const updateStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateStudent]": async (id, student)=>{
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateStudent"])(id, student);
            setState({
                "SimulationProvider.useCallback[updateStudent]": (current)=>({
                        ...current,
                        students: current.students.map({
                            "SimulationProvider.useCallback[updateStudent]": (item)=>item.id === id ? updated : item
                        }["SimulationProvider.useCallback[updateStudent]"])
                    })
            }["SimulationProvider.useCallback[updateStudent]"]);
            return updated;
        }
    }["SimulationProvider.useCallback[updateStudent]"], []);
    const deleteStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[deleteStudent]": async (id)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteStudent"])(id);
            setState({
                "SimulationProvider.useCallback[deleteStudent]": (current)=>({
                        ...current,
                        students: current.students.filter({
                            "SimulationProvider.useCallback[deleteStudent]": (item)=>item.id !== id
                        }["SimulationProvider.useCallback[deleteStudent]"])
                    })
            }["SimulationProvider.useCallback[deleteStudent]"]);
        }
    }["SimulationProvider.useCallback[deleteStudent]"], []);
    const createTeacher = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[createTeacher]": async (teacher)=>{
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createTeacher"])(teacher);
            setState({
                "SimulationProvider.useCallback[createTeacher]": (current)=>({
                        ...current,
                        teachers: [
                            ...current.teachers,
                            created
                        ]
                    })
            }["SimulationProvider.useCallback[createTeacher]"]);
            return created;
        }
    }["SimulationProvider.useCallback[createTeacher]"], []);
    const updateTeacher = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateTeacher]": async (id, teacher)=>{
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateTeacher"])(id, teacher);
            setState({
                "SimulationProvider.useCallback[updateTeacher]": (current)=>({
                        ...current,
                        teachers: current.teachers.map({
                            "SimulationProvider.useCallback[updateTeacher]": (item)=>item.id === id ? updated : item
                        }["SimulationProvider.useCallback[updateTeacher]"])
                    })
            }["SimulationProvider.useCallback[updateTeacher]"]);
            return updated;
        }
    }["SimulationProvider.useCallback[updateTeacher]"], []);
    const deleteTeacher = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[deleteTeacher]": async (id)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteTeacher"])(id);
            setState({
                "SimulationProvider.useCallback[deleteTeacher]": (current)=>({
                        ...current,
                        teachers: current.teachers.filter({
                            "SimulationProvider.useCallback[deleteTeacher]": (item)=>item.id !== id
                        }["SimulationProvider.useCallback[deleteTeacher]"])
                    })
            }["SimulationProvider.useCallback[deleteTeacher]"]);
        }
    }["SimulationProvider.useCallback[deleteTeacher]"], []);
    const createClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[createClass]": async (schoolClass)=>{
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createClass"])(schoolClass);
            setState({
                "SimulationProvider.useCallback[createClass]": (current)=>({
                        ...current,
                        classes: [
                            ...current.classes,
                            created
                        ]
                    })
            }["SimulationProvider.useCallback[createClass]"]);
            return created;
        }
    }["SimulationProvider.useCallback[createClass]"], []);
    const updateClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateClass]": async (id, schoolClass)=>{
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateClass"])(id, schoolClass);
            setState({
                "SimulationProvider.useCallback[updateClass]": (current)=>({
                        ...current,
                        classes: current.classes.map({
                            "SimulationProvider.useCallback[updateClass]": (item)=>item.id === id ? updated : item
                        }["SimulationProvider.useCallback[updateClass]"])
                    })
            }["SimulationProvider.useCallback[updateClass]"]);
            return updated;
        }
    }["SimulationProvider.useCallback[updateClass]"], []);
    const deleteClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[deleteClass]": async (id)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteClass"])(id);
            setState({
                "SimulationProvider.useCallback[deleteClass]": (current)=>({
                        ...current,
                        classes: current.classes.filter({
                            "SimulationProvider.useCallback[deleteClass]": (item)=>item.id !== id
                        }["SimulationProvider.useCallback[deleteClass]"])
                    })
            }["SimulationProvider.useCallback[deleteClass]"]);
        }
    }["SimulationProvider.useCallback[deleteClass]"], []);
    const createProgram = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[createProgram]": async (program)=>{
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createProgram"])(program);
            setState({
                "SimulationProvider.useCallback[createProgram]": (current)=>({
                        ...current,
                        programs: [
                            ...current.programs,
                            created
                        ]
                    })
            }["SimulationProvider.useCallback[createProgram]"]);
            return created;
        }
    }["SimulationProvider.useCallback[createProgram]"], []);
    const updateProgram = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateProgram]": async (id, program)=>{
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateProgram"])(id, program);
            setState({
                "SimulationProvider.useCallback[updateProgram]": (current)=>({
                        ...current,
                        programs: current.programs.map({
                            "SimulationProvider.useCallback[updateProgram]": (item)=>item.id === id ? updated : item
                        }["SimulationProvider.useCallback[updateProgram]"])
                    })
            }["SimulationProvider.useCallback[updateProgram]"]);
            return updated;
        }
    }["SimulationProvider.useCallback[updateProgram]"], []);
    const deleteProgram = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[deleteProgram]": async (id)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$client$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteProgram"])(id);
            setState({
                "SimulationProvider.useCallback[deleteProgram]": (current)=>({
                        ...current,
                        programs: current.programs.filter({
                            "SimulationProvider.useCallback[deleteProgram]": (item)=>item.id !== id
                        }["SimulationProvider.useCallback[deleteProgram]"])
                    })
            }["SimulationProvider.useCallback[deleteProgram]"]);
        }
    }["SimulationProvider.useCallback[deleteProgram]"], []);
    const updateProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateProfile]": (role, profile)=>{
            setState({
                "SimulationProvider.useCallback[updateProfile]": (current)=>({
                        ...current,
                        profiles: {
                            ...current.profiles,
                            [role]: profile
                        }
                    })
            }["SimulationProvider.useCallback[updateProfile]"]);
        }
    }["SimulationProvider.useCallback[updateProfile]"], []);
    const updateSettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[updateSettings]": (settings)=>{
            setState({
                "SimulationProvider.useCallback[updateSettings]": (current)=>({
                        ...current,
                        settings: {
                            ...current.settings,
                            ...settings
                        }
                    })
            }["SimulationProvider.useCallback[updateSettings]"]);
            if (Object.prototype.hasOwnProperty.call(settings, "meetingStartDate")) {
                try {
                    const value = settings.meetingStartDate ?? "";
                    if (value) window.localStorage.setItem("littlewins.meeting-start-date", value);
                    else window.localStorage.removeItem("littlewins.meeting-start-date");
                } catch  {
                // Local preference persistence is best-effort only.
                }
            }
        }
    }["SimulationProvider.useCallback[updateSettings]"], []);
    const resetSimulation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[resetSimulation]": async ()=>{
            await refreshFromApi();
        }
    }["SimulationProvider.useCallback[resetSimulation]"], [
        refreshFromApi
    ]);
    const indexes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "SimulationProvider.useMemo[indexes]": ()=>({
                studentsById: new Map(state.students.map({
                    "SimulationProvider.useMemo[indexes]": (item)=>[
                            item.id,
                            item
                        ]
                }["SimulationProvider.useMemo[indexes]"])),
                teachersById: new Map(state.teachers.map({
                    "SimulationProvider.useMemo[indexes]": (item)=>[
                            item.id,
                            item
                        ]
                }["SimulationProvider.useMemo[indexes]"])),
                classesById: new Map(state.classes.map({
                    "SimulationProvider.useMemo[indexes]": (item)=>[
                            item.id,
                            item
                        ]
                }["SimulationProvider.useMemo[indexes]"])),
                programsById: new Map(state.programs.map({
                    "SimulationProvider.useMemo[indexes]": (item)=>[
                            item.id,
                            item
                        ]
                }["SimulationProvider.useMemo[indexes]"]))
            })
    }["SimulationProvider.useMemo[indexes]"], [
        state.students,
        state.teachers,
        state.classes,
        state.programs
    ]);
    const reportIndexes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "SimulationProvider.useMemo[reportIndexes]": ()=>{
            const byStudent = new Map();
            const byTeacher = new Map();
            const byClass = new Map();
            const byProgram = new Map();
            for (const report of state.reports){
                for (const [map, key] of [
                    [
                        byStudent,
                        report.studentId
                    ],
                    [
                        byTeacher,
                        report.teacherId
                    ],
                    [
                        byClass,
                        report.classId
                    ],
                    [
                        byProgram,
                        report.programId
                    ]
                ]){
                    const bucket = map.get(key);
                    if (bucket) bucket.push(report);
                    else map.set(key, [
                        report
                    ]);
                }
            }
            return {
                byStudent,
                byTeacher,
                byClass,
                byProgram
            };
        }
    }["SimulationProvider.useMemo[reportIndexes]"], [
        state.reports
    ]);
    const getStudentById = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getStudentById]": (id)=>indexes.studentsById.get(id)
    }["SimulationProvider.useCallback[getStudentById]"], [
        indexes.studentsById
    ]);
    const getTeacherById = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getTeacherById]": (id)=>indexes.teachersById.get(id)
    }["SimulationProvider.useCallback[getTeacherById]"], [
        indexes.teachersById
    ]);
    const getClassById = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getClassById]": (id)=>indexes.classesById.get(id)
    }["SimulationProvider.useCallback[getClassById]"], [
        indexes.classesById
    ]);
    const getProgramById = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getProgramById]": (id)=>indexes.programsById.get(id)
    }["SimulationProvider.useCallback[getProgramById]"], [
        indexes.programsById
    ]);
    const getReportsForStudent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getReportsForStudent]": (id)=>reportIndexes.byStudent.get(id) ?? []
    }["SimulationProvider.useCallback[getReportsForStudent]"], [
        reportIndexes.byStudent
    ]);
    const getReportsForTeacher = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getReportsForTeacher]": (id)=>reportIndexes.byTeacher.get(id) ?? []
    }["SimulationProvider.useCallback[getReportsForTeacher]"], [
        reportIndexes.byTeacher
    ]);
    const getReportsForClass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getReportsForClass]": (id)=>reportIndexes.byClass.get(id) ?? []
    }["SimulationProvider.useCallback[getReportsForClass]"], [
        reportIndexes.byClass
    ]);
    const getReportsForProgram = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getReportsForProgram]": (id)=>reportIndexes.byProgram.get(id) ?? []
    }["SimulationProvider.useCallback[getReportsForProgram]"], [
        reportIndexes.byProgram
    ]);
    // Backend/D1 is the single source of truth for user-scoped reports.
    // Do not re-filter with a potentially stale client session/entityId.
    const scopedReports = state.reports;
    const getDashboardStats = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SimulationProvider.useCallback[getDashboardStats]": (sourceReports = scopedReports)=>{
            if (state.dashboard) {
                return {
                    totalReports: state.dashboard.reports,
                    publishedReports: state.dashboard.completed_reports,
                    draftReports: Math.max(0, state.dashboard.reports - state.dashboard.completed_reports),
                    activeStudents: state.dashboard.students,
                    activeTeachers: state.dashboard.teachers,
                    totalClasses: state.dashboard.classes,
                    averageScore: Math.round(Number(state.dashboard.average_score ?? 0))
                };
            }
            const scores = sourceReports.flatMap({
                "SimulationProvider.useCallback[getDashboardStats].scores": (report)=>report.activities.map({
                        "SimulationProvider.useCallback[getDashboardStats].scores": (activity)=>activity.score
                    }["SimulationProvider.useCallback[getDashboardStats].scores"])
            }["SimulationProvider.useCallback[getDashboardStats].scores"]).filter({
                "SimulationProvider.useCallback[getDashboardStats].scores": (value)=>typeof value === "number" && Number.isFinite(value)
            }["SimulationProvider.useCallback[getDashboardStats].scores"]);
            return {
                totalReports: sourceReports.length,
                publishedReports: sourceReports.filter({
                    "SimulationProvider.useCallback[getDashboardStats]": (item)=>item.status === "Published"
                }["SimulationProvider.useCallback[getDashboardStats]"]).length,
                draftReports: sourceReports.filter({
                    "SimulationProvider.useCallback[getDashboardStats]": (item)=>item.status === "Draft"
                }["SimulationProvider.useCallback[getDashboardStats]"]).length,
                activeStudents: state.students.filter({
                    "SimulationProvider.useCallback[getDashboardStats]": (item)=>item.status === "Active"
                }["SimulationProvider.useCallback[getDashboardStats]"]).length,
                activeTeachers: state.teachers.filter({
                    "SimulationProvider.useCallback[getDashboardStats]": (item)=>item.status === "Active"
                }["SimulationProvider.useCallback[getDashboardStats]"]).length,
                totalClasses: state.classes.filter({
                    "SimulationProvider.useCallback[getDashboardStats]": (item)=>item.status !== "inactive"
                }["SimulationProvider.useCallback[getDashboardStats]"]).length,
                averageScore: scores.length ? Math.round(scores.reduce({
                    "SimulationProvider.useCallback[getDashboardStats]": (sum, score)=>sum + score
                }["SimulationProvider.useCallback[getDashboardStats]"], 0) / scores.length) : 0
            };
        }
    }["SimulationProvider.useCallback[getDashboardStats]"], [
        scopedReports,
        state.dashboard,
        state.students,
        state.teachers,
        state.classes
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "SimulationProvider.useMemo[value]": ()=>({
                ...state,
                reports: scopedReports,
                hydrated,
                dataSource: "api",
                refreshFromApi,
                refreshDashboard,
                refreshReport,
                storageError,
                getStudentById,
                getTeacherById,
                getClassById,
                getProgramById,
                getReportsForStudent,
                getReportsForTeacher,
                getReportsForClass,
                getReportsForProgram,
                getDashboardStats,
                createReport,
                updateReport,
                deleteReport,
                createStudent,
                updateStudent,
                deleteStudent,
                createTeacher,
                updateTeacher,
                deleteTeacher,
                createClass,
                updateClass,
                deleteClass,
                createProgram,
                updateProgram,
                deleteProgram,
                updateProfile,
                updateSettings,
                resetSimulation
            })
    }["SimulationProvider.useMemo[value]"], [
        state,
        scopedReports,
        hydrated,
        refreshFromApi,
        refreshDashboard,
        refreshReport,
        storageError,
        getStudentById,
        getTeacherById,
        getClassById,
        getProgramById,
        getReportsForStudent,
        getReportsForTeacher,
        getReportsForClass,
        getReportsForProgram,
        getDashboardStats,
        createReport,
        updateReport,
        deleteReport,
        createStudent,
        updateStudent,
        deleteStudent,
        createTeacher,
        updateTeacher,
        deleteTeacher,
        createClass,
        updateClass,
        deleteClass,
        createProgram,
        updateProgram,
        deleteProgram,
        updateProfile,
        updateSettings,
        resetSimulation
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SimulationContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/simulation/simulation-provider.tsx",
        lineNumber: 521,
        columnNumber: 10
    }, this);
}
_s(SimulationProvider, "gHrezgYw+jVrAvjdmY2Izj7ssPw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = SimulationProvider;
function useSimulation() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(SimulationContext);
    if (!context) throw new Error("useSimulation must be used inside SimulationProvider.");
    return context;
}
_s1(useSimulation, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "SimulationProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/ui/button.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-client] (ecmascript)");
;
;
const sizes = {
    sm: "min-h-9 rounded-[0.85rem] px-3 text-xs",
    md: "min-h-11 rounded-[1rem] px-4 text-sm",
    lg: "min-h-12 rounded-[1.05rem] px-5 text-sm"
};
const variants = {
    primary: "button-chibi bg-[var(--lw-emerald)] text-white shadow-[0_14px_28px_-14px_rgba(46,139,104,.48)] hover:-translate-y-0.5 hover:bg-[var(--lw-emerald-dark)] hover:shadow-[0_18px_34px_-16px_rgba(46,139,104,.42)]",
    secondary: "border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] text-[var(--lw-ink-soft)] shadow-sm hover:-translate-y-px hover:border-[var(--lw-emerald)] hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)]",
    ghost: "text-muted hover:bg-[var(--lw-sage)] hover:text-[var(--lw-emerald-dark)]",
    danger: "border border-danger/15 bg-danger-background text-danger hover:bg-danger/10",
    soft: "bg-[var(--lw-sage)] text-[var(--lw-emerald-dark)] ring-1 ring-[var(--lw-sage-strong)] hover:bg-[#dff0e6]"
};
function Button({ className, variant = "primary", size = "md", type = "button", ref, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        ref: ref,
        type: type,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])("inline-flex select-none items-center justify-center gap-2 font-semibold", sizes[size], "touch-manipulation transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out", "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(46,139,104,.14)]", "disabled:pointer-events-none disabled:opacity-50", variants[variant], className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/button.tsx",
        lineNumber: 23,
        columnNumber: 10
    }, this);
}
_c = Button;
var _c;
__turbopack_context__.k.register(_c, "Button");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/ui/confirm-dialog.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ConfirmDialog",
    ()=>ConfirmDialog
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react-dom/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs [app-client] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/little-mascot.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
const focusableSelector = [
    "button:not([disabled])",
    "a[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
].join(",");
function ConfirmDialog({ open, title, description, confirmLabel = "Konfirmasi", cancelLabel = "Batal", destructive = false, isLoading = false, onConfirm, onCancel }) {
    _s();
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const cancelButtonRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const restoreFocusRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const onConfirmRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(onConfirm);
    const onCancelRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(onCancel);
    const dialogId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"])();
    const titleId = `${dialogId}-title`;
    const descriptionId = `${dialogId}-description`;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConfirmDialog.useEffect": ()=>{
            onConfirmRef.current = onConfirm;
        }
    }["ConfirmDialog.useEffect"], [
        onConfirm
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConfirmDialog.useEffect": ()=>{
            onCancelRef.current = onCancel;
        }
    }["ConfirmDialog.useEffect"], [
        onCancel
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConfirmDialog.useEffect": ()=>{
            if (!open) return;
            restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            requestAnimationFrame({
                "ConfirmDialog.useEffect": ()=>cancelButtonRef.current?.focus()
            }["ConfirmDialog.useEffect"]);
            function handleKeyDown(event) {
                if (event.key === "Escape") {
                    if (isLoading) return;
                    event.preventDefault();
                    onCancelRef.current();
                    return;
                }
                if (event.key !== "Tab") return;
                const dialog = dialogRef.current;
                if (!dialog) return;
                const elements = Array.from(dialog.querySelectorAll(focusableSelector)).filter({
                    "ConfirmDialog.useEffect.handleKeyDown.elements": (element)=>!element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true" && element.offsetParent !== null
                }["ConfirmDialog.useEffect.handleKeyDown.elements"]);
                if (!elements.length) {
                    event.preventDefault();
                    return;
                }
                const first = elements[0];
                const last = elements[elements.length - 1];
                const active = document.activeElement;
                if (event.shiftKey && active === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && active === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
            document.addEventListener("keydown", handleKeyDown);
            const previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            return ({
                "ConfirmDialog.useEffect": ()=>{
                    document.removeEventListener("keydown", handleKeyDown);
                    document.body.style.overflow = previousOverflow;
                }
            })["ConfirmDialog.useEffect"];
        }
    }["ConfirmDialog.useEffect"], [
        open,
        isLoading
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ConfirmDialog.useEffect": ()=>{
            if (open) return;
            const element = restoreFocusRef.current;
            restoreFocusRef.current = null;
            if (!element || !document.contains(element)) return;
            requestAnimationFrame({
                "ConfirmDialog.useEffect": ()=>element.focus()
            }["ConfirmDialog.useEffect"]);
        }
    }["ConfirmDialog.useEffect"], [
        open
    ]);
    if (!open || typeof document === "undefined") return null;
    const tone = destructive ? {
        icon: "bg-danger-background text-danger ring-1 ring-danger/10",
        accent: "bg-danger/10",
        confirm: "danger",
        eyebrow: "Aksi perlu konfirmasi"
    } : {
        icon: "bg-primary/[0.08] text-primary ring-1 ring-primary/10",
        accent: "bg-primary/[0.06]",
        confirm: "primary",
        eyebrow: "Sebentar ya"
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "confirm-dialog-shell fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4",
        role: "presentation",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                "aria-label": "Tutup dialog",
                onClick: ()=>!isLoading && onCancelRef.current(),
                className: "absolute inset-0 bg-stone-950/30 backdrop-blur-[3px]"
            }, void 0, false, {
                fileName: "[project]/components/ui/confirm-dialog.tsx",
                lineNumber: 126,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                ref: dialogRef,
                role: "dialog",
                "aria-modal": "true",
                "aria-labelledby": titleId,
                "aria-describedby": descriptionId,
                className: "confirm-dialog-panel relative w-full max-w-md overflow-hidden rounded-[1.6rem] border border-[var(--lw-sage-strong)] bg-[var(--lw-paper)] shadow-[0_30px_80px_-34px_rgba(31,52,44,.42)]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `relative overflow-hidden px-5 pb-5 pt-4 sm:px-6 sm:pb-6 ${tone.accent}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                "aria-hidden": "true",
                                className: "absolute -right-10 -top-16 size-40 rounded-full bg-white/50 blur-2xl"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 142,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                "aria-hidden": "true",
                                className: "absolute -bottom-16 left-1/3 size-32 rounded-full bg-[var(--lw-gold)]/10 blur-2xl"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 143,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>!isLoading && onCancelRef.current(),
                                className: "absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-xl text-muted transition hover:bg-white/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10 disabled:pointer-events-none disabled:opacity-50",
                                "aria-label": "Tutup dialog",
                                disabled: isLoading,
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    className: "size-4"
                                }, void 0, false, {
                                    fileName: "[project]/components/ui/confirm-dialog.tsx",
                                    lineNumber: 152,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 145,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative flex items-start gap-3.5 pr-9 sm:gap-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `grid size-14 shrink-0 place-items-center rounded-2xl bg-white/80 p-1.5 shadow-sm ${tone.icon}`,
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LittleMascot"], {
                                            className: "size-full"
                                        }, void 0, false, {
                                            fileName: "[project]/components/ui/confirm-dialog.tsx",
                                            lineNumber: 157,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                                        lineNumber: 156,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0 pt-0.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-[10px] font-bold uppercase tracking-[0.15em] text-muted",
                                                children: tone.eyebrow
                                            }, void 0, false, {
                                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                lineNumber: 160,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1.5 flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `grid size-7 place-items-center rounded-lg ${tone.icon}`,
                                                        "aria-hidden": "true",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                            className: "size-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                            lineNumber: 163,
                                                            columnNumber: 19
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                        lineNumber: 162,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        id: titleId,
                                                        className: "text-base font-bold tracking-tight text-foreground sm:text-lg",
                                                        children: title
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                        lineNumber: 165,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                lineNumber: 161,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                id: descriptionId,
                                                className: "mt-2 text-sm leading-6 text-muted",
                                                children: description
                                            }, void 0, false, {
                                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                                lineNumber: 167,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                                        lineNumber: 159,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 155,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                        lineNumber: 141,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "confirm-dialog-actions flex flex-col-reverse gap-2.5 border-t border-border/70 bg-surface px-5 py-4 sm:flex-row sm:justify-end sm:px-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                ref: cancelButtonRef,
                                type: "button",
                                variant: "secondary",
                                size: "sm",
                                onClick: ()=>onCancelRef.current(),
                                disabled: isLoading,
                                className: "w-full sm:w-auto",
                                children: cancelLabel
                            }, void 0, false, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 173,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                type: "button",
                                variant: tone.confirm,
                                size: "sm",
                                onClick: ()=>onConfirmRef.current(),
                                disabled: isLoading,
                                className: "w-full sm:w-auto",
                                children: isLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            "aria-hidden": "true",
                                            className: "size-3.5 animate-spin rounded-full border-2 border-current/25 border-t-current"
                                        }, void 0, false, {
                                            fileName: "[project]/components/ui/confirm-dialog.tsx",
                                            lineNumber: 175,
                                            columnNumber: 28
                                        }, this),
                                        "Memproses..."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/ui/confirm-dialog.tsx",
                                    lineNumber: 175,
                                    columnNumber: 26
                                }, this) : confirmLabel
                            }, void 0, false, {
                                fileName: "[project]/components/ui/confirm-dialog.tsx",
                                lineNumber: 174,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/confirm-dialog.tsx",
                        lineNumber: 172,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/confirm-dialog.tsx",
                lineNumber: 133,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/confirm-dialog.tsx",
        lineNumber: 122,
        columnNumber: 5
    }, this), document.body);
}
_s(ConfirmDialog, "TTJhBl9FPnNwBKxYanZIIxKxYBE=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"]
    ];
});
_c = ConfirmDialog;
var _c;
__turbopack_context__.k.register(_c, "ConfirmDialog");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/ui/loading-state.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LoadingState",
    ()=>LoadingState
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/little-mascot.tsx [app-client] (ecmascript)");
;
;
;
const SkeletonLine = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["memo"])(function SkeletonLine({ className = "" }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "aria-hidden": "true",
        className: `loading-skeleton ${className}`
    }, void 0, false, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 13,
        columnNumber: 10
    }, this);
});
_c = SkeletonLine;
function DesktopRecordSkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: "loading-record loading-record--desktop",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "size-11 shrink-0 rounded-2xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 20,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-3.5 w-2/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 22,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-3/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 23,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 21,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-9 w-20 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 25,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 19,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-5 space-y-2.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-3 w-full rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 28,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-3 w-11/12 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 29,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-3 w-2/3 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 30,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-5 flex gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-7 w-20 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 33,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-7 w-24 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 34,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 32,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 18,
        columnNumber: 5
    }, this);
}
_c1 = DesktopRecordSkeleton;
function TabletRecordSkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: "loading-record loading-record--tablet",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-start gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "size-10 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2 pt-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-3.5 w-3/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 46,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-2/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 47,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 45,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-8 w-16 shrink-0 rounded-lg"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 49,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 43,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 space-y-2.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-3 w-full rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 52,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-3 w-4/5 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 53,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 51,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 flex flex-wrap gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-6 w-16 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 56,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-6 w-20 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 57,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 55,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 42,
        columnNumber: 5
    }, this);
}
_c2 = TabletRecordSkeleton;
function MobileRecordSkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: "loading-record loading-record--mobile",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-start gap-2.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "size-9 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 67,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2 pt-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-3.5 w-3/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 69,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-2/5 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 70,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 68,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-8 w-8 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 72,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 66,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3.5 space-y-2.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-2.5 w-full rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 75,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-2.5 w-4/5 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 76,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 74,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3.5 flex gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-6 w-16 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 79,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-6 w-20 rounded-full"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 80,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 78,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 65,
        columnNumber: 5
    }, this);
}
_c3 = MobileRecordSkeleton;
function SummarySkeleton({ className = "" }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `loading-summary ${className}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                className: "h-2.5 w-24 rounded-full"
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 89,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                className: "mt-3 h-7 w-16 rounded-xl"
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 90,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                className: "mt-2 h-2.5 w-28 rounded-full"
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 91,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 88,
        columnNumber: 5
    }, this);
}
_c4 = SummarySkeleton;
function DesktopLoadingLayout({ rows }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "loading-layout loading-layout--desktop",
        "aria-hidden": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-desktop-welcome",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "loading-desktop-brand",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$little$2d$mascot$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LittleMascot"], {
                            className: "size-12"
                        }, void 0, false, {
                            fileName: "[project]/components/ui/loading-state.tsx",
                            lineNumber: 101,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 100,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-40 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 104,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-5 w-64 max-w-full rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 105,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-3 w-80 max-w-full rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 106,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 103,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-10 w-28 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 108,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 99,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-summary-grid loading-summary-grid--desktop",
                children: Array.from({
                    length: 3
                }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SummarySkeleton, {}, index, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 112,
                        columnNumber: 50
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 111,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-desktop-content",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "loading-desktop-section",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "loading-section-heading",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                                className: "h-4 w-44 rounded-full"
                                            }, void 0, false, {
                                                fileName: "[project]/components/ui/loading-state.tsx",
                                                lineNumber: 119,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                                className: "h-3 w-64 max-w-full rounded-full"
                                            }, void 0, false, {
                                                fileName: "[project]/components/ui/loading-state.tsx",
                                                lineNumber: 120,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 118,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-9 w-24 rounded-xl"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 122,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 117,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "loading-record-list",
                                children: Array.from({
                                    length: rows
                                }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(DesktopRecordSkeleton, {}, index, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 125,
                                        columnNumber: 57
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 124,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 116,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "loading-desktop-rail",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-3.5 w-2/3 rounded-full"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 129,
                                        columnNumber: 38
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-2.5 w-full rounded-full"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 129,
                                        columnNumber: 91
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 129,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-5 space-y-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-16 w-full rounded-2xl"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 130,
                                        columnNumber: 43
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-16 w-full rounded-2xl"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 130,
                                        columnNumber: 95
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                        className: "h-16 w-full rounded-2xl"
                                    }, void 0, false, {
                                        fileName: "[project]/components/ui/loading-state.tsx",
                                        lineNumber: 130,
                                        columnNumber: 147
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 130,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 128,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 115,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 98,
        columnNumber: 5
    }, this);
}
_c5 = DesktopLoadingLayout;
function TabletLoadingLayout({ rows }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "loading-layout loading-layout--tablet",
        "aria-hidden": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-tablet-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-32 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 142,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-5 w-56 max-w-full rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 143,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 141,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-10 w-28 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 145,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 140,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-summary-grid loading-summary-grid--tablet",
                children: Array.from({
                    length: 2
                }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SummarySkeleton, {}, index, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 148,
                        columnNumber: 50
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 147,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-tablet-toolbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-10 min-w-0 flex-1 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 151,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-10 w-28 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 152,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 150,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-record-grid loading-record-grid--tablet",
                children: Array.from({
                    length: Math.min(rows, 4)
                }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TabletRecordSkeleton, {}, index, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 155,
                        columnNumber: 66
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 154,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 139,
        columnNumber: 5
    }, this);
}
_c6 = TabletLoadingLayout;
function MobileLoadingLayout({ rows }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "loading-layout loading-layout--mobile",
        "aria-hidden": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-mobile-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-28 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 166,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-5 w-48 max-w-full rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 167,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-36 max-w-full rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 168,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 165,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "size-10 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 170,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 164,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-mobile-summary",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-20 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 173,
                                columnNumber: 41
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "mt-2 h-5 w-12 rounded-lg"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 173,
                                columnNumber: 93
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 173,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "loading-mobile-summary-divider"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 174,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0 flex-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "h-2.5 w-20 rounded-full"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 175,
                                columnNumber: 41
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                                className: "mt-2 h-5 w-12 rounded-lg"
                            }, void 0, false, {
                                fileName: "[project]/components/ui/loading-state.tsx",
                                lineNumber: 175,
                                columnNumber: 93
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 175,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 172,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-mobile-toolbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "h-10 min-w-0 flex-1 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 178,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SkeletonLine, {
                        className: "size-10 shrink-0 rounded-xl"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 179,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 177,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "loading-record-grid loading-record-grid--mobile",
                children: Array.from({
                    length: Math.min(rows, 3)
                }, (_, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MobileRecordSkeleton, {}, index, false, {
                        fileName: "[project]/components/ui/loading-state.tsx",
                        lineNumber: 182,
                        columnNumber: 66
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 181,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 163,
        columnNumber: 5
    }, this);
}
_c7 = MobileLoadingLayout;
function LoadingState({ rows = 3 }) {
    const safeRows = Math.max(1, Math.min(rows, 8));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "loading-state",
        role: "status",
        "aria-live": "polite",
        "aria-label": "Memuat konten",
        "aria-busy": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(DesktopLoadingLayout, {
                rows: safeRows
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 199,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TabletLoadingLayout, {
                rows: safeRows
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 200,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MobileLoadingLayout, {
                rows: safeRows
            }, void 0, false, {
                fileName: "[project]/components/ui/loading-state.tsx",
                lineNumber: 201,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/loading-state.tsx",
        lineNumber: 192,
        columnNumber: 5
    }, this);
}
_c8 = LoadingState;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7, _c8;
__turbopack_context__.k.register(_c, "SkeletonLine");
__turbopack_context__.k.register(_c1, "DesktopRecordSkeleton");
__turbopack_context__.k.register(_c2, "TabletRecordSkeleton");
__turbopack_context__.k.register(_c3, "MobileRecordSkeleton");
__turbopack_context__.k.register(_c4, "SummarySkeleton");
__turbopack_context__.k.register(_c5, "DesktopLoadingLayout");
__turbopack_context__.k.register(_c6, "TabletLoadingLayout");
__turbopack_context__.k.register(_c7, "MobileLoadingLayout");
__turbopack_context__.k.register(_c8, "LoadingState");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
function cn(...classes) {
    return classes.filter(Boolean).join(" ");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_1is6ozu._.js.map