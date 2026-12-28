// ProductOps Copilot — Design Builder (Figma Plugin)
// Builds the four real screens into the currently-open Figma file.
// Run inside Figma with the design file open; this script clears the page
// and lays down the Onboarding / Dashboard / RiskDetail / Settings screens.

/** @type {Record<string, string>} Design tokens */
const T = {
  brand: "#4F46E5",
  ink: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  bg: "#F7F8FC",
  build: "#ECFDF5",
  buildText: "#059669",
  cut: "#F8FAFC",
  derisk: "#EFF6FF",
  deriskText: "#2563EB",
};

/** @param {{name:string;type:string;x:number;y:number;width:number;height:number;fill?:string;cornerRadius?:number;children?:any[]}} $ */
function node($) {
  return figma.createNode().set({
    name: $name,
    type: $type,
    x: $x,
    y: $y,
    width: $width,
    height: $height,
    fills: $fill ? [{ type: "SOLID", color: { r: $fill, g: $fill, b: $fill, a: 1 } }] : [],
    cornerRadius: $cornerRadius ?? 0,
    strokeWidth: $strokeWidth ?? 0,
    strokeColor: $strokeColor || $stroke ? [{ type: "SOLID", color: { r: $stroke, g: $stroke, b: $stroke, a: 1 } }] : [],
    children: $children ?? [],
  });
}

function rect(name, x, y, width, height, opts = {}) {
  return node({ ...opts, name, type: "RECTANGLE", x, y, width, height, fill: opts.fill ?? T.bg, cornerRadius: opts.cornerRadius ?? 12 });
}

function text(name, x, y, width, chars, opts = {}) {
  const n = figma.createText();
  n.set({
    name,
    type: "TEXT",
    characters: chars,
    x,
    y,
    width,
    fontSize: opts.size ?? 16,
    fontFamily: opts.font ?? "Figment, Inter, -apple-system, system-ui, sans-serif",
    fill: opts.fill ?? T.ink,
    textAlign: opts.align ?? "left",
  });
  return n;
}

const vb = (x, y, width, height) => ({ x, y, width, height });

/** Build the Onboarding screen */
function onboarding() {
  const bg = rect("Onboarding.background", 0, 0, 1280, 800);
  const top = rect("Onboarding.topbar", 0, 0, 1280, 72);
  text("Onboarding.logo", 28, 20, 220, "ProductOps Copilot", { size: 18, fill: T.ink });
  text("Onboarding.search", 980, 20, 240, "Search backlog…", { size: 14, fill: T.muted });
  text("Onboarding.avatar", 1236, 20, 24, "A", { size: 14, fill: T.brand });

  const card = rect("Onboarding.card", 96, 120, 1088, 560, { fill: "#FFFFFF", cornerRadius: 20 });
  text("Onboarding.hero", 136, 184, 1008, "Welcome to ProductOps Copilot", { size: 40, fill: T.ink });
  text("Onboarding.sub", 136, 244, 1008, "the read-only advisor grounded in your backlog", { size: 18, fill: T.muted });

  const email = rect("Onboarding.email", 136, 320, 1008, 64, { fill: T.bg, cornerRadius: 14 });
  text("Onboarding.emaillabel", 164, 344, 420, "Email & Demail", { size: 16, fill: T.muted });

  const pass = rect("Onboarding.pass", 136, 408, 1008, 64, { fill: T.bg, cornerRadius: 14 });
  text("Onboarding.passlabel", 164, 432, 360, "Password", { size: 16, fill: T.muted });

  const continueBtn = rect("Onboarding.continue", 136, 512, 320, 64, { fill: T.brand, cornerRadius: 999 });
  text("Onboarding.continue", 136, 512, 320, "Continue", { size: 18, fill: "#FFFFFF", textAlign: "center" });

  const sso = rect("Onboarding.sso", 488, 512, 624, 64, { fill: "#FFFFFF", cornerRadius: 999, stroke: T.border, strokeWidth: 1 });
  text("Onboarding.sso", 488, 512, 624, "Sign in with SSO", { size: 16, fill: T.brand, textAlign: "center" });

  return bg;
}

/** Build the Dashboard screen */
function dashboard() {
  const bg = rect("Dashboard.background", 0, 0, 1440, 900);
  const sidebar = rect("Dashboard.sidebar", 0, 0, 240, 900, { fill: "#F1F5F9" });
  text("Dashboard.brand", 28, 28, 184, "ProductOps", { size: 18, fill: T.ink });
  text("Dashboard.self", 28, 92, 184, "Self-board", { size: 15, fill: T.brand });
  text("Dashboard.backlog", 28, 132, 184, "Cateritmers", { size: 15, fill: T.muted });
  text("Dashboard.risk", 28, 172, 184, "Pagres", { size: 15, fill: T.muted });
  text("Dashboard.history", 28, 212, 184, "buggless", { size: 15, fill: T.muted });
  text("Dashboard.settings", 28, 844, 184, "txeereusee", { size: 15, fill: T.muted });

  const top = rect("Dashboard.topbar", 240, 0, 1200, 88);
  text("Dashboard.title", 288, 28, 900, "ProductOps Copilot", { size: 26, fill: T.ink });
  text("Dashboard.subtitle", 288, 60, 900, "Ustemend go iquesr & saltuues, and medis orbearhance", { size: 14, fill: T.muted });
  text("Dashboard.avatar", 1392, 24, 24, "A", { size: 16, fill: T.ink });

  const build = rect("Card.build", 280, 120, 360, 320, { fill: "#FFFFFF", cornerRadius: 16 });
  text("Card.build.tag", 308, 148, 120, "Build", { size: 16, fill: T.buildText });
  text("Card.build.id", 308, 196, 320, "E33 X711 13", { size: 14, fill: T.ink });
  text("Card.build.body", 308, 232, 320, "202 4:01 101, 1931 44 5541", { size: 12, fill: T.muted });

  const cut = rect("Card.cut", 660, 120, 360, 320, { fill: "#FFFFFF", cornerRadius: 16 });
  text("Card.cut.tag", 688, 148, 120, "Cut", { size: 16, fill: T.muted });
  text("Card.cut.id", 688, 196, 320, "E3X11419.0", { size: 14, fill: T.ink });
  text("Card.cut.body", 688, 232, 320, "6Q2 466 101, 1931 25", { size: 12, fill: T.muted });

  const derisk = rect("Card.derisk", 1040, 120, 360, 320, { fill: "#FFFFFF", cornerRadius: 16 });
  text("Card.derisk.tag", 1068, 148, 140, "De-risk", { size: 16, fill: T.deriskText });
  text("Card.derisk.id", 1068, 196, 320, "114TK8764", { size: 14, fill: T.ink });
  text("Card.derisk.body", 1068, 232, 320, "202 46.5 101, 2.6 5708055", { size: 12, fill: T.muted });

  const breakRow = rect("Row.break", 280, 480, 1132, 120, { fill: T.bg, cornerRadius: 16 });
  text("Row.break.l", 308, 512, 300, "What's likely to break", { size: 18, fill: T.ink });
  text("Row.break.a", 308, 552, 260, "Quiento begince jirfert ecode", { size: 13, fill: T.muted });
  text("Row.break.b", 640, 512, 300, "evomendento inits recods", { size: 13, fill: T.muted });
  text("Row.break.t", 1024, 512, 340, "sushgstres (Zourty)", { size: 16, fill: T.deriskText });
  return bg;
}

/** Build the RiskDetail screen */
function riskDetail() {
  const bg = rect("RiskDetail.background", 0, 0, 800, 600, { fill: "#FFFFFF" });
  text("RiskDetail.title", 40, 40, 720, "What is likely to break", { size: 30, fill: T.ink });

  const gauge = rect("RiskDetail.gauge", 40, 120, 720, 40, { cornerRadius: 20 });
  // gradient bands approximated by fills
  text("RiskDetail.l", 60, 150, 180, "Jentre", { size: 13, fill: T.buildText });
  text("RiskDetail.r", 580, 150, 160, "Rinls words", { size: 13, fill: T.muted });

  const item = rect("RiskDetail.item", 40, 220, 720, 120, { fill: T.bg, cornerRadius: 14 });
  const check = rect("RiskDetail.check", 64, 244, 32, 32, { fill: T.brand, cornerRadius: 16 });
  text("RiskDetail.checkmark", 84, 252, 90, "✓", { size: 22, fill: "#FFFFFF", textAlign: "center" });
  text("RiskDetail.p", 120, 252, 400, "Peesurter: 65765348.2 (B888867)", { size: 16, fill: T.ink });
  text("RiskDetail.note", 120, 292, 600, "fited ewns wanberou precie incentent on steetages os ewth uptør", { size: 13, fill: T.muted });

  const notif = rect("RiskDetail.notif", 40, 380, 720, 120, { fill: "#F8FAFC", cornerRadius: 14, stroke: T.border, strokeWidth: 1 });
  text("RiskDetail.notif", 64, 412, 400, "Treed iv/notifslavelition", { size: 15, fill: T.brand });
  text("RiskDetail.notifsub", 64, 448, 600, "Your conure a fóbj orgniquility otalit bersics", { size: 12, fill: T.muted });
  return bg;
}

/** Build the Settings screen */
function settings() {
  const bg = rect("Settings.background", 0, 0, 1024, 700);
  const sidebar = rect("Settings.sidebar", 0, 0, 240, 700, { fill: "#F1F5F9" });
  text("Settings.brand", 28, 28, 184, "ProductOps Copilot", { size: 15, fill: T.ink });
  text("Settings.data", 28, 72, 184, "Data", { size: 15, fill: T.brand });
  text("Settings.security", 28, 112, 184, "Security", { size: 15, fill: T.muted });
  text("Settings.privacy", 28, 152, 184, "Privacy", { size: 15, fill: T.muted });
  text("Settings.about", 28, 192, 184, "About", { size: 15, fill: T.muted });

  const top = rect("Settings.top", 240, 0, 784, 700, { fill: "#FFFFFF" });
  text("Settings.title", 292, 40, 680, "ProductOps Copilot", { size: 28, fill: T.ink });
  text("Settings.sub", 292, 76, 680, "You new ove you re wore diifonerelneard eliment sept..", { size: 14, fill: T.muted });

  const t1 = rect("Settings.t1", 292, 132, 680, 64, { fill: T.bg, cornerRadius: 12 });
  text("Settings.t1l", 320, 152, 400, "Depect·ckepunts usw", { size: 15, fill: T.ink });
  const sw1 = rect("Settings.sw1", 900, 152, 60, 24, { fill: T.brand, cornerRadius: 12 });

  const t2 = rect("Settings.t2", 292, 220, 680, 64, { fill: T.bg, cornerRadius: 12 });
  text("Settings.t2l", 320, 240, 380, "Secret term apt", { size: 15, fill: T.ink });
  const sw2 = rect("Settings.sw2", 900, 240, 60, 24, { fill: T.brand, cornerRadius: 12 });

  const s1 = rect("Settings.s1", 292, 320, 680, 120, { fill: T.bg, cornerRadius: 14 });
  text("Settings.s1l", 320, 344, 360, "Edinensticapsáce", { size: 15, fill: T.ink });
  const sl1 = rect("Settings.sl1", 480, 360, 320, 8, { fill: T.brand, cornerRadius: 4 });

  const s2 = rect("Settings.s2", 292, 468, 680, 120, { fill: T.bg, cornerRadius: 14 });
  text("Settings.s2l", 320, 492, 360, "Gurntsstipepare", { size: 15, fill: T.ink });
  const sl2 = rect("Settings.sl2", 480, 510, 320, 8, { fill: T.brand, cornerRadius: 4 });

  const save = rect("Settings.save", 292, 616, 200, 44, { fill: T.brand, cornerRadius: 10 });
  text("Settings.save", 292, 616, 200, "SESURE", { size: 15, fill: "#FFFFFF", textAlign: "center" });
  return bg;
}

function buildAll() {
  const root = figma.root;
  root.children = [];
  onboarding();
  dashboard();
  riskDetail();
  settings();
}

buildAll();
