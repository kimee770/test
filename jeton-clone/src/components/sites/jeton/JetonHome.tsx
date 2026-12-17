"use client";

import { useState, useSyncExternalStore } from "react";
import { ext } from "./data";
import { ExchangeCalculator } from "./ExchangeCalculator";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { HeroIntroduction } from "./HeroIntroduction";
import { Navbar } from "./Navbar";
import { ScrollProvider } from "./scroll";
import {
  CardOverview,
  ExtraBoldHero,
  MobileAppHero,
  Testimonials,
} from "./Sections";
import { Walkthrough } from "./Walkthrough";

const COOKIE_KEY = "jeton-clone-cookie-notice";

function CookieNotice() {
  const stored = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(COOKIE_KEY) === "1",
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);
  if (stored || dismissed) return null;
  return (
    <aside className="cookie-notice" role="region" aria-label="Cookie notice">
      <div className="cookie-notice__inner">
        <p className="cookie-notice__text">
          We use cookies that are strictly necessary to sign you in, keep your
          session secure, recognise your device and remember your language,
          together with analytics and advertising cookies that help us measure
          and improve our marketing.{" "}
          <a className="cookie-notice__link" href={ext("/cookie-policy")}>
            Cookie Policy
          </a>
          .
        </p>
        <button
          className="cookie-notice__cta"
          type="button"
          onClick={() => {
            localStorage.setItem(COOKIE_KEY, "1");
            setDismissed(true);
          }}
        >
          Got it
        </button>
      </div>
    </aside>
  );
}

export function JetonHome() {
  return (
    <ScrollProvider>
      <CookieNotice />
      <div className="landing-root">
        <Navbar />
        <div className="_page" data-slug="/" data-name="Home">
          <div className="page-slot">
            <Hero />
            <main>
              <HeroIntroduction />
              <Walkthrough />
              <MobileAppHero />
              <CardOverview />
              <ExchangeCalculator />
              <Testimonials />
              <ExtraBoldHero />
            </main>
            <Footer />
          </div>
        </div>
      </div>
    </ScrollProvider>
  );
}
