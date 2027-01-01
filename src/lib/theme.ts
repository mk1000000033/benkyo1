// 色の切りかえ。色そのものは globals.css の html[data-theme="…"]（ポップは data-theme なし）
export const THEMES = [
  { id: "pop", emoji: "🍬", name: "ポップ", swatch: ["#ffffff", "#ff6fae", "#9b7bff"] },
  { id: "morning", emoji: "☀️", name: "朝の自習室", swatch: ["#ddf0ff", "#ffc93c", "#2a2850"] },
  { id: "ramune", emoji: "🫧", name: "ラムネ", swatch: ["#d9f7ee", "#007c89", "#ff8fb8"] },
  { id: "night", emoji: "🌙", name: "夜の自習室", swatch: ["#1b1a2e", "#ffd37a", "#b5a8ff"] },
] as const;

export type Theme = (typeof THEMES)[number]["id"];

const KEY = "rk:theme"; // 記録のリセット（yq:）では消えない
const NIGHT_BAR = "#1b1a2e";

/** 画面が出る前に <head> で実行する */
export const THEME_BOOT = `try{var t=localStorage.getItem("${KEY}");if(${JSON.stringify(THEMES.slice(1).map((t) => t.id))}.indexOf(t)>=0){document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m&&t==="night")m.content="${NIGHT_BAR}"}}catch(e){}`;

export function currentTheme(): Theme {
  return THEMES.find((t) => t.id === document.documentElement.dataset.theme)?.id ?? "pop";
}

export function applyTheme(t: Theme): void {
  if (t === "pop") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "night" ? NIGHT_BAR : "#ffffff");
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* 保存できなくても、この画面では切りかわる */
  }
}
