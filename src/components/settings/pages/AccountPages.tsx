import { ArrowUpRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { CLOUD_PLAN_URL } from "@/lib/app-links";
import { productName } from "@/lib/brand";
import { api } from "@/state/store";
import { useState } from "react";
import { InertRow, useSwitchToComputer } from "../inert";
import { PlaceBadge, YouAvatar } from "../SettingsNav";
import { SignOutConfirm } from "../SignOutConfirm";
// Hidden for v0.1.164 — will re-enable for OTECH Cloud on smarthings.online
// import { CloudAccountSettings } from "../../CloudAccountSettings";
// import { useCloudUsageSettings } from "../../CloudUsageMeter";
// import { SpentRow } from "../plan-parts";
import { OrganizationSettings } from "../../OrganizationSettings";
import { SettingRow, SettingsGroup, SettingsLinkRow, SettingsRows } from "../../SettingsPrimitives";
import { UpdatesConsentRow } from "../../UpdatesConsent";
import { useAccountSummary, useYou } from "../account-summary";
import { useSettingsShell } from "../settings-shell";
import { profileLabel } from "../../SidebarProfileMenu";
import { maskLicenseKey, useOtechLicense } from "@/lib/otech-license";

export function AccountPage() {
  const { ctx, place, go } = useSettingsShell();
  const { profile, session } = useYou();
  const summary = useAccountSummary();
  const computer = useSwitchToComputer();
  const [signingOut, setSigningOut] = useState(false);
  const bridge = ctx.client ? undefined : window.ogb?.cloudAccount;
  // A Cloud's page in the desktop window that isn't the app's home: the account lives on This computer until main
  // shares it (S2). The same `home` decides This app's rows, so the two never disagree.
  const elsewhere = ctx.desktop && !ctx.client && !ctx.here && !ctx.home && !bridge;
  const email = summary.email ?? (summary.plan ? profile?.email ?? null : null);
  const sheet = window.ogb?.accountSheet;
  const computerBadge = <PlaceBadge place={{ kind: "computer", name: computer.name, color: null }} size={14} />;
  return <>
    <SettingsGroup block="you">
      <SettingsRows>
        {elsewhere && computer.open
          ? <SettingsLinkRow title={t("settings.account.nameRow")} badge={computerBadge} value={t("settings.account.onPlace", { place: computer.name })} external onClick={computer.open} data={{ "data-account-name-row": "" }} />
          : <SettingsLinkRow title={t("settings.account.nameRow")} badge={<PlaceBadge place={place} size={14} />} value={profileLabel(profile)} onClick={() => go("bots", "about-you")} data={{ "data-account-name-row": "" }} />}
      </SettingsRows>
    </SettingsGroup>

    {/* Hidden for v0.1.164 — will re-enable for OTECH Cloud on smarthings.online
    {bridge && <CloudAccountSettings part="account" advanced={ctx.advanced} linkRequest={state.appSettingsCloudLink} avatar={<YouAvatar size={32} />}
      onSignIn={() => dispatch({ type: "openCloudAdd", source: "app_settings", signIn: true })} />}
    */}

    {elsewhere && (
      <SettingsGroup label={t("settings.account.obot", { app: productName() })} block="obot-account">
        <SettingsRows icons>
          {/* The same card as on This computer: who is signed in (live, it is the person's own), then the way to sign out
              or switch accounts, which happens on This computer, in Sign out's place. Refresh is This computer's only. */}
          <SettingRow title={email ?? t("settings.account.signedIn")} leading={<YouAvatar size={32} />}
            subtitle={summary.signedIn === false ? t("settings.account.notSignedIn") : t("settings.account.signedIn")}>{null}</SettingRow>
          {sheet && <SettingsLinkRow title={t("accounts.manage")} leading={<span aria-hidden="true" />} onClick={() => void sheet.open().catch(() => {})} data={{ "data-account-manage": "" }} />}
          {computer.open && <SettingsLinkRow title={t("settings.account.fromHere", { place: computer.name })} leading={<span aria-hidden="true" />} external onClick={computer.open} data={{ "data-account-elsewhere": "" }} />}
        </SettingsRows>
      </SettingsGroup>
    )}
    {!ctx.desktop && (
      <SettingsGroup block="obot-account">
        <SettingsRows>
          <SettingRow title={t("settings.account.signedInTo", { place: place.name })} subtitle={profile?.email}>{null}</SettingRow>
          {session?.kind === "session" && (
            <SettingRow title={t("settings.account.signOutBrowser")}>
              <button type="button" data-danger="" className="settings-quiet cursor-pointer" onClick={() => setSigningOut(true)}>{t("settings.account.signOutShort")}</button>
            </SettingRow>
          )}
        </SettingsRows>
        {signingOut && <SignOutConfirm browser here={place.name} onConfirm={() => api("/api/auth/logout", { method: "POST" }).finally(() => location.reload())} onClose={() => setSigningOut(false)} />}
      </SettingsGroup>
    )}
    {ctx.organization ? (
      <SettingsGroup label={t("settings.section.organization")} block="organization">
        <OrganizationSettings simple={!ctx.advanced} />
      </SettingsGroup>
    ) : elsewhere && ctx.advanced && (
      // The organization sign-in is This computer's: it stays in place on a Cloud's page, inert, with the way there.
      <SettingsGroup label={t("settings.section.organization")} block="organization">
        <SettingsRows><InertRow title={t("settings.account.orgSignIn")} control={<button type="button" className="ui-button" tabIndex={-1}>{t("settings.account.signIn")}</button>} /></SettingsRows>
      </SettingsGroup>
    )}
    {ctx.desktop && !ctx.client && window.ogb?.updatesConsent && (
      <SettingsGroup label={t("settings.account.emails", { app: productName() })} block="emails">
        <SettingsRows><UpdatesConsentRow /></SettingsRows>
      </SettingsGroup>
    )}
  </>;
}

export function PlanPage() {
  const { ctx } = useSettingsShell();
  const { license, activateKey } = useOtechLicense();
  const [changingKey, setChangingKey] = useState(false);
  const [inputKey, setInputKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!ctx.desktop) {
    return (
      <SettingsGroup block="plan">
        <SettingsRows>
          <SettingRow title={t("settings.plan.browserTitle")} subtitle={t("settings.plan.browserLine", { app: productName() })}>
            <a className="ui-button ui-button-primary inline-flex items-center gap-1" href={CLOUD_PLAN_URL} target="_blank" rel="noreferrer">{t("settings.plan.openBilling")}<ArrowUpRight size={12} aria-hidden="true" /></a>
          </SettingRow>
        </SettingsRows>
      </SettingsGroup>
    );
  }

  const handleActivate = async () => {
    if (!inputKey.trim()) {
      setErrorMsg("Please enter a valid license key");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await activateKey(inputKey);
      if (res.success) {
        setSuccessMsg("Activated successfully!");
        setChangingKey(false);
        setInputKey("");
      } else {
        setErrorMsg(res.message || "Failed to verify license key");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Error verifying license key");
    } finally {
      setLoading(false);
    }
  };

  const planLabel =
    license.plan === "cloud"
      ? "OTECH Cloud Always On"
      : license.plan === "local"
      ? "OTECH Local Appliance"
      : "Unlicensed";

  return (
    <>
      <SettingsGroup label="OTECH License & Plan" block="license">
        <SettingsRows>
          <SettingRow
            title="License Key"
            subtitle={license.key ? `Active: ${maskLicenseKey(license.key)}` : "No active license key"}
          >
            <button
              type="button"
              className="ui-button cursor-pointer"
              onClick={() => {
                setChangingKey(!changingKey);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              {changingKey ? "Cancel" : "Change Key"}
            </button>
          </SettingRow>

          <SettingRow title="Plan Type" subtitle={planLabel}>
            {null}
          </SettingRow>

          {license.expiresAt && (
            <SettingRow title="Expires At" subtitle={new Date(license.expiresAt).toLocaleDateString()}>
              {null}
            </SettingRow>
          )}

          {license.customer && (
            <SettingRow
              title="Licensed To"
              subtitle={license.customer + (license.shop ? ` (${license.shop})` : "")}
            >
              {null}
            </SettingRow>
          )}

          {changingKey && (
            <SettingRow title="New License Key" subtitle="Enter your 16-character OTECH license key">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  placeholder="OTECH-JO-XXXX-XXXX"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value.toUpperCase())}
                  className="px-3 py-1 font-mono text-xs rounded border outline-none"
                />
                <button
                  type="button"
                  disabled={loading}
                  className="ui-button ui-button-primary cursor-pointer"
                  onClick={() => void handleActivate()}
                >
                  {loading ? "Verifying..." : "Activate"}
                </button>
              </div>
            </SettingRow>
          )}
        </SettingsRows>
        {errorMsg && <p className="px-4 py-2 text-xs text-danger">{errorMsg}</p>}
        {successMsg && <p className="px-4 py-2 text-xs text-emerald-500">{successMsg}</p>}
      </SettingsGroup>

      {/* Hidden for v0.1.164 — will re-enable for OTECH Cloud on smarthings.online
      <CloudAccountSettings part="plan" advanced={ctx.advanced} cloudHome={ctx.cloud} teamHome={state.config?.team} linkRequest={state.appSettingsCloudLink}
        usage={usage} upgrade={upgrade}
        extra={!ctx.advanced && !ctx.client && !(ctx.team && !ctx.admin) && (place.kind === "computer" || place.kind === "server") ? <SpentRow place={place.name} /> : undefined}
        onAddCloud={() => dispatch({ type: "openCloudAdd", source: "app_settings" })}
        onSignIn={() => dispatch({ type: "openCloudAdd", source: "app_settings", signIn: true })} />
      {dialog}
      */}
    </>
  );
}
