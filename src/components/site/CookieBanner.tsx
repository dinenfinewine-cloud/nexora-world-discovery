import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
const POLICY_PATHS = ["/privacy", "/cookies"];

export function CookieBanner() {
  const { pathname } = useLocation();
  const [mode, setMode] = useState<"hidden" | "banner" | "settings">("hidden");
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [gpc, setGpc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const onPolicyPage = POLICY_PATHS.includes(pathname);
  const blocking = mode !== "hidden" && !onPolicyPage;

  useEffect(() => {
    let alive = true;
    const check = () =>
      void needsAnswer(PURPOSES).then((needed) => {
        if (alive && needed) setMode((m) => (m === "hidden" ? "banner" : m));
      });
    check();
    const openSettings = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setAdvertising(readChoice("advertising") === "granted");
      setGpc((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      setMode("settings");
    };
    window.addEventListener("open-cookie-settings", openSettings);
    const off = onConsentChange(check);
    return () => {
      alive = false;
      window.removeEventListener("open-cookie-settings", openSettings);
      off();
    };
  }, []);

  useEffect(() => {
    const site = document.getElementById("site");
    if (!site) return;
    if (blocking) {
      site.setAttribute("inert", "");
      document.body.style.overflow = "hidden";
      panel.current?.querySelector("button")?.focus();
    } else {
      site.removeAttribute("inert");
      document.body.style.overflow = "";
    }
    site.style.paddingBottom = mode !== "hidden" && onPolicyPage ? `${panel.current?.offsetHeight ?? 0}px` : "";
    return () => {
      site.removeAttribute("inert");
      document.body.style.overflow = "";
      site.style.paddingBottom = "";
    };
  }, [blocking, mode, onPolicyPage]);

  if (mode === "hidden") return null;

  const answerAll = (choice: "granted" | "denied") => {
    saveChoices({ analytics: choice, advertising: choice });
    setMode("hidden");
  };
  const saveSettings = () => {
    saveChoices({ analytics: analytics ? "granted" : "denied", advertising: advertising ? "granted" : "denied" });
    setMode("hidden");
  };

  return (
    <div
      className={
        blocking
          ? "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          : "fixed inset-x-0 bottom-0 z-50 p-3"
      }
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal={blocking ? "true" : undefined}
        aria-labelledby="cookie-title"
        className="mx-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-card p-6 shadow-glow"
      >
        <h2 id="cookie-title" className="text-lg font-semibold">
          {mode === "settings" ? "Cookie settings" : "Your privacy choices"}
        </h2>

        {mode === "banner" ? (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              We count visits without identifying you. If you accept, we also measure clicks and other actions, and
              advertising partners may use cookies to show and measure ads. This helps us improve the site and measure
              our advertising. Read our{" "}
              <Link to="/privacy" className="underline underline-offset-4">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link to="/cookies" className="underline underline-offset-4">
                Cookie Policy
              </Link>
              .
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => answerAll("denied")}>
                Reject all
              </Button>
              <Button variant="outline" onClick={() => answerAll("granted")}>
                Accept all
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full text-muted-foreground"
              onClick={() => setMode("settings")}
            >
              Cookie settings
            </Button>
          </>
        ) : (
          <>
            {gpc && (
              <p className="mt-3 rounded-md bg-muted p-3 text-sm">
                Your browser's privacy signal applies, so optional tracking stays off.
              </p>
            )}
            <ul className="mt-4 space-y-4 text-sm">
              <li>
                <p className="font-medium">Necessary</p>
                <p className="text-muted-foreground">
                  Always on. Keeps the site working and remembers your sign-in and theme. We count visits without
                  identifying you.
                </p>
              </li>
              <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <label htmlFor="consent-analytics">
                  <span className="font-medium">Analytics, provided by Lovable</span>
                  <span className="block text-muted-foreground">Measures clicks and other actions on the site.</span>
                </label>
                <Switch
                  id="consent-analytics"
                  checked={!gpc && analytics}
                  disabled={gpc}
                  onCheckedChange={setAnalytics}
                />
              </li>
              <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <label htmlFor="consent-advertising">
                  <span className="font-medium">Advertising, provided by Google</span>
                  <span className="block text-muted-foreground">
                    Lets advertising partners use cookies to show and measure ads when ads are enabled.
                  </span>
                </label>
                <Switch
                  id="consent-advertising"
                  checked={!gpc && advertising}
                  disabled={gpc}
                  onCheckedChange={setAdvertising}
                />
              </li>
            </ul>
            <Button className="mt-5 w-full" onClick={saveSettings}>
              Save choices
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
