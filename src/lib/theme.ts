// 色の切りかえ（ポップ／夜の自習室）。色そのものは globals.css の html[data-theme="night"]
export type Theme = "pop" | "night";

const KEY = "rk:theme"; // 記録のリセット（yq:）では消えない
const BAR: Record<Theme, string> = { pop: "#ffffff", night: "#1b1a2e" };

/** 画面が出る前に <head> で実行する */
export const THEME_BOOT = `try{if(localStorage.getItem("${KEY}")==="night"){document.documentElement.dataset.theme="night";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="${BAR.night}"}}catch(e){}`;

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "night" ? "night" : "pop";
}

export function applyTheme(t: Theme): void {
  if (t === "night") document.documentElement.dataset.theme = "night";
  else delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[t]);
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* 保存できなくても、この画面では切りかわる */
  }
}
