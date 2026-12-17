// Content captured from https://www.jeton.com/ (English homepage).

export const SITE = "https://www.jeton.com";
export const ASSET = "/sites/jeton";

export const APP_STORE_URL = "https://apps.apple.com/us/app/jeton/id6499320378";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.jeton.app";

/** Pages outside the cloned scope point back to the source site. */
export const ext = (path: string) => (path.startsWith("http") ? path : `${SITE}${path}`);

export type MenuLink = { label: string; href: string; thumb: string };
export type MenuGroup = { label: string; links: MenuLink[] };

export const MENU: MenuGroup[] = [
  {
    label: "Personal",
    links: [
      { label: "Jeton Card", href: "/jeton-card", thumb: "jeton-card.jpg" },
      { label: "Fees", href: "/fees", thumb: "fees.jpg" },
    ],
  },
  {
    label: "Business",
    links: [
      { label: "Business Banking", href: "/business", thumb: "business.webp" },
      { label: "Growth Network", href: "/business/growth-network", thumb: "growth.webp" },
    ],
  },
  {
    label: "Company",
    links: [
      { label: "About", href: "/about", thumb: "about.jpg" },
      { label: "Newsroom", href: "/newsroom", thumb: "newsroom.jpg" },
      { label: "Partnerships", href: "/partnerships", thumb: "partnerships.jpg" },
      { label: "Media Assets", href: "/media-assets", thumb: "media-assets.jpg" },
      { label: "Release Notes", href: "/release-notes", thumb: "release-notes.jpg" },
    ],
  },
];

export type AuthPanel = {
  trigger: string;
  href: string;
  variant: "outline" | "primary";
  caption: string;
  note: string;
  items: { title: string; sub: string; href: string; art: string; kind: "personal" | "corporate" }[];
};

export const AUTH: AuthPanel[] = [
  {
    trigger: "Sign up",
    href: "/personal/register",
    variant: "outline",
    caption: "Open an account",
    note: "Takes about 3 minutes — no paperwork",
    items: [
      { title: "Jeton Individual", sub: "For you and your money", href: "/personal/register", art: "card-personal.svg", kind: "personal" },
      { title: "Jeton Business", sub: "For companies and teams", href: "/corporate/register", art: "card-corporate.svg", kind: "corporate" },
    ],
  },
  {
    trigger: "Login",
    href: "/personal/login",
    variant: "primary",
    caption: "Choose how you bank",
    note: "Device verification and a 6-digit PIN on every sign-in",
    items: [
      { title: "Jeton Individual", sub: "For you and your money", href: "/personal/login", art: "card-personal.svg", kind: "personal" },
      { title: "Jeton Business", sub: "For companies and teams", href: "/corporate/login", art: "card-corporate.svg", kind: "corporate" },
    ],
  },
];

export const LANGUAGES = [
  { code: "en", flag: "gb", label: "English" },
  { code: "es", flag: "es", label: "Español" },
  { code: "de", flag: "de", label: "Deutsch" },
  { code: "fr", flag: "fr", label: "Français" },
  { code: "it", flag: "it", label: "Italiano" },
  { code: "no", flag: "no", label: "Norsk" },
  { code: "pt", flag: "pt", label: "Português" },
  { code: "ja", flag: "jp", label: "日本語" },
];

export const SNIPPETS = [
  { src: "deposit.png", w: 600, h: 500, alt: "Deposit snippet" },
  { src: "send-1.png", w: 660, h: 684, alt: "Send snippet" },
  { src: "pay.png", w: 720, h: 720, alt: "Pay snippet" },
  { src: "send-2.png", w: 660, h: 627, alt: "Send snippet" },
  { src: "exchange.png", w: 660, h: 660, alt: "Exchange snippet" },
];

export const TAGLINES = [
  { label: "Add", color: "#34C771", icon: "plus" },
  { label: "Send", color: "#477EE9", icon: "send" },
  { label: "Exchange", color: "#FB2D54", icon: "exchange" },
] as const;

export const WALKTHROUGH_STEPS = [
  { label: "Account", video: "slide-1.mp4" },
  { label: "Add", video: "slide-2.mp4" },
  { label: "Method", video: "slide-3.mp4" },
  { label: "Review", video: "slide-4.mp4" },
  { label: "Done", video: "slide-5.mp4" },
];

export const WALKTHROUGH_FEATURES = [
  { step: 1, position: "left", title: "Move your money across Europe ", text: "Send money anywhere in the EU, effortlessly." },
  { step: 2, position: "right", title: "Add or send in a few taps", text: "Easily add or send money from your account. " },
  { step: 3, position: "left", title: "50+ payment methods across Europe", text: "Jeton is seamlessly connected with more than 25 countries, and 50 payment methods. " },
  { step: 4, position: "right", title: "Fast and safe transactions ", text: "Fast and safe transactions at your fingertips. " },
] as const;

export const TESTIMONIALS = [
  {
    title: "Recommended",
    text: "Very happy with the app. Does what it says, simple payments and transactions. Quick account verification and withdrawals. 24/7 support available. ",
    initials: "VK",
    name: "Vamsi K.",
    bg: "#BCFFBB",
  },
  { title: "Awesome app very user friendly", text: "Would highly recommend Jeton to my friends. ", initials: "LA", name: "Leonie A.", bg: "#BBD2FF" },
  {
    title: "The best payment solution for German customers",
    text: "I've been a Jeton user for a few years!\nThe support was always great and I'm always able to make my payments to the websites I want with no problem.",
    initials: "KR",
    name: "Karl R.",
    bg: "#F5FFBB",
  },
  {
    title: "Easy and Fast",
    text: "Great app for fast and easy transfers. I have been using Jeton for a while now without any problem. I have recently started using their Jeton Card for my everyday purchases too. ",
    initials: "DP",
    name: "Dennis P.",
    bg: "#FFBBF0",
  },
];

export const FOOTER_LINKS: { label: string; links: { label: string; href: string }[] }[] = [
  { label: "Get Started", links: [{ label: "Sign up", href: "/personal/register" }, { label: "Login", href: "/personal/login" }] },
  {
    label: "Discover",
    links: [
      { label: "Jeton Card", href: "/jeton-card" },
      { label: "Fees", href: "/fees" },
      { label: "Business", href: "/business" },
      { label: "Growth Network", href: "/business/growth-network" },
    ],
  },
  {
    label: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Newsroom", href: "/newsroom" },
      { label: "Partnerships", href: "/partnerships" },
      { label: "Media Assets", href: "/media-assets" },
      { label: "Promotions", href: "/promotions" },
      { label: "Jeton USA", href: "https://www.jeton.us/" },
    ],
  },
  {
    label: "Legal",
    links: [
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms and Conditions", href: "/terms-and-conditions" },
      { label: "AML Policy", href: "/aml-policy" },
      { label: "Complaints Handling Policy", href: "/complaints-handling-policy-page" },
      { label: "Licenses and Regulations", href: "/licenses" },
    ],
  },
  {
    label: "Help",
    links: [
      { label: "Developers", href: "/developer/" },
      { label: "FAQ", href: "/faq" },
      { label: "Support", href: "/support" },
      { label: "Release Notes", href: "/release-notes" },
    ],
  },
];

export const BADGES = [
  { src: "ukas.png", w: 102, alt: "UKAS Management Systems badge" },
  { src: "cyber-essentials.png", w: 117, alt: "Cyber Essentials Certified badge" },
  { src: "iso-27001.png", w: 128, alt: "ISO 27001 Certified badge" },
  { src: "eba.png", w: 491, alt: "EBA Associate Member/ EBA Standard Ecosystem Partner of the Euro Banking Association" },
  { src: "ft-1000.png", w: 591, alt: "FT 1000 Europe's fastest growing companies 2024 & 2025 badge" },
  { src: "cyber-essentials-plus.png", w: 105, alt: "Cyber Essentials Certified Plus badge" },
];

export const PARTNERS = [
  { bg: "west-ham-bg.png", bgW: 1530, bgH: 840, badge: "west-ham-badge.png", badgeW: 664, badgeH: 160, color: "#7a2739", alt: "West ham" },
  { bg: "ambassadors-bg.jpg", bgW: 1022, bgH: 560, badge: "ambassadors-badge.png", badgeW: 538, badgeH: 120, color: "#f73b20", alt: "Brand Ambassadors" },
];

export const LEGAL =
  "Jeton Bank is licensed and authorised by the Financial Services Unit, Ministry of Finance of the Commonwealth of Dominica, licensed as a banking institution under the International Banking Act, fully authorised to provide services to clients worldwide, under the prudential supervision of the Financial Services Unit. Jeton Bank is registered in the Commonwealth of Dominica, Company Number 2022/C0175, with its registered address at 1st Floor, 43 Great George Street, Roseau, Commonwealth of Dominica, Post Code: 00109-8000.Jeton Bank is a member of Swift™, Swift Code: JETODMD2 LEI Code 894500XGIX3R4HCIOC29.";
