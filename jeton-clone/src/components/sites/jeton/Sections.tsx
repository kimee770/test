"use client";

import { useRef } from "react";
import { ASSET, TESTIMONIALS, ext } from "./data";
import { AppButton, Button, LazyVideo, Tag } from "./primitives";
import { clamp, docTop, ease, lerp, progress, sample, useScrollFrame } from "./scroll";

/* -------------------------------------------------------------------------- */
/* "All your finances, in one app." over the 3D app video                     */
/* -------------------------------------------------------------------------- */
export function MobileAppHero() {
  return (
    <section className="_mobile-app-hero flex flex-col">
      <div className="background absolute inset-0">
        <LazyVideo className="_video-asset h-full w-full object-cover" src={`${ASSET}/videos/app-3d.mp4`} width={2880} height={2160} />
      </div>
      <div className="g-row relative color-white">
        <div className="g-col xxl-7 md-9 xs-16 flex flex-col gap-32-24">
          <h2 className="title-3 -medium">All your finances, in one app.</h2>
          <p className="subhead-2 -medium">Join 1M+ happy users today. </p>
          <div className="ctas flex gap-24">
            <Button href={ext("/personal/register")} label="Get Started" tone="neutral" variant="primary" />
          </div>
        </div>
      </div>
      <div className="g-row-full flex gap-24">
        <AppButton store="google-play" tone="neutral" />
        <AppButton store="app-store" tone="neutral" />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Jeton Card: video tilts/straightens into place (power2.out over 0.8vh).    */
/* -------------------------------------------------------------------------- */
export function CardOverview() {
  const video = useRef<HTMLVideoElement | null>(null);
  useScrollFrame(({ y, vh }) => {
    const v = video.current;
    if (!v) return;
    const top = docTop(v.parentElement ?? v);
    const start = top - vh;
    const p = ease.power2Out(progress(y, start, start + 0.8 * vh));
    v.style.transform =
      p >= 1 ? "translate(0px, 0px)" : `translate(0%, ${lerp(10, 0, p).toFixed(4)}%) rotate(${lerp(-2, 0, p).toFixed(4)}deg) scale(${lerp(0.9, 1, p).toFixed(4)})`;
  });
  return (
    <section className="_jeton-card-overview my-180-64">
      <div className="g-row justify-center text-center">
        <div className="g-col xxl-8 md-10 sm-12 xs-16">
          <Tag>Jeton Card</Tag>
          <h2 className="title-5 -medium mt-16 whitespace-pre-line">{"Contactless payments? Sure.\nSpending limits? Check.\nCard freezing? Also check."}</h2>
        </div>
      </div>
      <div className="g-row justify-center my-96-48">
        <div className="g-col xxl-10 md-12 sm-14 xs-16">
          <LazyVideo
            videoRef={(el) => void (video.current = el)}
            className="_video-asset media inset-0 block br-20-8 overflow-hidden"
            src={`${ASSET}/videos/card.mp4`}
            width={1960}
            height={1240}
            style={{ transform: "translate(0%, 10%) rotate(-2deg) scale(0.9)" }}
          />
        </div>
      </div>
      <div className="g-row justify-center text-center">
        <div className="g-col xxl-10 sm-12 xs-16 flex flex-col items-center gap-32-24 -medium">
          <h3 className="title-3">Jeton Card: Your Go-To for Every Purchase</h3>
          <p className="subhead-2 w-cols-6 md-w-cols-8 sm-w-cols-10 xs-w-cols-16" />
          <div className="flex justify-center gap-8">
            <Button href={ext("/personal/register")} label="Learn more" tone="orange" variant="primary" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Testimonials: background parallax (±6.6vh) and cards un-stacking.          */
/* Cards 2-4 start stacked behind the first (raised, scaled, top-clipped) and */
/* follow the scroll 1:1 until they reach their place.                        */
/* -------------------------------------------------------------------------- */
const CARD_SHIFT = [0, 138.918, 325.835, 512.753];

export function Testimonials() {
  const section = useRef<HTMLElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useScrollFrame(({ y, vh }) => {
    const s = section.current;
    if (!s) return;
    const top = docTop(s);
    const p = progress(y, top - vh, top + s.offsetHeight);
    if (img.current) img.current.style.transform = `translate3d(0px, ${lerp(-0.066, 0.066, p) * vh}px, 0px)`;

    const listTop = list.current ? docTop(list.current) : top;
    const travelled = y - (listTop - 0.7 * vh);
    cards.current.forEach((c, i) => {
      if (!c || i === 0) return;
      const remaining = Math.max(0, CARD_SHIFT[i] - Math.max(0, travelled));
      const f = remaining / CARD_SHIFT[i];
      const clip = clamp(remaining - 125, 0, 48);
      c.style.transform = remaining === 0 ? "translate(0px, 0px)" : `translate3d(0px, ${-remaining}px, 0px) scale(${(1 - 0.07 * i * f).toFixed(4)})`;
      c.style.clipPath = clip > 0 ? `inset(${clip.toFixed(2)}px 0px 0px)` : "none";
    });
  });

  return (
    <section ref={section} className="_client-testimonials relative pb-120-64">
      <div className="background absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={img}
          src={`${ASSET}/images/testimonials-bg.webp`}
          width={4000}
          height={2667}
          alt="Hear it from our clients"
          className="absolute inset-0 object-cover ~t"
          loading="lazy"
        />
      </div>
      <div className="g-row justify-center text-center color-orange-25">
        <h2 className="g-col xxl-10 md-12 xs-16 title-3 xs-title-4 -medium mt-80 mb-120-64">Hear it from our clients</h2>
      </div>
      <ul ref={list} className="cards w-cols-4 lg-w-cols-6 sm-w-cols-8 xs-w-cols-15 mx-auto color-white body -book relative">
        {TESTIMONIALS.map((t, i) => (
          <li key={t.name}>
            <div
              className="card ~t"
              ref={(el) => void (cards.current[i] = el)}
              style={i ? { transform: `translate(0px, ${-CARD_SHIFT[i]}px) scale(${1 - 0.07 * i})`, clipPath: i > 1 ? "inset(48px 0px 0px)" : undefined } : undefined}
            >
              <p>{t.title}</p>
              <p className="opacity-70">{t.text}</p>
              <div className="flex gap-8 items-center mt-16">
                <span
                  className="_avatar inline-flex place-center br-full"
                  style={{ "--color": "#360802", "--background-color": t.bg } as React.CSSProperties}
                >
                  <span className="body">{t.initials}</span>
                </span>
                <span>{t.name}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* "Millions of users, plus you.": an orange copy covers the white one and    */
/* its bottom edge folds up into a chevron as the section arrives.            */
/* Curves sampled from jeton.com (t = 0 at top - 0.98vh, 1 at top + 0.07vh).  */
/* -------------------------------------------------------------------------- */
const EDGE: [number, number][] = [
  [0, 100],
  [0.053, 99.97],
  [0.211, 98.73],
  [0.368, 93.68],
  [0.526, 82.13],
  [0.616, 71.24],
  [0.684, 61.37],
  [0.775, 43.83],
  [0.842, 28.72],
  [0.87, 21.09],
  [0.933, 2.94],
  [1, 0],
];
const TIP: [number, number][] = [
  [0, 100],
  [0.053, 81.03],
  [0.211, 59.25],
  [0.368, 43.44],
  [0.526, 30.14],
  [0.616, 23.06],
  [0.684, 18.32],
  [0.775, 11.9],
  [0.842, 7.55],
  [0.87, 5.63],
  [0.933, 1.6],
  [1, 1],
];

export function ExtraBoldHero() {
  const section = useRef<HTMLElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  useScrollFrame(({ y, vh }) => {
    const s = section.current;
    const c = cover.current;
    if (!s || !c) return;
    const top = docTop(s);
    const t = progress(y, top - 0.98 * vh, top + 0.07 * vh);
    const e = sample(EDGE, t);
    const tip = sample(TIP, t);
    c.style.clipPath = `polygon(0% -1%, 100% -1%, 100% ${e}%, 50% ${tip}%, 50% ${tip}%, 0% ${e}%)`;
  });
  const content = (
    <>
      <span className="phrase">Millions of users,</span> <span className="phrase">plus you.</span>
    </>
  );
  return (
    <section ref={section} className="_extra-bold-hero grid-stack">
      <div className="flex flex-col items-center text-center py-216-140 color-orange background-white">
        <h2 className="title-1 -medium w-cols-12 xxl-w-cols-14 xl-w-cols-16">{content}</h2>
        <p className="subhead-2 -medium w-cols-10 xs-w-cols-12 mt-64-24">You are in good company.</p>
        <div className="flex gap-24 mt-64-48">
          <AppButton store="app-store" tone="orange" />
          <AppButton store="google-play" tone="orange" />
        </div>
      </div>
      <div
        ref={cover}
        aria-hidden="true"
        inert
        className="flex flex-col items-center text-center py-216-140 color-white background-orange"
        style={{ clipPath: "polygon(0% -1%, 100% -1%, 100% 100%, 50% 100%, 50% 100%, 0% 100%)" }}
      >
        <div className="title-1 -medium w-cols-12 xxl-w-cols-14 xl-w-cols-16 text-balance">{content}</div>
        <div className="subhead-2 -medium w-cols-10 xs-w-cols-12 mt-64-24">You are in good company.</div>
        <div className="flex gap-24 mt-64-48">
          {(["app-store", "google-play"] as const).map((s) => (
            <span key={s} className="_app-button" data-button="" data-tone="neutral" data-variant="outline">
              <div data-button-background="" />
              <div className="outline absolute inset-0" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="absolute inset-0" src={`${ASSET}/icons/${s}-neutral.svg`} alt="" width={148} height={44} />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
