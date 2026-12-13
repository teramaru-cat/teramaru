// 保存データ
// 外に見せるのは load() と save() だけ。将来ログインを付けるときは、この中身をサーバー保存に差し替える。

const KEY = 'teramaru.save.v1';

const DEFAULT = () => ({
  version: 2,
  coins: 0,
  bestScore: {}, // ステージの id（'park' など）→ ベストスコア
  unlocked: [], // 点数で開いたステージの id
  cleared: [], // クリアしたステージの id（チュートリアルなど、点数のないステージ）
  learned: {}, // 覚えたこと（トイレフィーバーなど。ボス戦で覚える）
  seenIntro: [], // 「あそびかた」（はじめての しくみ の説明）を見たステージの id
  owned: [], // ショップで買った品物の id
  wear: {}, // つけている品物（slot → id。neck：首輪、head：リボン）
  archive: { met: {} }, // met：メロメロにした相手の id → 回数（アーカイブの ずかん）
  settings: { mute: false },
});

// 古い保存データ（ステージを番号で持っていた版）を、ステージの id に直す。1＝商店街、2＝公園
const OLD_IDS = { 1: 'shotengai', 2: 'park' };
function migrate(d) {
  if ((d.version ?? 1) >= 2) return d;
  const best = {};
  for (const [k, v] of Object.entries(d.bestScore ?? {})) best[OLD_IDS[k] ?? k] = v;
  const unlocked = (d.unlockedStages ?? []).map((n) => OLD_IDS[n]).filter(Boolean);
  const { unlockedStages, ...rest } = d;
  void unlockedStages;
  return { ...rest, version: 2, bestScore: best, unlocked };
}

// ステージの id を かえた ときの よみかえ（古い id → 新しい id）。何度 とおしても おなじ
const RENAMED = { danna: 'oyabun' };
function renameStages(d) {
  const re = (id) => RENAMED[id] ?? id;
  const keys = (o) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [re(k), v]));
  const list = (a) => [...new Set((a ?? []).map(re))];
  const diary = d.archive?.diary?.map((p) => (RENAMED[p.stage] ? { ...p, stage: re(p.stage) } : p));
  return {
    ...d, bestScore: keys(d.bestScore), unlocked: list(d.unlocked), cleared: list(d.cleared), seenIntro: list(d.seenIntro),
    ...(diary ? { archive: { ...d.archive, diary } } : {}),
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT();
    return { ...DEFAULT(), ...renameStages(migrate(JSON.parse(raw))) };
  } catch {
    return DEFAULT();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // プライベートモードなどで保存できないときも、ゲームは続けられるようにする
  }
}
