export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const PAD = 88;

/** 内容安全区：上边界与底部预留（底部留白用于叠字幕/商品卡/素材） */
export const SAFE = { top: 150, bottom: 720 };

export const C = {
  bg: "#0A0C11",
  ink: "#F5F7FA",
  sub: "#9AA3B2",
  dim: "#6E7787",
  faint: "#4A515E",
  line: "rgba(255,255,255,0.09)",
  blue: "#4C8DFF",
  violet: "#9B6BFF",
  cyan: "#22D3EE",
  amber: "#FFB347",
  coral: "#FF7A5A",
  card: "#12161F",
  cardLine: "#262C38",
  light: "#F2F4F8",
  lightSub: "#5B6472",
  darkInk: "#0B0E14",
};

export const FONT = "NotoSansSC, 'Noto Sans SC', sans-serif";

export const GRAD_BLUE = "linear-gradient(120deg,#4C8DFF,#9B6BFF)";
export const GRAD_AMBER = "linear-gradient(120deg,#FFB347,#FF7A5A)";

export const ACCENT = {
  blue: { main: C.blue, grad: GRAD_BLUE },
  amber: { main: C.amber, grad: GRAD_AMBER },
};
