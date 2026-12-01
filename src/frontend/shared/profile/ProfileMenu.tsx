"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { request } from "@/services/api/request";
import { getSupabaseBrowserClient } from "@/services/supabaseBrowser";
import type { AuthenticatedProfile } from "@/backend/auth/getAuthenticatedProfile";
import { useTheme } from "@/app/ThemeContext";
import { useLanguage } from "@/frontend/shared/i18n/LanguageProvider";
import type { MessageKey } from "@/frontend/shared/i18n/translations";

const roleLabelKeys: Record<string, MessageKey> = {
  pelanggan: "roleCustomer",
  marketing: "roleMarketing",
  gudang: "roleWarehouse",
  keuangan: "roleFinance",
  proyek: "roleProject",
  field: "roleField",
  produksi: "roleProduction",
  manager: "roleManager",
  owner: "roleOwner",
  drafter: "roleDrafter",
};

export default function ProfileMenu() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<AuthenticatedProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);

  // Modals state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Settings form state
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const p = await request<AuthenticatedProfile>("/auth/profile");
      setProfile(p);
      if (p) {
        setNameInput(p.name);
        setEmailInput(p.email);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next && !profile && !loading) void loadProfile();
  }

  const initial = profile?.name?.trim().charAt(0).toUpperCase() ?? "";
  const modalThemeClass = theme === "dark" ? "manager-dark" : "manager-light";

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsError("");
    setSettingsSuccess(false);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput,
          email: emailInput,
          password: passwordInput || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setProfile(json.data);
        setSettingsSuccess(true);
        setPasswordInput("");
        setTimeout(() => {
          setShowSettingsModal(false);
          setSettingsSuccess(false);
        }, 1500);
      } else {
        setSettingsError(json.error?.message ?? t("commonSaveChangesFailed"));
      }
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : t("commonSaveChangesFailed"));
    } finally {
      setSavingSettings(false);
    }
  }

  async function confirmLogout() {
    setPending(true);
    const { error } = await getSupabaseBrowserClient().auth.signOut();
    if (error) {
      setPending(false);
      setShowLogoutModal(false);
      return;
    }
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={t("commonMenuProfile")}
        aria-expanded={open}
        title={t("commonProfile")}
        className="w-7 h-7 lg:w-8 lg:h-8 rounded-full overflow-hidden border-2 border-outline hover:border-secondary transition-colors cursor-pointer relative z-[60]"
      >
        <div className="w-full h-full bg-surface-variant flex items-center justify-center">
          {initial ? (
            <span className="text-secondary text-xs lg:text-sm font-bold" suppressHydrationWarning>
              {initial}
            </span>
          ) : (
            <span className="material-symbols-outlined text-secondary text-xs lg:text-sm">
              person
            </span>
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-outline/40 bg-surface-container shadow-2xl z-[60] p-4 text-left">
          <div className="min-w-0">
            {loading && !profile ? (
              <p className="text-xs text-on-surface-variant">{t("commonLoadProfile")}</p>
            ) : profile ? (
              <>
                <p className="truncate text-sm font-bold text-on-surface">{profile.name}</p>
                <p className="truncate text-xs text-on-surface-variant">{profile.email}</p>
                <span className="mt-2 inline-flex rounded-full bg-secondary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-secondary">
                  {roleLabelKeys[profile.role] ? t(roleLabelKeys[profile.role]) : profile.role}
                </span>
              </>
            ) : (
              <p className="text-xs text-on-surface-variant">{t("commonProfileUnavailable")}</p>
            )}
          </div>

          <div className="mt-4 space-y-1 border-t border-outline/25 pt-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setShowSettingsModal(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-on-surface-variant transition-colors hover:bg-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
              {t("commonProfileSettings")}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setShowLogoutModal(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-error transition-colors hover:bg-error/10"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              {t("commonLogout")}
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className={`${modalThemeClass} fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm`}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-settings-title"
              className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-outline/25 bg-surface-container p-6 text-on-surface shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 id="profile-settings-title" className="text-lg font-bold">{t("commonProfileSettings")}</h3>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  aria-label={t("commonClose")}
                  className="text-on-surface/50 hover:text-on-surface"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {settingsError && <p className="mb-3 text-xs text-red-400">{settingsError}</p>}
              {settingsSuccess && <p className="mb-3 text-xs text-emerald-400">{t("commonProfileUpdated")}</p>}

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-on-surface/70">
                    {t("fullName")}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full rounded-xl border border-outline/30 bg-primary-container px-3 py-2.5 text-sm text-on-surface focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-on-surface/70">
                    {t("email")}
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full rounded-xl border border-outline/30 bg-primary-container px-3 py-2.5 text-sm text-on-surface focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className={`mb-1 block text-xs font-semibold uppercase tracking-wider ${passwordInput.length > 0 && passwordInput.length < 8 ? "text-red-500" : "text-on-surface/70"}`}>
                    {t("commonNewPasswordOptional")}
                  </label>
                  <input
                    type="password"
                    placeholder={t("commonPasswordMinHint")}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full rounded-xl border border-outline/30 bg-primary-container px-3 py-2.5 text-sm text-on-surface focus:border-secondary focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSettingsModal(false)}
                    className="rounded-xl border border-outline/30 px-4 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={savingSettings || (passwordInput.length > 0 && passwordInput.length < 8)}
                    className="rounded-xl bg-secondary px-5 py-2 text-xs font-bold text-primary hover:brightness-110 disabled:opacity-50"
                  >
                    {savingSettings ? t("commonSavingChanges") : t("commonSaveChanges")}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className={`${modalThemeClass} fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm`}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-confirm-title"
              aria-describedby="logout-confirm-description"
              className="my-auto w-full max-w-sm rounded-2xl border border-outline/25 bg-surface-container p-6 text-center text-on-surface shadow-2xl"
            >
              <span className="material-symbols-outlined mb-3 text-[48px] text-amber-400">
                warning
              </span>
              <h3 id="logout-confirm-title" className="mb-2 text-lg font-bold">{t("commonConfirmLogout")}</h3>
              <p id="logout-confirm-description" className="mb-6 text-sm text-on-surface/60">
                {t("commonConfirmLogoutDescription")}
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  className="rounded-xl border border-outline/30 px-5 py-2.5 text-xs font-bold text-on-surface hover:bg-surface-variant"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void confirmLogout()}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {pending && <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>}
                  {pending ? t("commonLoggingOut") : t("commonConfirmLogoutAction")}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
