// 効果音（音のファイルは使わず、ブラウザで音を作って鳴らす）
//   iPhone では、タップした瞬間に呼ばないと鳴らないので、必ずボタンの処理の中から呼ぶこと。
const KEY = "rk:sound"; // 記録のリセット（yq:）では消えない
const EVENT = "rk:sound-change";

/** [高さ(Hz), 始まり(秒), 長さ(秒), 音量] */
type Note = [number, number, number, number?];

let ctx: AudioContext | null = null;
let watching = false;

/** 今の音の出口を捨てる（次に鳴らすとき、新しく作り直す） */
function discard() {
  const old = ctx;
  ctx = null;
  if (old && old.state !== "closed") void old.close().catch(() => {});
}

/**
 * 音の出口を用意する。
 *   iPhone では、アプリの切りかえ・画面ロック・電話などのあとに音の出口が止まり、
 *   resume() しても戻らないことや、"running" と言いながら鳴らないことがある。
 *   そのため、画面を離れたら捨てて作り直し、鳴らしたのに時計が進まないときも捨てる。
 */
function getContext(): AudioContext {
  if (!watching) {
    watching = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") discard();
    });
    window.addEventListener("pagehide", discard);
  }
  // "interrupted" は Safari だけの状態（電話や Siri で止められた）
  if (ctx && ["closed", "interrupted"].includes(ctx.state as string)) discard();
  const c = (ctx ??= new AudioContext());
  if (c.state !== "running") void c.resume().catch(() => {});
  const before = c.currentTime;
  setTimeout(() => {
    if (ctx === c && (c.state !== "running" || c.currentTime === before)) discard();
  }, 500);
  return c;
}

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* noop */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onSoundChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}

function play(notes: Note[], type: OscillatorType = "triangle") {
  if (typeof window === "undefined" || !isSoundOn()) return;
  try {
    const ctx = getContext();
    const t0 = ctx.currentTime + 0.01;
    for (const [freq, at, len, vol = 0.16] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + at);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + len + 0.02);
    }
  } catch {
    /* 音が出せない環境では何もしない */
  }
}

const up = (f: number, semitones: number) => f * 2 ** (semitones / 12);

export const sfx = {
  /** 選択肢をタップ */
  tap: () => play([[880, 0, 0.05, 0.05]], "sine"),
  /** 正解（ピンポン）。連続正解で少しずつ高くなる */
  correct: (combo = 1) => {
    const s = Math.min(Math.max(combo, 1) - 1, 7);
    play([[up(988, s), 0, 0.14], [up(1319, s), 0.1, 0.32]]);
  },
  /** 不正解（がっかりしすぎない、やわらかい音） */
  wrong: () => play([[330, 0, 0.16, 0.12], [262, 0.13, 0.28, 0.12]], "sine"),
  /** ノルマ達成・昇進（正解音のあとに鳴る） */
  bonus: () => play([[784, 0.45, 0.12], [988, 0.55, 0.12], [1175, 0.65, 0.12], [1568, 0.75, 0.45]]),
  /** 結果発表 */
  finish: (rate: number, legend = false) => {
    if (legend) {
      // 殿堂入り：ファンファーレのあとに、キラキラと上がっていく
      play([[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.3], [880, 0.66, 0.16], [1047, 0.8, 0.16], [1319, 0.94, 0.8], [1047, 0.94, 0.8, 0.1], [784, 0.94, 0.8, 0.08]]);
      play([1568, 1760, 2093, 2349, 2637, 3136].map((f, i): Note => [f, 1.15 + i * 0.09, 0.4, 0.06]), "sine");
      return;
    }
    if (rate >= 1) play([[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.2], [784, 0.54, 0.12], [1047, 0.66, 0.6], [1319, 0.66, 0.6, 0.1]]);
    else if (rate >= 0.6) play([[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.45]]);
    else play([[392, 0, 0.18, 0.12], [440, 0.16, 0.18, 0.12], [523, 0.32, 0.4, 0.12]], "sine");
  },
};

/** 回答したときの音（お祝いがあれば続けて鳴らす） */
export function playAnswerSound(isCorrect: boolean, combo: number, celebrate: boolean) {
  if (isCorrect) sfx.correct(combo);
  else sfx.wrong();
  if (celebrate) sfx.bonus();
}
