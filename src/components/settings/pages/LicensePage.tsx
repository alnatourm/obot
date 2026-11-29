import { useState } from "react";

import { useLanguageChoice } from "@/lib/language-preference";
import { maskLicenseKey, useOtechLicense } from "@/lib/otech-license";
import { SettingRow, SettingsGroup, SettingsRows } from "../../SettingsPrimitives";

/** The page is OTECH's own, so it carries its two languages inline rather than in the locale catalogs. */
function useIsArabic(): boolean {
  const choice = useLanguageChoice();
  return choice === "ar" || (!choice && typeof navigator !== "undefined" && Boolean(navigator.language?.startsWith("ar")));
}

export function LicensePage() {
  const ar = useIsArabic();
  const L = (en: string, arabic: string) => (ar ? arabic : en);
  const { license, activateKey } = useOtechLicense();
  const [changingKey, setChangingKey] = useState(false);
  const [inputKey, setInputKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activate = async () => {
    if (!inputKey.trim()) {
      setErrorMsg(L("Please enter a valid license key", "يرجى إدخال مفتاح ترخيص صحيح"));
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await activateKey(inputKey);
      if (result.success) {
        setSuccessMsg(L("Activated successfully!", "تم التفعيل بنجاح!"));
        setChangingKey(false);
        setInputKey("");
      } else {
        setErrorMsg(result.message || L("Failed to verify the license key", "تعذّر التحقق من مفتاح الترخيص"));
      }
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : L("Error verifying the license key", "حدث خطأ أثناء التحقق من المفتاح"));
    } finally {
      setLoading(false);
    }
  };

  const planLabel = license.plan === "cloud"
    ? L("OTECH Cloud Always On", "OTECH Cloud (يعمل دائمًا)")
    : license.plan === "local"
      ? L("OTECH Local Appliance", "OTECH محلي")
      : L("Unlicensed", "بدون ترخيص");

  return (
    <SettingsGroup label={L("OTECH License & Plan", "ترخيص OTECH والخطة")} block="license">
      <SettingsRows>
        <SettingRow
          title={L("License Key", "مفتاح الترخيص")}
          subtitle={license.key ? L(`Active: ${maskLicenseKey(license.key)}`, `نشط: ${maskLicenseKey(license.key)}`) : L("No active license key", "لا يوجد مفتاح ترخيص نشط")}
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
            {changingKey ? L("Cancel", "إلغاء") : L("Change Key", "تغيير المفتاح")}
          </button>
        </SettingRow>
        <SettingRow title={L("Plan Type", "نوع الخطة")} subtitle={planLabel}>{null}</SettingRow>
        {license.expiresAt && (
          <SettingRow title={L("Expires At", "ينتهي في")} subtitle={new Date(license.expiresAt).toLocaleDateString()}>{null}</SettingRow>
        )}
        {license.customer && (
          <SettingRow title={L("Licensed To", "مرخّص لـ")} subtitle={license.customer + (license.shop ? ` (${license.shop})` : "")}>{null}</SettingRow>
        )}
        {changingKey && (
          <SettingRow title={L("New License Key", "مفتاح ترخيص جديد")} subtitle={L("Enter your OTECH license key", "أدخل مفتاح ترخيص OTECH")}>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                placeholder="OTECH-JO-XXXX-XXXX"
                value={inputKey}
                onChange={(event) => setInputKey(event.target.value.toUpperCase())}
                className="rounded border px-3 py-1 font-mono text-xs outline-none"
              />
              <button type="button" disabled={loading} className="ui-button ui-button-primary cursor-pointer" onClick={() => void activate()}>
                {loading ? L("Verifying…", "جارٍ التحقق…") : L("Activate", "تفعيل")}
              </button>
            </div>
          </SettingRow>
        )}
      </SettingsRows>
      {errorMsg && <p className="px-4 py-2 text-xs text-danger">{errorMsg}</p>}
      {successMsg && <p className="px-4 py-2 text-xs text-emerald-500">{successMsg}</p>}
    </SettingsGroup>
  );
}
