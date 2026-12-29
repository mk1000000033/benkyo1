// 効果音（音のファイルは使わず、ブラウザで音を作って鳴らす）
//   iPhone では、タップした瞬間に呼ばないと鳴らないので、必ずボタンの処理の中から呼ぶこと。
const KEY = "rk:sound"; // 記録のリセット（yq:）では消えない
const EVENT = "rk:sound-change";

let ctx: AudioContext | null = null;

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

/** 1つの音。f：高さ(Hz)、at：始まり(秒)、len：長さ(秒)、to：この高さまですべらせる、noise：打つ音 */
interface Note {
  f: number;
  at: number;
  len: number;
  vol?: number;
  to?: number;
  type?: OscillatorType;
  noise?: boolean;
}

export type SoundName = "tap" | "correct" | "wrong" | "bonus" | "perfect" | "good" | "low";

export interface SoundTheme {
  id: string;
  emoji: string;
  name: string;
  note: string;
  /** combo：連続正解の数（音の高さを変えるのに使う） */
  sounds: Record<SoundName, (combo: number) => Note[]>;
}

const st = (f: number, semitones: number) => f * 2 ** (semitones / 12);
/** 連続正解で半音ずつ上がる（最大7つ） */
const lift = (combo: number) => Math.min(Math.max(combo, 1) - 1, 7);
/** [高さ, 始まり, 長さ, 音量] を同じ音色でならべる */
const seq = (type: OscillatorType, vol: number, notes: [number, number, number, number?][]): Note[] =>
  notes.map(([f, at, len, k = 1]) => ({ f, at, len, vol: vol * k, type }));
/** 木琴：低い音に、短い高い音を重ねる */
const wood = (vol: number, notes: [number, number, number][]): Note[] =>
  notes.flatMap(([f, at, len]) => [
    { f, at, len, vol, type: "sine" as const },
    { f: f * 4, at, len: len * 0.25, vol: vol * 0.35, type: "sine" as const },
  ]);
/** ベル：倍音を重ねて長くひびかせる */
const bell = (vol: number, notes: [number, number, number][]): Note[] =>
  notes.flatMap(([f, at, len]) => [
    { f, at, len, vol, type: "sine" as const },
    { f: f * 2.76, at, len: len * 0.5, vol: vol * 0.3, type: "sine" as const },
    { f: f * 5.4, at, len: len * 0.2, vol: vol * 0.15, type: "sine" as const },
  ]);
/** 木槌：カンッ */
const gavel = (at: number, vol = 0.4): Note[] => [
  { f: 1800, at, len: 0.04, vol, noise: true },
  { f: 620, to: 420, at, len: 0.12, vol: vol * 0.9, type: "triangle" },
];
/** 木魚：ポク */
const mokugyo = (at: number, f = 330, vol = 0.32): Note[] => [
  { f: f * 1.25, to: f, at, len: 0.13, vol, type: "sine" },
  { f: 900, at, len: 0.015, vol: vol * 0.4, noise: true },
];

export const THEMES: SoundTheme[] = [
  {
    id: "pinpon", emoji: "🔔", name: "ピンポン", note: "クイズ番組ふう。いまの音",
    sounds: {
      tap: () => seq("sine", 0.05, [[880, 0, 0.05]]),
      correct: (c) => seq("triangle", 0.16, [[st(988, lift(c)), 0, 0.14], [st(1319, lift(c)), 0.1, 0.32]]),
      wrong: () => seq("sine", 0.12, [[330, 0, 0.16], [262, 0.13, 0.28]]),
      bonus: () => seq("triangle", 0.16, [[784, 0, 0.12], [988, 0.1, 0.12], [1175, 0.2, 0.12], [1568, 0.3, 0.45]]),
      perfect: () => seq("triangle", 0.16, [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.2], [784, 0.54, 0.12], [1047, 0.66, 0.6], [1319, 0.66, 0.6, 0.6]]),
      good: () => seq("triangle", 0.16, [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.45]]),
      low: () => seq("sine", 0.12, [[392, 0, 0.18], [440, 0.16, 0.18], [523, 0.32, 0.4]]),
    },
  },
  {
    id: "gavel", emoji: "🔨", name: "委員会", note: "正解は木槌、まちがいは木魚。シュール",
    sounds: {
      tap: () => mokugyo(0, 520, 0.12),
      correct: (c) => [...gavel(0), ...gavel(0.14, 0.45), ...bell(0.1, [[st(784, lift(c)), 0.24, 0.7]])],
      wrong: () => [...mokugyo(0), ...mokugyo(0.22, 330), ...mokugyo(0.44, 262, 0.36)],
      bonus: () => [...gavel(0), ...gavel(0.12), ...gavel(0.24, 0.5), ...bell(0.12, [[523, 0.36, 1], [784, 0.36, 1]])],
      perfect: () => [...gavel(0), ...gavel(0.18), ...gavel(0.36, 0.5), ...bell(0.1, [[523, 0.55, 1.2], [659, 0.55, 1.2], [784, 0.55, 1.2]]), ...gavel(1.1, 0.5)],
      good: () => [...gavel(0), ...gavel(0.18, 0.5), ...bell(0.12, [[523, 0.36, 0.9], [784, 0.36, 0.9]])],
      low: () => [...mokugyo(0), ...mokugyo(0.3), ...mokugyo(0.6), ...bell(0.12, [[262, 0.95, 1.6]])],
    },
  },
  {
    id: "retro", emoji: "👾", name: "レトロゲーム", note: "ファミコンふうのピコピコ音",
    sounds: {
      tap: () => seq("square", 0.03, [[660, 0, 0.04]]),
      correct: (c) => seq("square", 0.07, [[st(880, lift(c)), 0, 0.08], [st(1319, lift(c)), 0.08, 0.3]]),
      wrong: () => [{ f: 330, to: 150, at: 0, len: 0.32, vol: 0.07, type: "square" }],
      bonus: () => seq("square", 0.07, [[523, 0, 0.08], [659, 0.07, 0.08], [784, 0.14, 0.08], [1047, 0.21, 0.08], [1319, 0.28, 0.08], [1568, 0.35, 0.35]]),
      perfect: () => seq("square", 0.07, [[784, 0, 0.1], [784, 0.12, 0.1], [784, 0.24, 0.1], [1047, 0.36, 0.28], [880, 0.66, 0.14], [1047, 0.8, 0.14], [1319, 0.94, 0.6]]),
      good: () => seq("square", 0.07, [[523, 0, 0.1], [784, 0.12, 0.1], [1047, 0.24, 0.4]]),
      low: () => seq("square", 0.055, [[440, 0, 0.14], [392, 0.15, 0.14], [440, 0.3, 0.14], [523, 0.45, 0.35]]),
    },
  },
  {
    id: "marimba", emoji: "🎶", name: "木琴", note: "ころころした、やさしい音",
    sounds: {
      tap: () => wood(0.1, [[784, 0, 0.1]]),
      correct: (c) => wood(0.24, [[st(784, lift(c)), 0, 0.25], [st(988, lift(c)), 0.08, 0.25], [st(1175, lift(c)), 0.16, 0.45]]),
      wrong: () => wood(0.22, [[392, 0, 0.3], [330, 0.16, 0.45]]),
      bonus: () => wood(0.22, [[523, 0, 0.2], [659, 0.07, 0.2], [784, 0.14, 0.2], [1047, 0.21, 0.2], [1319, 0.28, 0.2], [1568, 0.35, 0.5]]),
      perfect: () => wood(0.22, [[523, 0, 0.3], [784, 0.12, 0.3], [659, 0.24, 0.3], [1047, 0.36, 0.3], [784, 0.48, 0.3], [1319, 0.6, 0.3], [1568, 0.74, 0.7], [1047, 0.74, 0.7]]),
      good: () => wood(0.22, [[523, 0, 0.3], [659, 0.12, 0.3], [784, 0.24, 0.3], [1047, 0.36, 0.6]]),
      low: () => wood(0.22, [[392, 0, 0.3], [440, 0.18, 0.3], [392, 0.36, 0.3], [523, 0.54, 0.6]]),
    },
  },
  {
    id: "bell", emoji: "✨", name: "キラキラ", note: "ベルのような、すんだ音",
    sounds: {
      tap: () => bell(0.04, [[1568, 0, 0.12]]),
      correct: (c) => bell(0.12, [[st(1319, lift(c)), 0, 0.5], [st(1760, lift(c)), 0.09, 0.9]]),
      wrong: () => bell(0.12, [[440, 0, 0.6], [392, 0.18, 0.8]]),
      bonus: () => bell(0.09, [[1047, 0, 0.5], [1319, 0.07, 0.5], [1568, 0.14, 0.5], [2093, 0.21, 0.6], [2637, 0.28, 1.1]]),
      perfect: () => bell(0.1, [[1047, 0, 0.6], [1319, 0.13, 0.6], [1568, 0.26, 0.6], [2093, 0.39, 0.8], [1568, 0.6, 0.6], [2093, 0.75, 1.4], [2637, 0.75, 1.4]]),
      good: () => bell(0.11, [[1047, 0, 0.6], [1319, 0.13, 0.6], [1568, 0.26, 1.1]]),
      low: () => bell(0.11, [[659, 0, 0.7], [784, 0.22, 0.7], [880, 0.44, 1.1]]),
    },
  },
  {
    id: "bubble", emoji: "🫧", name: "ぷにぷに", note: "あわがはじけるような、かわいい音",
    sounds: {
      tap: () => [{ f: 400, to: 700, at: 0, len: 0.06, vol: 0.12, type: "sine" }],
      correct: (c) => [0, 0.09, 0.18].map((at, i) => ({ f: st(420 + i * 160, lift(c)), to: st(820 + i * 260, lift(c)), at, len: 0.12, vol: 0.24, type: "sine" as const })),
      wrong: () => [{ f: 420, to: 190, at: 0, len: 0.2, vol: 0.24, type: "sine" }, { f: 300, to: 140, at: 0.2, len: 0.28, vol: 0.24, type: "sine" }],
      bonus: () => [0, 1, 2, 3, 4, 5].map((i) => ({ f: 380 + i * 130, to: 760 + i * 230, at: i * 0.08, len: 0.12, vol: 0.22, type: "sine" as const })),
      perfect: () => [0, 1, 2, 3, 0, 2, 4, 6].map((k, i) => ({ f: 400 + k * 120, to: 800 + k * 220, at: i * 0.12, len: 0.15, vol: 0.22, type: "sine" as const })),
      good: () => [0, 1, 3, 5].map((k, i) => ({ f: 400 + k * 110, to: 800 + k * 200, at: i * 0.12, len: 0.15, vol: 0.22, type: "sine" as const })),
      low: () => [1, 0, 1, 2].map((k, i) => ({ f: 260 + k * 60, to: 420 + k * 90, at: i * 0.17, len: 0.17, vol: 0.22, type: "sine" as const })),
    },
  },
];

const THEME_KEY = "rk:sound-theme";

export function soundTheme(): SoundTheme {
  try {
    const id = localStorage.getItem(THEME_KEY);
    return THEMES.find((t) => t.id === id) ?? THEMES[0];
  } catch {
    return THEMES[0];
  }
}

export function setSoundTheme(id: string): void {
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    /* noop */
  }
}

/** 音を予約する（delay 秒後から） */
export function schedule(ac: BaseAudioContext, notes: Note[], delay = 0) {
  const t0 = ac.currentTime + 0.01 + delay;
  for (const n of notes) {
    const start = t0 + n.at;
    const end = start + n.len;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(n.vol ?? 0.15, start + Math.min(0.01, n.len * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(ac.destination);
    if (n.noise) {
      const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * n.len), ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = n.f;
      src.connect(filter).connect(gain);
      src.start(start);
    } else {
      const osc = ac.createOscillator();
      osc.type = n.type ?? "sine";
      osc.frequency.setValueAtTime(n.f, start);
      if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
      osc.connect(gain);
      osc.start(start);
      osc.stop(end + 0.02);
    }
  }
}

/** 音を鳴らす。theme を渡すと、設定に関係なくその音で鳴らす（聞きくらべ用） */
export function playSound(name: SoundName, { combo = 1, delay = 0, theme }: { combo?: number; delay?: number; theme?: SoundTheme } = {}) {
  if (typeof window === "undefined" || (!theme && !isSoundOn())) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") void ctx.resume();
    schedule(ctx, (theme ?? soundTheme()).sounds[name](combo), delay);
  } catch {
    /* 音が出せない環境では何もしない */
  }
}

export const sfx = {
  /** 選択肢をタップ */
  tap: () => playSound("tap"),
  correct: (combo = 1) => playSound("correct", { combo }),
  wrong: () => playSound("wrong"),
  /** ノルマ達成・昇進（正解・不正解の音のあとに鳴る） */
  bonus: () => playSound("bonus", { delay: 0.6 }),
  /** 結果発表 */
  finish: (rate: number) => playSound(rate >= 1 ? "perfect" : rate >= 0.6 ? "good" : "low"),
};

/** 回答したときの音（お祝いがあれば続けて鳴らす） */
export function playAnswerSound(isCorrect: boolean, combo: number, celebrate: boolean) {
  if (isCorrect) sfx.correct(combo);
  else sfx.wrong();
  if (celebrate) sfx.bonus();
}
