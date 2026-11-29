import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Cloud,
  Globe,
  Key,
  Laptop,
  Loader2,
  MessageCircle,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { setLanguageChoice, useLanguageChoice } from "@/lib/language-preference";
import { maskLicenseKey, type OtechLicenseState, useOtechLicense } from "@/lib/otech-license";

const WHATSAPP_PHONE = "962776801240";

export function OtechPlanGate({ onUnlocked }: { onUnlocked?: () => void }) {
  const { license, isLocked, activateKey } = useOtechLicense();
  const rawLang = useLanguageChoice();
  const isArabic =
    rawLang === "ar" ||
    (!rawLang && typeof navigator !== "undefined" && navigator.language?.startsWith("ar"));

  const [inputKey, setInputKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justActivated, setJustActivated] = useState<OtechLicenseState | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // If already unlocked and not just activated, or user dismissed the success card:
  if (!isLocked && license.plan && (dismissed || !justActivated)) {
    return null;
  }

  const handleActivate = async () => {
    const k = inputKey.trim().toUpperCase();
    if (!k) {
      setErrorMsg(isArabic ? "يرجى إدخال مفتاح الترخيص" : "Please enter a license key");
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await activateKey(k);
      if (res.success) {
        setJustActivated(res.state);
      } else {
        if (res.reason === "revoked") {
          setErrorMsg(
            isArabic
              ? "تم إلغاء مفتاح الترخيص هذا. يرجى التواصل مع الدعم الفني."
              : "This license key has been revoked. Please contact support."
          );
        } else if (res.reason === "expired") {
          setErrorMsg(
            isArabic
              ? "انتهت صلاحية مفتاح الترخيص. يرجى تجديد الاشتراك."
              : "This license key has expired. Please renew your subscription."
          );
        } else if (res.reason === "grace_expired") {
          setErrorMsg(
            isArabic
              ? "انتهت مهلة الـ 3 أيام للعمل دون اتصال. يرجى الاتصال بالإنترنت."
              : "The 3-day offline grace period has expired. Please connect to the internet."
          );
        } else if (res.reason === "offline") {
          setErrorMsg(
            isArabic
              ? "تعذر الاتصال بخادم التراخيص. تحقق من اتصال الإنترنت وحاول ثانية."
              : "Could not reach OTECH License server. Check your connection and try again."
          );
        } else {
          setErrorMsg(
            res.message ||
              (isArabic
                ? "مفتاح الترخيص غير صحيح أو غير موجود"
                : "Invalid license key or key not found")
          );
        }
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (isArabic
            ? "حدث خطأ أثناء التحقق من المفتاح"
            : "Error occurred while verifying key")
      );
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    const text = isArabic
      ? "مرحباً OTECH، أحتاج مساعدة بخصوص ترخيص البرنامج."
      : "Hello OTECH, I need help with software licensing.";
    const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
    if (typeof window !== "undefined") {
      window.open(url, "_blank");
    }
  };

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col justify-between p-6 sm:p-10 overflow-y-auto selection:bg-sky-500 selection:text-white"
    >
      {/* Top Bar: Brand + Language Toggle */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 font-bold text-lg text-white">
            O
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">
              OTECH
            </h1>
            <span className="text-[11px] text-slate-400 font-medium">
              {isArabic ? "الذكاء الاصطناعي للأعمال" : "Business AI Platform"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLanguageChoice(isArabic ? "en" : "ar")}
          className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span>{isArabic ? "English" : "العربية"}</span>
        </button>
      </div>

      {/* Main Section */}
      <div className="w-full max-w-3xl mx-auto my-auto py-8 flex flex-col items-center text-center">
        {justActivated ? (
          /* Success Screen showing plan + expiresAt */
          <div className="w-full max-w-lg bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-6 shadow-2xl shadow-emerald-500/10 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">
              {isArabic ? "تم تفعيل الترخيص بنجاح!" : "License Activated Successfully!"}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              {isArabic
                ? "تم التحقق من الترخيص وربطه بجهازك بنجاح."
                : "Your license has been verified and registered to this device."}
            </p>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-start space-y-2.5 text-xs mb-6">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">{isArabic ? "نوع الباقة:" : "Plan:"}</span>
                <span className="font-semibold text-sky-400">
                  {justActivated.plan === "cloud" ? "OTECH Cloud Always On" : "OTECH Local Appliance"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">{isArabic ? "مفتاح الترخيص:" : "Key:"}</span>
                <span className="font-mono text-slate-200">{maskLicenseKey(justActivated.key)}</span>
              </div>
              {justActivated.expiresAt && (
                <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">{isArabic ? "تاريخ الانتهاء:" : "Expires At:"}</span>
                  <span className="text-emerald-400 font-medium">
                    {new Date(justActivated.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              )}
              {justActivated.customer && (
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">{isArabic ? "المرخص له:" : "Licensed To:"}</span>
                  <span className="text-slate-200">
                    {justActivated.customer + (justActivated.shop ? ` (${justActivated.shop})` : "")}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              id="continue-to-workspace-btn"
              onClick={() => {
                setDismissed(true);
                onUnlocked?.();
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/20"
            >
              <span>{isArabic ? "متابعة إلى مساحة العمل" : "Continue to Workspace"}</span>
              {isArabic ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        ) : (
          <>
            <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 mb-4 shadow-inner">
              <Key className="w-8 h-8" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
              {isArabic ? "تفعيل ترخيص OTECH" : "Activate OTECH License"}
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto mb-8">
              {isArabic
                ? "أدخل مفتاح الترخيص المخصص لجهازك لفتح البوتات ومساحة العمل."
                : "Enter your dedicated OTECH license key to unlock your bots and workspace."}
            </p>

            {/* Existing License Status Warning if revoked/expired */}
            {license.status === "revoked" && (
              <div className="w-full max-w-lg mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3 text-start">
                <ShieldX className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {isArabic ? "تم إلغاء الترخيص الحالي" : "Current License Revoked"}
                  </p>
                  <p className="text-red-400/80 text-[11px]">
                    {isArabic
                      ? "تم إيقاف مفتاح الترخيص السابق. يرجى إدخال مفتاح جديد أو التواصل مع الدعم."
                      : "The previous license key was revoked. Please enter a valid key or contact support."}
                  </p>
                </div>
              </div>
            )}

            {license.status === "expired" && (
              <div className="w-full max-w-lg mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs flex items-center gap-3 text-start">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {isArabic ? "انتهت صلاحية الترخيص" : "License Expired"}
                  </p>
                  <p className="text-amber-400/80 text-[11px]">
                    {isArabic
                      ? "انتهت فترة الاشتراك لهذا المفتاح. يرجى التجديد أو إدخال مفتاح جديد."
                      : "The subscription for this key has expired. Please renew or enter a new key."}
                  </p>
                </div>
              </div>
            )}

            {/* Key Input Form */}
            <div className="w-full max-w-lg bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-3 text-white font-medium text-xs text-start">
                <Key className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{isArabic ? "مفتاح الترخيص (16 حرفاً):" : "License Key (16 characters):"}</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  id="otech-license-input"
                  dir="ltr"
                  placeholder="OTECH-JO-XXXX-XXXX"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleActivate();
                  }}
                  className="flex-1 bg-slate-950 border border-slate-700 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm font-mono tracking-widest text-white placeholder-slate-500 outline-none transition text-center sm:text-start"
                />
                <button
                  type="button"
                  id="otech-activate-btn"
                  disabled={loading}
                  onClick={() => void handleActivate()}
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shrink-0 disabled:opacity-50 cursor-pointer shadow-lg shadow-sky-600/20"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isArabic ? (
                    <ArrowLeft className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  <span>{isArabic ? "تفعيل الآن" : "Activate Now"}</span>
                </button>
              </div>

              {/* Feedback Messages */}
              {errorMsg && (
                <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 text-start">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Plan Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl mt-8 text-start">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center gap-2 mb-2 text-sky-400 font-semibold text-xs">
                  <Laptop className="w-4 h-4" />
                  <span>OTECH Local Appliance</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {isArabic
                    ? "تشغيل البوتات محلياً على جهازك بأعلى سرعة وخصوصية كاملة للبيانات، مع مهلة 3 أيام في حال انقطاع الإنترنت."
                    : "Run AI bots locally on your machine with 100% data privacy and 3-day offline grace period."}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center gap-2 mb-2 text-indigo-400 font-semibold text-xs">
                  <Cloud className="w-4 h-4" />
                  <span>OTECH Cloud Always On</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {isArabic
                    ? "سيرفر سحابي يعمل 24/7 دون الحاجة لإبقاء جهازك قيد التشغيل، مع دعم فني مباشر ومستمر."
                    : "Standalone 24/7 cloud server with continuous execution and direct technical support."}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Support */}
      <div className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800 text-xs text-slate-400 text-center sm:text-start">
        <div className="flex items-center gap-2">
          <span>
            {isArabic ? "مكتب عمان، الأردن • خدمة العملاء:" : "Amman Office, Jordan • Support:"}
          </span>
          <span dir="ltr" className="font-mono text-slate-300">
            +962 7 7680 1240
          </span>
        </div>
        <button
          type="button"
          onClick={openWhatsApp}
          className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition font-medium cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span>
            {isArabic ? "طلب مفتاح عبر واتساب" : "Request Key via WhatsApp"}
          </span>
        </button>
      </div>
    </div>
  );
}
