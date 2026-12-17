// StarryApa みんなで歩けるお店 (Render用スタンドアロン版) v5.16
// v5.60: 静的アセットのキャッシュを長くした (Vera 2026-12-13「これWiFiないとできないくらい重いのかな」)。街GLB 18.5MB等は初回ダウンロードが重く、従来 max-age=3600 (1時間) だと外出先のスマホ回線で毎回取り直しになっていた。ルール: HTML は no-cache のまま (新版がすぐ届く)。?v= 付きURLの GLB/MP3/画像は30日+immutable (中身を変えたらクライアント側で ?v= を上げること)。?v= 無しの GLB/MP3 は30日 (immutable なし)。?v= 無しの画像とその他は1日。
// v5.59: お姫様の救出を「一緒に歩いて街へ」に変更 (Vera 2026-12-13「助けたら一緒に歩いて町へ行くんじゃないのか」、仕様承認済み)。撃破してもお姫様は檻に残り (rescued)、檻に近づいた人を追って歩き (following、位置はサーバーが計算して raid ポールで配る)、その人がゲートから街へ出たら街の散歩 (town) に移る。ボス復活で檻 (captive) に戻るのは従来どおり。following の位置はメモリだけ (再起動したら rescued=檻に戻る)。
// v5.58: レイドの力の泉は攻撃バフではなくハート回復に変更 (Vera 2026-12-13「ちょっと強くなりすぎかな」「ハート回復だけ多くしたいんだよね」→ 1回でハート+1、クールダウン5秒)。冒険の湧き水は攻撃バフ+0.5・180秒のまま。ハート満タン時は理由つき400でクールダウンを消費しない。
// v5.57: レイドエリアの力の泉のクールダウンを180秒→5秒に (Vera希望 2026-12-13「レイドエリアの力の泉のクールタイムをぐっと短くして」→「５秒」)。冒険の湧き水は180秒のまま。判定は heartbeat の位置 (ワールド4 x<-300) で行い、レスポンスに cdSec を載せてクライアントの表示クールダウンも合わせる。
// v5.56: 街のベッドで寝るのんびりポイント bed (+1pt、日次上限20) を POINT_RULES と EARN_KINDS に追加 (Veraの希望「街の各ベッドに寝れるようにならないかな」「寝ると少しポイントも入る」2026-12-13)。寝姿・ベッド位置はクライアント v6.09 側で、サーバーは従来どおり日次キャップだけを数える (ハンモックと同じ)。
// v5.55: そらアスレチック (ワールド5) のクリア記録と羽グレードアップを追加 (Vera承認済み仕様 2026-12-12。発端はポクテさんの「もっと高くジャンプできるようにして アスレチックを希望です」)。アカウントに wing_up を保存し、POST /api/athletic/clear で heartbeat の位置がワールド5のゴール (星の足場 (0,-600) 半径4.5m) にあることを検証してから、初回クリアでフラグを立てる (羽をまだ持っていない人も記録され、後で1000ptの羽を取ったら最初からグレードアップ済みになる)。2回目以降のクリアは athletic ポイント +5pt (日次上限3)。wingUp は /api/me と /api/players と店主パネル一覧で配る (金色の羽・飛行速度・高度上限はクライアント v6.06 側)。コースやジャンプの物理はクライアント側だけで、サーバーは位置検証と記録だけを持つ。
// v5.54: レイドで冒険バフを消費しないように変更 (Vera指示「レイドでは消えないようにして」)。攻撃バフ (atkMult) と魚の体力バフはレイドでも従来どおり効くが、ラン終了 (吹き飛ばし・帰還・ボス撃破) で adv 側の buff / hpPts を 0 に戻す処理 (raidConsume) を無効化した。バフが消えるのは冒険エリアの山頂ボス戦開始 (consume) の時だけになる。クライアント変更なし。
// v5.53: レイドにハートの時間回復を追加 (Vera指示「時間で自動回復にしよう」)。ラン中 (ボス生存・エリア内) は30秒に1個ずつ回復し、回復バフ (healBonus = 魚の体力バフpt/4) 1点ごとに間隔が4秒短くなる (下限8秒)。満タンの間は回復時計を現在に合わせ続け、被弾しても時計はリセットされない。回復は1ティックに最大1個まで。泉・ドリンクの仕様は変更なし。クライアント変更なし (raidSelf のハートは従来どおり /api/players で配られる)。
// v5.52: レイドボスを大幅強化 (Vera指示「ポクテさんが勝っちゃうからボスはとても強くして」)。調整定数のみ変更: 最大HP 30000→110000、前進速度 0.55→0.80 m/s、被ダメ中の低速倍率 0.45→0.35、押し戻し 0.0035→0.0014 m/点、ボス攻撃間隔 4000→3000ms。ソロ (ポクテ連打プロファイルでも) はゲート到達で必ず敗北し、バフ×2の4人パーティで約9〜10分、3人ではほぼ不可能な想定 (検証は diag/raidsim601.mjs)。クライアント変更なし (v6.00 のまま)。
// v5.51: レイドボス (ワールド4: 街の西・山の向こうの谷) を追加。全員で共有する1体の最強ボス (HP・前進位置・復活時刻・お姫様の居場所をサーバーが持ち、raid_state テーブルに保存して再デプロイでも戻らない)。攻撃は POST /api/raid/attack {kind: punch|beam|missile} で、サーバーが heartbeat の位置で射程・クールダウン・残弾を検証してからダメージを適用する。撃破するとエリア内にいる全員へ raid ポイント (+100pt、日次上限1) を配り、お姫様は街へ (ボス復活=撃破から3時間で檻へ戻る)。プレイヤーごとの体力 (ハート=5+魚の体力バフ) とミサイル残弾はメモリ内 (raidRuns) で、エリアを出たらラン終了として冒険バフ (攻撃・体力) を消費する。状態は /api/players の raid / raidSelf で全員へ配る (花火・気球と同じ方式)。
// v5.50: ごほうびオリジナル人形に pochi (ポチ: 柴犬のせ兜のララフェル、白い服) を追加 (DOLL_TYPES)。人形の見た目と腕・翼の付け根はクライアント側だけ (v5.99) で、サーバーは従来どおり解放の管理だけ。
// v5.49: 楽園島の新ミニゲーム2種の報酬を追加: basket (バスケットシュートのゴール +3pt、日次上限10) と goat (ヤギなでなで +1pt、日次上限20) を POINT_RULES と EARN_KINDS に追加。ボールの物理・ヤギの放浪/大喜び/休憩の状態はクライアント側だけ (v5.96) で、サーバーは従来どおり日次キャップだけを数える。
// v5.48: 楽園の空の緑オーブの報酬 orb (+2pt、日次上限10) を POINT_RULES と EARN_KINDS に追加。オーブの位置・ポップ・再出現はクライアント側だけ (v5.92) で、サーバーは従来どおり日次キャップだけを数える。
// v5.47: 楽園島のカニなでなでの報酬 crab (+1pt、日次上限20) を POINT_RULES と EARN_KINDS に追加。カニの放浪・大喜び・休憩の状態はクライアント側だけ (v5.91) で、サーバーは従来どおり日次キャップだけを数える。
// v5.46: 楽園島の山頂滑り台 (ループ付き) の完走報酬 slide (+3pt、日次上限10) を POINT_RULES と EARN_KINDS に追加。滑走の状態はクライアント側だけ (v5.89) で、サーバーは従来どおり日次キャップだけを数える。
// v5.45: 楽園島の売店ジュースの継続ポイント juice (+1pt、日次上限40) を POINT_RULES と EARN_KINDS に追加。飲むと5分間、クライアント (v5.88) が15秒ごとに送ってくる。バフの残り時間はクライアント側だけ (メモリ) で、サーバーは従来どおり日次キャップだけを数える (上限40 = 満タンのバフ2回分)。
// v5.44: 楽園島のパターゴルフのカップイン報酬 golf (+3pt、日次上限10) を POINT_RULES と EARN_KINDS に追加。グリーンやボールの状態はクライアント側だけ (v5.85) で、サーバーは従来どおり日次キャップだけを数える。
// v5.43: のんびりポイントに望遠鏡を追加: scope (展望デッキの望遠鏡を覗く +1pt、日次上限20) を POINT_RULES と EARN_KINDS に追加。秒数の計測と送信間隔 (10秒) はクライアント側 (v5.84) の仕事で、サーバーは従来どおり日次キャップだけを数える。
// v5.42: のんびりポイントのレート調整 (ベラの希望「もっとこまめに」): flower / hammock / swim の日次上限を 10→20 に。送信間隔はクライアント v5.81 (花/泳ぎ 10秒、ハンモック 15秒)。
// v5.41: 楽園でのんびりポイント kinds を追加: flower (花畑を歩く +1pt/20秒相当、日次上限10)、hammock (ハンモックで寝る +1pt、日次上限10)、swim (泳ぐ +1pt、日次上限10) を POINT_RULES と EARN_KINDS に追加。秒数の計測と送信間隔はクライアント側 (v5.79) の仕事で、サーバーは従来どおり日次キャップだけを数える。
// v5.40: 楽園島 (ワールド3) 対応。(1) heartbeat の lie (ハンモックで寝ているか) を ry と同じ方式で中継し、/api/players で配る。(2) 貝拾いのポイント kinds を追加: shell (+2pt、日次上限10) と shell_rare (+10pt、日次上限2) を POINT_RULES と /api/points/earn の受付リスト (EARN_KINDS) に追加。楽園島への入場自体はポイント・解放を一切要求しない (クライアント側のゲートにもチェックはない)。
// v5.39: 冒険の仕様変更3点。(1) 湧き水 /api/adv/drink を追加 (巨樹エリアの窪地の水を飲むと攻撃バフ +0.5、クールダウン180秒。お参り・世話と同じ buff に貯まり、ボス戦開始の consume で一緒に使われる)。(2) 制覇ボーナスを訂正: 初回制覇 +300pt (adv_clear)、リプレイ制覇 +100pt (adv_replay)。(3) 洞窟と迷宮は順不同に: /api/adv/replay-stage の「迷宮は洞窟の後」チェックを撤廃 (本編 /api/adv/touch は元々順番なし)。山頂ボス (本編・リプレイ) が両方の石を要求するのは従来どおり。
// v5.38: リプレイ (ニューゲーム) の進行もサーバー保存に。adv_progress に rp_cave / rp_maze / rp_summit を追加し、リプレイ中の各ステージクリアは /api/adv/replay-stage (石) と /api/adv/replay-boss (山頂ボス) で即保存する (順番もサーバーで強制: 迷宮は洞窟の後、山頂は両方の後)。本編の cave/maze/summit/cleared/mode には一切触らない。/api/adv/replay-reset で保存済みリプレイを消して最初から。/api/adv/replay-clear は rp 3つが揃った時だけ +20pt を払い、支払いと同時に rp を空に戻す (二重払い防止: 揃っていない呼び出しは 400)。
// v5.37: バフの役割分担。攻撃バフ (buff) は南東の巨樹の祠のお参り /api/adv/pray (+0.25、30秒クールダウン) と動物の世話 /api/adv/care (+0.25、20秒クールダウン) だけで貯まる。魚は体力バフに変わり、eat で hpPts (通常 +1pt / レア +3pt、上限なし) が貯まる (効果: ハート上限 +floor(pts/2) / ゲージ満タンの回復量 +floor(pts/4))。consume は攻撃倍率と体力効果を返して両方リセットする。※旧仕様で魚から貯めた buff が残っている人は、それが一度だけ攻撃ボーナスとして読まれる (v5.36 の開示と同じ扱い。移行コードは入れない)。
// v5.36: 魚バフの累積化。魚は湖畔の焚き火で焼いて食べる (クライアント側) ことにし、eat 1回で1匹ずつ (通常→レアの順) 食べて、バフが上乗せで貯まる (通常 +0.25 / レア +1.0、上限なし)。内部の buff は「ボーナス分」(0=なし) を保存し、API で返す時は合計倍率 (1+ボーナス) に直して小数2桁に丸める。消費 (ボス戦開始で全部使う) は従来どおり。
// v5.35: 冒険制覇ボーナス。cleared が false→true に変わった瞬間に一度だけ +100pt (kind: adv_clear)。制覇を完成させたエンドポイントのレスポンスに advAward: 100 を載せる (クライアントが ★ +100pt のトーストを出す)。リプレイ制覇は /api/adv/replay-clear で +20pt (kind: adv_replay、日次上限なし。呼べるのは制覇済みの人だけ)。
// v5.34: 冒険ワールド本番 (山頂ボス戦の記録 /api/adv/boss (倒した難易度モード名も保存)、湖の釣りの在庫とボス戦バフ /api/adv/fish、制覇フラグ advCleared を /api/players と /api/me で配る (進化ミニオン表示用))。進み具合は adv_progress に mode / fish_normal / fish_rare / buff の列を追加して保存。
// v5.33: 1500ptの冒険ワールド (アカウントに adv を保存。店主は最初から解放。/api/adv/grant で店主が解放。冒険の進み具合は adv_progress に保存し、/api/adv/touch と /api/adv/state で読み書きする)。ワールド本体はクライアント/GLB側。
// v5.30: 1000ptの翼 (アカウントに wings を保存。店主は最初から解放。/api/wings/grant で店主が解放し、/api/me と /api/players で全員に配る)。飛行の高さは従来の ry 中継に載せるので追加の同期はなし。
// v5.16: ポイント制 (ログイン/花火/クレーン/気球/怪鳥/メリーゴーラウンド/掲示板/入浴で加算、Neon保存、ランキングと店主一覧)。
// v4.6: メリーゴーラウンド乗車用に、heartbeat の ry (足元の高さオフセット) を中継する。
// v4.3: 山頂の発射ボタンで花火 (全員に /api/players 経由で放送、クールダウン10秒)。星空とウメハウスはクライアント/GLB側。
// v4.1: ベラ人形は店主専用に (登録時＋起動時に補正)。Bar AQUA の内装はクライアント/GLB側。
// v4.0: アカウントと掲示板を Neon Postgres に保存 (環境変数 DATABASE_URL)。
// DATABASE_URL が無い/接続できない場合は従来どおり data.json + メモリで動く。
// pg ライブラリが無い環境でも落ちないよう、読み込み失敗時はフォールバックする。
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data.json');

// ---------- アカウントのメモリキャッシュ ----------
let accounts = new Map(); // loginId(小文字) -> account
function loadData() {
  try {
    const d = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    for (const a of d.accounts || []) accounts.set(a.loginId.toLowerCase(), a);
  } catch (e) { /* 初回は無し */ }
}
let saveTimer = null;
function saveData() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(DATA_FILE, JSON.stringify({ accounts: [...accounts.values()] })); } catch (e) {}
  }, 200);
}

// ---------- データ保存層 (v4.0) ----------
// DATABASE_URL があれば Postgres (Neon) を使う。無ければ従来方式。
// 起動時にアカウントを全件メモリへ読み込み、登録時だけDBへ書き込む
// (読み取りはメモリキャッシュから行うので既存の同期コードはそのまま)。
const DATABASE_URL = process.env.DATABASE_URL || '';
let pool = null;
if (DATABASE_URL) {
  try {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });
  } catch (e) {
    console.error('pg ライブラリを読み込めませんでした。メモリ保存にフォールバックします:', e.message);
    pool = null;
  }
}

let boardMem = [];      // フォールバック時の掲示板 (メモリ内)
let nextBoardId = 1;
const advMem = new Map();   // v5.33: 冒険の進み具合キャッシュ loginId -> {cave, maze, summit, cleared} (DB時は起動時に読み込み、touch で書き戻す)
function advDefault() { return { cave: false, maze: false, summit: false, cleared: false, mode: null, fishNormal: 0, fishRare: 0, buff: 0, hpPts: 0, rpCave: false, rpMaze: false, rpSummit: false }; }   // v5.34: mode=倒したボスの難易度名 / fish=釣った魚の在庫 / buff=待機中のボス戦バフ (v5.37: 攻撃ボーナス分。お参り・世話でのみ貯まる) / hpPts=魚で貯めた体力バフpt / v5.38: rp*=リプレイ (ニューゲーム) の進行。本編の記録とは別枠で保存する

async function storeInit() {
  if (!pool) { loadData(); return; }
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS accounts (
      login_id TEXT PRIMARY KEY,
      login_name TEXT NOT NULL,
      salt TEXT NOT NULL,
      hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      avatar_type TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      is_host BOOLEAN NOT NULL DEFAULT FALSE,
      created_at BIGINT NOT NULL
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS points (
      login_id TEXT PRIMARY KEY,
      pts INTEGER NOT NULL DEFAULT 0
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS points_daily (
      login_id TEXT NOT NULL,
      day TEXT NOT NULL,
      kind TEXT NOT NULL,
      cnt INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (login_id, day, kind)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS board_posts (
      id SERIAL PRIMARY KEY,
      login_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at BIGINT NOT NULL
    )`);
    await pool.query('ALTER TABLE accounts ADD COLUMN IF NOT EXISTS doll TEXT'); // v5.29: オリジナル人形の解放
    await pool.query('ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wings BOOLEAN DEFAULT FALSE'); // v5.30: 翼の解放
    await pool.query('ALTER TABLE accounts ADD COLUMN IF NOT EXISTS adv BOOLEAN DEFAULT FALSE'); // v5.33: 冒険ワールドの解放
    await pool.query('ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wing_up BOOLEAN DEFAULT FALSE'); // v5.55: 羽グレードアップ (そらアスレチック初回クリア)
    await pool.query(`CREATE TABLE IF NOT EXISTS adv_progress (
      login_id TEXT PRIMARY KEY,
      cave BOOLEAN NOT NULL DEFAULT FALSE,
      maze BOOLEAN NOT NULL DEFAULT FALSE,
      summit BOOLEAN NOT NULL DEFAULT FALSE,
      cleared BOOLEAN NOT NULL DEFAULT FALSE
    )`); // v5.33: 冒険の進み具合 (星の石3つ)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS mode TEXT'); // v5.34: 倒したボスの難易度名
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS fish_normal INTEGER NOT NULL DEFAULT 0'); // v5.34: 釣った魚 (通常)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS fish_rare INTEGER NOT NULL DEFAULT 0'); // v5.34: 釣った魚 (レア: 星の魚)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS buff DOUBLE PRECISION NOT NULL DEFAULT 0'); // v5.34: 待機中のボス戦バフ (v5.36: ボーナス分を保存。0=なし、合計倍率は 1+buff)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS hp_pts INTEGER NOT NULL DEFAULT 0'); // v5.37: 魚で貯めた体力バフpt (上限なし)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS rp_cave BOOLEAN NOT NULL DEFAULT FALSE'); // v5.38: リプレイ進行 (洞窟)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS rp_maze BOOLEAN NOT NULL DEFAULT FALSE'); // v5.38: リプレイ進行 (迷宮)
    await pool.query('ALTER TABLE adv_progress ADD COLUMN IF NOT EXISTS rp_summit BOOLEAN NOT NULL DEFAULT FALSE'); // v5.38: リプレイ進行 (山頂)
    const r = await pool.query('SELECT * FROM accounts');
    for (const row of r.rows) {
      accounts.set(row.login_id, {
        loginId: row.login_name, salt: row.salt, hash: row.hash,
        displayName: row.display_name, avatarType: row.avatar_type,
        avatarColor: row.avatar_color, isHost: row.is_host, doll: row.doll || null, wings: !!row.wings, adv: !!row.adv, wingUp: !!row.wing_up,
        createdAt: Number(row.created_at)
      });
    }
    const pr = await pool.query('SELECT * FROM adv_progress');
    for (const row of pr.rows) {
      advMem.set(row.login_id, { cave: !!row.cave, maze: !!row.maze, summit: !!row.summit, cleared: !!row.cleared, mode: row.mode || null, fishNormal: row.fish_normal || 0, fishRare: row.fish_rare || 0, buff: row.buff || 0, hpPts: row.hp_pts || 0, rpCave: !!row.rp_cave, rpMaze: !!row.rp_maze, rpSummit: !!row.rp_summit });
    }
    await pool.query(`CREATE TABLE IF NOT EXISTS raid_state (
      id INTEGER PRIMARY KEY,
      alive BOOLEAN NOT NULL DEFAULT TRUE,
      hp INTEGER NOT NULL DEFAULT 30000,
      boss_x DOUBLE PRECISION NOT NULL DEFAULT -656,
      respawn_at BIGINT NOT NULL DEFAULT 0,
      princess TEXT NOT NULL DEFAULT 'captive'
    )`); // v5.51: レイドボスの共有状態 (1行だけ。再デプロイでもボスの残りHP・復活時刻・お姫様の居場所が戻らないように)
    const rr = await pool.query('SELECT * FROM raid_state WHERE id = 1');
    if (rr.rows.length) {
      const r0 = rr.rows[0];
      raidState.alive = !!r0.alive;
      raidState.hp = r0.hp;
      raidState.bossX = Number(r0.boss_x);
      raidState.respawnAt = Number(r0.respawn_at);
      raidState.princess = r0.princess || 'captive';
      // v5.59: following の位置はメモリだけなので、再起動したら檻で待つ rescued に戻す。
      // ボス生存中は必ず captive、撃破済みで captive のままなら rescued として扱う。
      if (raidState.alive) raidState.princess = 'captive';
      else if (raidState.princess === 'following' || raidState.princess === 'captive') raidState.princess = 'rescued';
    }
    console.log('DB接続OK: アカウント ' + r.rows.length + ' 件を読み込みました');
  } catch (e) {
    console.error('DB初期化に失敗しました。メモリ保存にフォールバックします:', e.message);
    pool = null;
    loadData();
  }
}

async function storeSaveAccount(a) {
  if (!pool) { saveData(); return; }
  await pool.query(
    `INSERT INTO accounts (login_id, login_name, salt, hash, display_name, avatar_type, avatar_color, is_host, created_at, doll, wings, adv, wing_up)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [a.loginId.toLowerCase(), a.loginId, a.salt, a.hash, a.displayName,
     a.avatarType, a.avatarColor, !!a.isHost, a.createdAt, a.doll || null, !!a.wings, !!a.adv, !!a.wingUp]
  );
}

function rowToPost(row) {
  return { id: row.id, from: row.login_id, name: row.display_name, text: row.text, ts: Number(row.created_at) };
}

async function boardList() {
  if (!pool) return boardMem.slice(-50).reverse();
  const r = await pool.query(
    'SELECT id, login_id, display_name, text, created_at FROM board_posts ORDER BY id DESC LIMIT 50'
  );
  return r.rows.map(rowToPost);
}

async function boardAdd(from, name, text) {
  const ts = Date.now();
  if (!pool) {
    const post = { id: nextBoardId++, from, name, text, ts };
    boardMem.push(post);
    if (boardMem.length > 200) boardMem = boardMem.slice(-200);
    return post;
  }
  const r = await pool.query(
    'INSERT INTO board_posts (login_id, display_name, text, created_at) VALUES ($1, $2, $3, $4) RETURNING id',
    [from, name, text, ts]
  );
  return { id: r.rows[0].id, from, name, text, ts };
}

async function boardDelete(id) {
  if (!pool) {
    boardMem = boardMem.filter(p => p.id !== id);
    return;
  }
  await pool.query('DELETE FROM board_posts WHERE id = $1', [id]);
}

// ---------- ポイント (v5.16) ----------
// 1日の上限つきで加算する。上限に達していたら added=0 で返す。
const POINT_RULES = {
  login:     { pts: 10, cap: 1 },
  fireworks: { pts: 5,  cap: 10 },
  crane:     { pts: 3,  cap: 20 },
  crane_big: { pts: 30, cap: 3 },
  balloon:   { pts: 5,  cap: 5 },
  bird:      { pts: 5,  cap: 5 },
  carousel:  { pts: 3,  cap: 10 },
  board:     { pts: 3,  cap: 5 },
  bath:      { pts: 2,  cap: 3 },
  milk:      { pts: 3,  cap: 5 },
  shell:     { pts: 2,  cap: 10 },   // v5.40: 楽園島の貝拾い
  shell_rare:{ pts: 10, cap: 2 },    // v5.40: 楽園島の星の貝
  flower:    { pts: 1, cap: 20 },    // v5.41: 楽園島の花畑を歩く (クライアントが10秒に1回送る)。v5.42: 上限 10→20
  hammock:   { pts: 1, cap: 20 },    // v5.41: ハンモックで寝る (同15秒に1回)。v5.42: 上限 10→20
  bed:       { pts: 1, cap: 20 },    // v5.56: 街のベッドで寝る (クライアントが15秒に1回送る)
  swim:      { pts: 1, cap: 20 },    // v5.41: 泳ぐ (同10秒に1回。楽園の海/ラグーンと冒険の湖)。v5.42: 上限 10→20
  scope:     { pts: 1, cap: 20 },    // v5.43: 展望デッキの望遠鏡を覗く (クライアントが10秒に1回送る)
  golf:      { pts: 3,  cap: 10 },   // v5.44: 楽園島のパターゴルフのカップイン (クライアント v5.85 が申告)
  juice:     { pts: 1,  cap: 40 },   // v5.45: 楽園島の売店ジュース (飲むと5分間、クライアント v5.88 が15秒ごとに申告)
  slide:     { pts: 3,  cap: 10 },   // v5.46: 楽園島の山頂滑り台 (ループ付き) の完走 (クライアント v5.89 が申告)
  crab:      { pts: 1,  cap: 20 },   // v5.47: 楽園島のカニなでなで (クライアント v5.91 が申告)
  orb:       { pts: 2,  cap: 10 },   // v5.48: 楽園の空の緑オーブ (クライアント v5.92 が申告)
  basket:    { pts: 3,  cap: 10 },   // v5.49: 楽園島のバスケットシュートのゴール (クライアント v5.96 が申告)
  goat:      { pts: 1,  cap: 20 },   // v5.49: 楽園島のヤギなでなで (クライアント v5.96 が申告)
  raid:      { pts: 100, cap: 1 },   // v5.51: レイドボス撃破でエリア内の全員へ (サーバー側で付与。EARN_KINDS にも入れてあるが通常は /api/raid/attack の撃破処理から呼ばれる)
  athletic:  { pts: 5,  cap: 3 },   // v5.55: そらアスレチックの2回目以降のクリア (サーバー側で位置検証してから付与。EARN_KINDS には入れない)
  adv_clear: { pts: 300, cap: 1 },   // v5.35: 冒険制覇ボーナス。呼ばれるのは cleared の false→true 遷移時だけなので一生に1回。cap は二重付与への保険。v5.39: 100→300 に訂正
  adv_replay: { pts: 100, cap: Infinity }   // v5.35: リプレイ制覇ボーナス。日次上限なし (リプレイ自体が解放者限定なのでインフレの心配なし)。v5.39: 20→100 に訂正
};
const pointsMem = new Map();   // フォールバック用: loginId -> pts
const dailyMem = new Map();    // フォールバック用: loginId|day|kind -> cnt
function jstDay() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}
async function pointsOf(key) {
  if (!pool) return pointsMem.get(key) || 0;
  const r = await pool.query('SELECT pts FROM points WHERE login_id = $1', [key]);
  return r.rows.length ? r.rows[0].pts : 0;
}
async function awardPoints(key, kind) {
  const rule = POINT_RULES[kind];
  if (!rule) return { added: 0, total: await pointsOf(key) };
  const day = jstDay();
  if (!pool) {
    const dk = key + '|' + day + '|' + kind;
    const cnt = dailyMem.get(dk) || 0;
    if (cnt >= rule.cap) return { added: 0, total: pointsMem.get(key) || 0 };
    dailyMem.set(dk, cnt + 1);
    const total = (pointsMem.get(key) || 0) + rule.pts;
    pointsMem.set(key, total);
    return { added: rule.pts, total };
  }
  const r = await pool.query('SELECT cnt FROM points_daily WHERE login_id = $1 AND day = $2 AND kind = $3', [key, day, kind]);
  const cnt = r.rows.length ? r.rows[0].cnt : 0;
  if (cnt >= rule.cap) return { added: 0, total: await pointsOf(key) };
  await pool.query(
    `INSERT INTO points_daily (login_id, day, kind, cnt) VALUES ($1, $2, $3, 1)
     ON CONFLICT (login_id, day, kind) DO UPDATE SET cnt = points_daily.cnt + 1`,
    [key, day, kind]);
  await pool.query(
    `INSERT INTO points (login_id, pts) VALUES ($1, $2)
     ON CONFLICT (login_id) DO UPDATE SET pts = points.pts + $2`,
    [key, rule.pts]);
  return { added: rule.pts, total: await pointsOf(key) };
}
async function pointsTop(n) {
  let rows;
  if (!pool) {
    rows = [...pointsMem.entries()].map(([login_id, pts]) => ({ login_id, pts }));
  } else {
    const r = await pool.query('SELECT login_id, pts FROM points ORDER BY pts DESC, login_id ASC LIMIT $1', [n]);
    rows = r.rows;
  }
  rows.sort((a, b) => b.pts - a.pts);
  return rows.slice(0, n).map(r => {
    const acc = accounts.get(r.login_id);
    return { name: acc ? acc.displayName : r.login_id, points: r.pts };
  });
}
async function pointsAll() {
  const totals = new Map();
  if (!pool) {
    for (const [k, v] of pointsMem) totals.set(k, v);
  } else {
    const r = await pool.query('SELECT login_id, pts FROM points');
    for (const row of r.rows) totals.set(row.login_id, row.pts);
  }
  const list = [];
  for (const [key, a] of accounts) list.push({ name: a.displayName, loginId: a.loginId, points: totals.get(key) || 0, doll: a.doll || null, wings: !!(a.wings || a.isHost), adv: !!(a.adv || a.isHost), wingUp: !!a.wingUp, isHost: !!a.isHost });   // v5.32: 店主パネル用に解放状態も返す / v5.33: 冒険の解放状態も追加 / v5.55: 羽グレードアップも
  list.sort((a, b) => b.points - a.points);
  return list;
}

// ---------- 店主アカウントの種まき (v3.3) ----------
// 環境変数 HOST_PASSWORD が設定されていれば、起動のたびに店主アカウントが
// 無い場合だけ作り直す。既存のアカウントは上書きしない。
const HOST_LOGIN_ID = (process.env.HOST_LOGIN_ID || 'vera').trim().toLowerCase();
const HOST_DISPLAY_NAME = (process.env.HOST_DISPLAY_NAME || 'ベラ').trim() || 'ベラ';
async function ensureHostAccount() {
  const pw = process.env.HOST_PASSWORD || '';
  if (!pw || pw.length < 4) return;
  if (accounts.has(HOST_LOGIN_ID)) return;
  const salt = crypto.randomBytes(16).toString('hex');
  const account = {
    loginId: HOST_LOGIN_ID, salt, hash: hashPw(pw, salt),
    displayName: HOST_DISPLAY_NAME, avatarType: 'vera', avatarColor: 'violet',
    isHost: HOST_LOGIN_ID === 'vera', adv: false, createdAt: Date.now()
  };
  accounts.set(HOST_LOGIN_ID, account);
  try { await storeSaveAccount(account); } catch (e) { console.error('店主アカウントの保存に失敗:', e.message); }
}

// ---------- ログイン記憶 (v3.3) ----------
// SESSION_SECRET が設定されていれば、トークンは秘密鍵付きの署名トークンになり、
// サーバーの再起動・再デプロイをまたいで有効 (有効期限30日)。
const SESSION_SECRET = process.env.SESSION_SECRET || '';
const TOKEN_TTL_MS = 30 * 24 * 3600 * 1000;
function makeToken(loginId) {
  if (!SESSION_SECRET) return crypto.randomBytes(24).toString('hex');
  const exp = Date.now() + TOKEN_TTL_MS;
  const body = loginId + '.' + exp;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('hex');
  return body + '.' + sig;
}
function tokenToLoginId(token) {
  if (!token) return null;
  if (SESSION_SECRET && token.split('.').length === 3) {
    const parts = token.split('.');
    const id = parts[0], exp = parts[1], sig = parts[2];
    if (!id || !exp || !sig) return null;
    if (Date.now() > Number(exp)) return null;
    const expect = crypto.createHmac('sha256', SESSION_SECRET).update(id + '.' + exp).digest('hex');
    let a, b;
    try { a = Buffer.from(sig, 'hex'); b = Buffer.from(expect, 'hex'); } catch (e) { return null; }
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return id.toLowerCase();
  }
  return sessions.get(token) || null;
}

// ---------- 実行時状態 ----------
const sessions = new Map();  // token -> loginId(小文字)
const presence = new Map();  // loginId(小文字) -> {x, z, yaw, lastSeen, joinedAt, emote, emoteAt}
const PRESENCE_FRESH_MS = 30000;
const PRESENCE_KEEP_MS = 180000;
const EMOTES = ['raise', 'jump', 'bow', 'joy', 'hug', 'chu']; // v5.28
let messages = [];           // {id, name, text, ts}
let nextMsgId = 1;
let fireworksAt = 0;         // v4.3: 花火が最後に発射された時刻 (全員への放送は /api/players の応答に載せる)
const FIREWORKS_COOLDOWN_MS = 10000;
let balloonAt = 0;           // v4.9: 気球が飛び立った時刻 (全員への放送は /api/players の応答に載せる)
let balloonBy = '';          // v4.9: 気球に乗っている人の loginId
const BALLOON_CYCLE_MS = 50000;   // v4.9: 上昇15s＋滞空14s＋下降15s＋着陸後の間隔6s
let birdsBy = ['', '', ''];  // v5.13: 怪鳥3羽に乗っている人の loginId ('' は空き)
let birdsAt = [0, 0, 0];     // v5.13: 怪鳥に乗り始めた時刻

const AVATAR_TYPES = ['vera', 'girl', 'boy'];
const DOLL_TYPES = ['pokute', 'hani', 'pochi', 'aria'];   // v5.61: アリア (銀髪メスッテ) を追加   // v5.29: ごほうびオリジナル人形 (解放した本人だけが使える)。v5.31: ハニ (黒トンベリ) を追加。v5.50: ポチ (柴犬のせ兜のララフェル) を追加
const AVATAR_COLORS = ['violet', 'red', 'blue', 'green', 'yellow'];

function hashPw(pw, salt) {
  return crypto.pbkdf2Sync(pw, salt, 100000, 32, 'sha256').toString('hex');
}
function publicAccount(a) {
  return { loginId: a.loginId, displayName: a.displayName, avatarType: a.avatarType, avatarColor: a.avatarColor, isHost: a.isHost, doll: a.doll || null, wings: !!(a.wings || a.isHost), adv: !!(a.adv || a.isHost), wingUp: !!a.wingUp, advCleared: advProgressOf(a.loginId.toLowerCase()).cleared };   // v5.30: 店主は最初から翼あり / v5.33: 冒険も店主は最初から解放 / v5.34: 制覇フラグ (進化ミニオン用) / v5.55: 羽グレードアップ (店主もコースをクリアして取る)
}
function authOf(body) {
  if (!body || !body.token) return null;
  const id = tokenToLoginId(body.token);
  if (!id) return null;
  return accounts.get(id) || null;
}

// ---------- API ----------
async function apiRegister(body, res) {
  const loginId = String(body.loginId || '').trim();
  const password = String(body.password || '');
  const displayName = String(body.displayName || 'ベラ').trim().slice(0, 20) || 'ベラ';
  let avatarType = AVATAR_TYPES.includes(body.avatarType) ? body.avatarType : 'girl';
  const avatarColor = AVATAR_COLORS.includes(body.avatarColor) ? body.avatarColor : 'violet';
  if (!loginId || loginId.length > 32) return sendJson(res, 400, { error: 'ログインIDを入力してください' });
  if (password.length < 4) return sendJson(res, 400, { error: 'パスワードは4文字以上にしてください' });
  const key = loginId.toLowerCase();
  if (avatarType === 'vera' && key !== HOST_LOGIN_ID) avatarType = 'girl';   // ベラ人形は店主専用 (v4.1)
  if (accounts.has(key)) return sendJson(res, 409, { error: 'そのログインIDはすでに使われています' });
  const salt = crypto.randomBytes(16).toString('hex');
  const account = {
    loginId, salt, hash: hashPw(password, salt), displayName, avatarType, avatarColor,
    isHost: key === 'vera', doll: null, wings: false, adv: false, wingUp: false, createdAt: Date.now()
  };
  accounts.set(key, account);
  try {
    await storeSaveAccount(account);
  } catch (e) {
    console.error('アカウント保存に失敗:', e.message);
    accounts.delete(key);
    return sendJson(res, 500, { error: '保存に失敗しました。少し待ってから再度お試しください' });
  }
  const token = makeToken(key);
  sessions.set(token, key);
  const bonus = await awardPoints(key, 'login');
  return sendJson(res, 200, { token, account: publicAccount(account), points: bonus.total, bonus: bonus.added });
}

async function apiLogin(body, res) {
  const key = String(body.loginId || '').trim().toLowerCase();
  const password = String(body.password || '');
  const a = accounts.get(key);
  if (!a) return sendJson(res, 401, { error: 'IDかパスワードが違います' });
  const h = Buffer.from(hashPw(password, a.salt), 'hex');
  const stored = Buffer.from(a.hash, 'hex');
  if (h.length !== stored.length || !crypto.timingSafeEqual(h, stored)) {
    return sendJson(res, 401, { error: 'IDかパスワードが違います' });
  }
  const token = makeToken(key);
  sessions.set(token, key);
  const bonus = await awardPoints(key, 'login');
  return sendJson(res, 200, { token, account: publicAccount(a), points: bonus.total, bonus: bonus.added });
}

async function apiMe(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 200, { account: null });
  // v5.18: 自動ログイン (30日トークン) でも、その日初めてならログインボーナスを付ける
  const bonus = await awardPoints(a.loginId.toLowerCase(), 'login');
  return sendJson(res, 200, { account: publicAccount(a), points: bonus.total, bonus: bonus.added });
}

function apiLogout(body, res) {
  if (body && body.token) {
    const id = sessions.get(body.token);
    sessions.delete(body.token);
    if (id) presence.delete(id);
  }
  return sendJson(res, 200, { ok: true });
}

function apiHeartbeat(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const now = Date.now();
  const prev = presence.get(key);
  const sameVisit = !!prev && (now - prev.lastSeen <= PRESENCE_KEEP_MS);
  presence.set(key, {
    x: +body.x || 0, z: +body.z || 0, yaw: +body.yaw || 0, ry: +body.ry || 0, lie: body.lie ? 1 : 0, lastSeen: now,
    joinedAt: sameVisit ? prev.joinedAt : now,
    emote: sameVisit ? prev.emote : null,
    emoteAt: sameVisit ? prev.emoteAt : 0
  });
  return sendJson(res, 200, { ok: true });
}

function apiPlayers(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const meKey = a.loginId.toLowerCase();
  const now = Date.now();
  const list = [];
  for (const [key, p] of presence) {
    if (now - p.lastSeen > PRESENCE_KEEP_MS) { presence.delete(key); continue; }
    if (key === meKey) continue;
    if (now - p.lastSeen > PRESENCE_FRESH_MS) continue;
    const acc = accounts.get(key);
    if (!acc) continue;
    list.push({
      id: key, name: acc.displayName, avatarType: acc.avatarType, avatarColor: acc.avatarColor,
      isHost: acc.isHost, wings: !!(acc.wings || acc.isHost), adv: !!(acc.adv || acc.isHost), wingUp: !!acc.wingUp, advCleared: advProgressOf(key).cleared, x: p.x, z: p.z, yaw: p.yaw, ry: p.ry || 0,   // v5.55: wingUp (金色の羽の表示用)
      joinedAt: p.joinedAt, emote: p.emote, emoteAt: p.emoteAt, lie: p.lie || 0
    });
  }
  // v5.13: 退出・タイムアウトした人の怪鳥は空きに戻す
  for (let i = 0; i < 3; i++) {
    if (birdsBy[i] && !presence.has(birdsBy[i].toLowerCase())) { birdsBy[i] = ''; birdsAt[i] = 0; }
  }
  return sendJson(res, 200, { players: list, fireworksAt, balloonAt, balloonBy, birdsBy, birdsAt, raid: raidPublic(), raidSelf: raidSelfOf(meKey) });   // v5.51: レイドボスの共有状態と本人のラン状態も一緒に配る
}

// v4.9: 公園の気球。乗った本人には即時応答し、他の全員には /api/players 経由で伝わる (花火と同じ方式)
async function apiBalloon(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const now = Date.now();
  if (now - balloonAt < BALLOON_CYCLE_MS) {
    return sendJson(res, 429, { error: 'cooldown', retryAfterMs: BALLOON_CYCLE_MS - (now - balloonAt) });
  }
  balloonAt = now;
  balloonBy = a.loginId;
  const pts = await awardPoints(a.loginId.toLowerCase(), 'balloon');
  return sendJson(res, 200, { ok: true, balloonAt, balloonBy, points: pts.total, added: pts.added });
}

// v5.13: 怪鳥の騎乗・降鳥。本人には即時応答し、他の全員には /api/players 経由で伝わる (気球と同じ方式)
async function apiBird(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const i = +body.bird;
  if (!(i >= 0 && i < 3)) return sendJson(res, 400, { error: 'bad bird' });
  const now = Date.now();
  if (body.off) {
    if (birdsBy[i] === a.loginId) { birdsBy[i] = ''; birdsAt[i] = 0; }
    return sendJson(res, 200, { ok: true, birdsBy, birdsAt });
  }
  if (birdsBy[i] && birdsBy[i] !== a.loginId && presence.has(birdsBy[i].toLowerCase())) {
    return sendJson(res, 429, { error: 'taken' });
  }
  // 別の鳥に乗っていたら降りておく
  for (let j = 0; j < 3; j++) if (birdsBy[j] === a.loginId) { birdsBy[j] = ''; birdsAt[j] = 0; }
  birdsBy[i] = a.loginId;
  birdsAt[i] = now;
  const pts = await awardPoints(a.loginId.toLowerCase(), 'bird');
  return sendJson(res, 200, { ok: true, birdsBy, birdsAt, points: pts.total, added: pts.added });
}

// v4.3: 山頂の発射ボタン。押した本人には即時応答し、他の全員には /api/players 経由で伝わる
async function apiFireworks(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const now = Date.now();
  if (now - fireworksAt < FIREWORKS_COOLDOWN_MS) {
    return sendJson(res, 429, { error: 'cooldown', retryAfterMs: FIREWORKS_COOLDOWN_MS - (now - fireworksAt) });
  }
  fireworksAt = now;
  const pts = await awardPoints(a.loginId.toLowerCase(), 'fireworks');
  return sendJson(res, 200, { ok: true, fireworksAt, points: pts.total, added: pts.added });
}

function apiEmote(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const emote = String(body.emote || '');
  if (!EMOTES.includes(emote)) return sendJson(res, 400, { error: 'unknown emote' });
  const key = a.loginId.toLowerCase();
  const now = Date.now();
  const prev = presence.get(key);
  const sameVisit = !!prev && (now - prev.lastSeen <= PRESENCE_KEEP_MS);
  presence.set(key, {
    x: prev ? prev.x : (+body.x || 0),
    z: prev ? prev.z : (+body.z || 0),
    yaw: prev ? prev.yaw : (+body.yaw || 0),
    lastSeen: prev ? prev.lastSeen : now,
    joinedAt: sameVisit ? prev.joinedAt : now,
    emote, emoteAt: now
  });
  return sendJson(res, 200, { ok: true });
}

function apiSay(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const text = String(body.text || '').trim().slice(0, 200);
  if (!text) return sendJson(res, 400, { error: 'empty' });
  const msg = { id: nextMsgId++, from: a.loginId.toLowerCase(), name: a.displayName, text, ts: Date.now() };
  messages.push(msg);
  if (messages.length > 50) messages = messages.slice(-50);
  return sendJson(res, 200, { ok: true, message: msg });
}

function apiMessages(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const since = +body.sinceId || 0;
  return sendJson(res, 200, { messages: messages.filter(m => m.id > since) });
}

function apiLeave(body, res) {
  const a = authOf(body);
  if (a) presence.delete(a.loginId.toLowerCase());
  return sendJson(res, 200, { ok: true });
}

// ---------- 掲示板API (v4.0) ----------
async function apiBoardList(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const posts = await boardList();
  return sendJson(res, 200, { posts, isHost: !!a.isHost });
}

async function apiBoardPost(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const text = String(body.text || '').trim().slice(0, 200);
  if (!text) return sendJson(res, 400, { error: 'empty' });
  const post = await boardAdd(a.loginId.toLowerCase(), a.displayName, text);
  const pts = await awardPoints(a.loginId.toLowerCase(), 'board');
  return sendJson(res, 200, { ok: true, post, points: pts.total, added: pts.added });
}

async function apiBoardDelete(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  if (!a.isHost) return sendJson(res, 403, { error: '削除できるのは店主だけです' });
  const id = +body.id || 0;
  if (!id) return sendJson(res, 400, { error: 'bad id' });
  await boardDelete(id);
  return sendJson(res, 200, { ok: true });
}

// v5.16: クライアント側だけの遊び (クレーン/メリーゴーラウンド/入浴) の加算受付
const EARN_KINDS = ['crane', 'crane_big', 'carousel', 'bath', 'milk', 'shell', 'shell_rare', 'flower', 'hammock', 'swim', 'scope', 'bed', 'golf', 'juice', 'slide', 'crab', 'orb', 'basket', 'goat', 'raid'];   // v5.40: shell/shell_rare を追加。v5.41: のんびりポイント3種を追加。v5.43: scope を追加。v5.44: golf を追加。v5.45: juice を追加。v5.46: slide を追加。v5.47: crab を追加。v5.48: orb を追加。v5.49: basket/goat を追加。v5.51: raid (レイドボス撃破) を追加。v5.56: bed (街のベッドで寝る) を追加
async function apiPointsEarn(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const kind = String(body.kind || '');
  if (!EARN_KINDS.includes(kind)) return sendJson(res, 400, { error: 'bad kind' });
  const pts = await awardPoints(a.loginId.toLowerCase(), kind);
  return sendJson(res, 200, { ok: true, points: pts.total, added: pts.added });
}
async function apiPointsMe(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const top = await pointsTop(3);
  const all = await pointsTop(1000);
  let rank = 0;
  const mine = await pointsOf(key);
  const sorted = all.map(t => t.points);
  rank = sorted.filter(p => p > mine).length + 1;
  return sendJson(res, 200, { points: mine, rank, top });
}
// v5.29: アバターの切り替え (通常人形 + 解放済みのオリジナル人形だけ許可)
async function apiAvatarSet(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const type = String(body.type || '');
  let ok = AVATAR_TYPES.includes(type) && !(type === 'vera' && key !== HOST_LOGIN_ID);
  if (DOLL_TYPES.includes(type) && a.doll === type) ok = true;
  if (!ok) return sendJson(res, 403, { error: 'その人形は使えません' });
  a.avatarType = type;
  if (pool) { try { await pool.query('UPDATE accounts SET avatar_type = $1 WHERE login_id = $2', [type, key]); } catch (e) { console.error('アバター変更のDB保存に失敗:', e.message); } }
  else saveData();
  return sendJson(res, 200, { account: publicAccount(a) });
}

// v5.29: 店主がオリジナル人形を解放する (500pt到達の確認後に使う)
async function apiDollGrant(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  if (!a.isHost) return sendJson(res, 403, { error: '店主だけが渡せます' });
  const key = String(body.loginId || '').trim().toLowerCase();
  const doll = body.doll === null || body.doll === undefined ? null : String(body.doll);
  if (doll !== null && !DOLL_TYPES.includes(doll)) return sendJson(res, 400, { error: '不明な人形です' });
  const target = accounts.get(key);
  if (!target) return sendJson(res, 404, { error: 'そのアカウントがありません' });
  target.doll = doll;
  if (doll === null && DOLL_TYPES.includes(target.avatarType)) target.avatarType = 'girl';
  if (pool) { try { await pool.query('UPDATE accounts SET doll = $1, avatar_type = $2 WHERE login_id = $3', [doll, target.avatarType, key]); } catch (e) { console.error('人形付与のDB保存に失敗:', e.message); } }
  else saveData();
  return sendJson(res, 200, { ok: true, account: publicAccount(target) });
}

// v5.30: 店主が翼を解放する (1000pt到達の確認後に使う)。wings:false で取り消しもできる
async function apiWingsGrant(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  if (!a.isHost) return sendJson(res, 403, { error: '店主だけが渡せます' });
  const key = String(body.loginId || '').trim().toLowerCase();
  const target = accounts.get(key);
  if (!target) return sendJson(res, 404, { error: 'そのアカウントがありません' });
  target.wings = body.wings !== false;
  if (pool) { try { await pool.query('UPDATE accounts SET wings = $1 WHERE login_id = $2', [!!target.wings, key]); } catch (e) { console.error('翼付与のDB保存に失敗:', e.message); } }
  else saveData();
  return sendJson(res, 200, { ok: true, account: publicAccount(target) });
}

// v5.33: 店主が冒険ワールドを解放する (1500pt到達の確認後に使う)。adv:false で取り消しもできる
async function apiAdvGrant(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  if (!a.isHost) return sendJson(res, 403, { error: '店主だけが渡せます' });
  const key = String(body.loginId || '').trim().toLowerCase();
  const target = accounts.get(key);
  if (!target) return sendJson(res, 404, { error: 'そのアカウントがありません' });
  target.adv = body.adv !== false;
  if (pool) { try { await pool.query('UPDATE accounts SET adv = $1 WHERE login_id = $2', [!!target.adv, key]); } catch (e) { console.error('冒険付与のDB保存に失敗:', e.message); } }
  else saveData();
  return sendJson(res, 200, { ok: true, account: publicAccount(target) });
}

// v5.33: 冒険の進み具合 (星の石: cave=洞窟 / maze=遺跡の迷路 / summit=山頂)。3つ揃うと cleared
// v5.34: mode (ボスの難易度名) / fishNormal・fishRare (釣った魚の在庫) / buff (待機中のバフ倍率) も同じ行に保存
function advProgressOf(key) {
  return advMem.get(key) || advDefault();
}

// v5.36: 内部の buff は倍率への「ボーナス分」(0=なし)。API で外に出す時は合計倍率
// (1+ボーナス) に直し、浮動小数の誤差が出ないよう小数2桁に丸める (ボーナスなしは 0)。
function buffMult(buff) { return buff > 0 ? Math.round((1 + buff) * 100) / 100 : 0; }
// v5.37: 体力バフpt からの換算 (ハート上限は2ptに+1、回復量は4ptに+1)
function hpHearts(pts) { return Math.floor((pts | 0) / 2); }
function hpHeal(pts) { return Math.floor((pts | 0) / 4); }
function pubAdvProg(prog) { const hp = prog.hpPts | 0; return { ...prog, buff: buffMult(prog.buff || 0), hpPts: hp, heartsBonus: hpHearts(hp), healBonus: hpHeal(hp), replay: { cave: !!prog.rpCave, maze: !!prog.rpMaze, summit: !!prog.rpSummit } }; }   // v5.38: replay=保存済みリプレイ進行 (rp* の読みやすい別名)

async function saveAdvProg(key, prog) {
  advMem.set(key, prog);
  if (pool) {
    try {
      await pool.query(
        `INSERT INTO adv_progress (login_id, cave, maze, summit, cleared, mode, fish_normal, fish_rare, buff, hp_pts, rp_cave, rp_maze, rp_summit)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (login_id) DO UPDATE SET cave = $2, maze = $3, summit = $4, cleared = $5, mode = $6, fish_normal = $7, fish_rare = $8, buff = $9, hp_pts = $10, rp_cave = $11, rp_maze = $12, rp_summit = $13`,
        [key, prog.cave, prog.maze, prog.summit, prog.cleared, prog.mode || null, prog.fishNormal | 0, prog.fishRare | 0, prog.buff || 0, prog.hpPts | 0, !!prog.rpCave, !!prog.rpMaze, !!prog.rpSummit]);
    } catch (e) { console.error('冒険進捗のDB保存に失敗:', e.message); }
  }
}

// v5.35: 進捗保存の共通処理。cleared が false→true に遷移した時だけ制覇ボーナス +300pt を (v5.39 で訂正)
// 付与し、付与量を返す (遷移でない / 付与されなかった場合は 0)。cleared は true から
// false に戻る経路が無いので、付与は各プレイヤー一生に1回だけ起きる。
async function saveAdvProgAward(key, prog, wasCleared) {
  await saveAdvProg(key, prog);
  if (!wasCleared && prog.cleared) {
    const r = await awardPoints(key, 'adv_clear');
    return r.added || 0;
  }
  return 0;
}

async function apiAdvState(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  return sendJson(res, 200, { ok: true, progress: pubAdvProg(advProgressOf(a.loginId.toLowerCase())) });
}

async function apiAdvTouch(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const stone = String(body.stone || '');
  if (!['cave', 'maze', 'summit'].includes(stone)) return sendJson(res, 400, { error: '不明な石です' });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  const wasCleared = !!prog.cleared;
  prog[stone] = true;
  prog.cleared = !!(prog.cave && prog.maze && prog.summit);
  const advAward = await saveAdvProgAward(key, prog, wasCleared);
  const resp = { ok: true, progress: pubAdvProg(prog) };
  if (advAward > 0) resp.advAward = advAward;   // v5.35: 制覇した瞬間の応答にだけ載る
  return sendJson(res, 200, resp);
}

// v5.34: 山頂ボス戦の勝利記録。難易度モード名も一緒に残す (制覇扱いは他の石と同じ)
const BOSS_MODES = { geki: 'ゲキムズ', chou: '超ムズ', maji: 'マジムズ' };
async function apiAdvBoss(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const label = BOSS_MODES[String(body.mode || '')];
  if (!label) return sendJson(res, 400, { error: '不明な難易度です' });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  const wasCleared = !!prog.cleared;
  prog.summit = true;
  prog.mode = label;
  prog.cleared = !!(prog.cave && prog.maze && prog.summit);
  const advAward = await saveAdvProgAward(key, prog, wasCleared);
  const resp = { ok: true, progress: pubAdvProg(prog) };
  if (advAward > 0) resp.advAward = advAward;   // v5.35: 制覇した瞬間の応答にだけ載る
  return sendJson(res, 200, resp);
}

// v5.38: リプレイ (ニューゲーム) の進行保存。本編の記録 (cave/maze/summit/cleared/mode)
// には一切触らず、rp* だけを読み書きする。対象は本編制覇済みの人だけ (未制覇は 400)。
// v5.39: 洞窟と迷宮は順不同 (どちらを先にクリアしてもよい)。山頂ボスは洞窟+迷宮の後、は従来どおり。
async function apiAdvReplayStage(body, res) {   // 石のステージ (洞窟・迷宮) のクリア保存
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const stone = String(body.stone || '');
  if (!['cave', 'maze'].includes(stone)) return sendJson(res, 400, { error: '不明な石です' });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  if (!prog.cleared) return sendJson(res, 400, { error: 'まだ制覇していません' });
  if (stone === 'cave') prog.rpCave = true; else prog.rpMaze = true;   // v5.39: 順不同 (迷宮が先でもよい)
  await saveAdvProg(key, prog);
  return sendJson(res, 200, { ok: true, progress: pubAdvProg(prog) });
}

async function apiAdvReplayBoss(body, res) {   // 山頂ボス勝利の保存 (本編の /api/adv/boss のリプレイ版。mode は検証だけに使い、本編の mode には書かない)
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const label = BOSS_MODES[String(body.mode || '')];
  if (!label) return sendJson(res, 400, { error: '不明な難易度です' });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  if (!prog.cleared) return sendJson(res, 400, { error: 'まだ制覇していません' });
  if (!(prog.rpCave && prog.rpMaze)) return sendJson(res, 400, { error: 'リプレイの洞窟と迷宮がまだです' });
  prog.rpSummit = true;
  await saveAdvProg(key, prog);
  return sendJson(res, 200, { ok: true, progress: pubAdvProg(prog) });
}

async function apiAdvReplayReset(body, res) {   // 保存済みリプレイを消して最初から (本編の記録は不変)
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  prog.rpCave = false; prog.rpMaze = false; prog.rpSummit = false;
  await saveAdvProg(key, prog);
  return sendJson(res, 200, { ok: true, progress: pubAdvProg(prog) });
}

// v5.35: リプレイ (ニューゲーム) 制覇のごほうび +100pt (v5.39 で 20→100 に訂正)。本編の制覇記録がある人だけが対象で、
// 未制覇の人が呼んでも何も起きない。
// v5.38: 支払いは rp 3つが全部揃った時だけ (揃っていない呼び出しは 400)。支払いと同時に
// rp を空に戻すので、次の周回はまっさらから始まり、二重払いも起きない (日次上限なし)。
async function apiAdvReplayClear(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  if (!prog.cleared) return sendJson(res, 400, { error: 'まだ制覇していません' });
  if (!(prog.rpCave && prog.rpMaze && prog.rpSummit)) return sendJson(res, 400, { error: 'リプレイがまだ終わっていません' });
  prog.rpCave = false; prog.rpMaze = false; prog.rpSummit = false;
  await saveAdvProg(key, prog);
  const r = await awardPoints(key, 'adv_replay');
  const resp = { ok: true, progress: pubAdvProg(prog) };
  if (r.added > 0) resp.advAward = r.added;
  return sendJson(res, 200, resp);
}

// v5.34: 湖の釣り。catch=魚を1匹得る (rare=true は星の魚)。
// v5.37: eat=焚き火で焼いて1匹食べる (通常→レアの順)。魚は体力バフになり、食べるたびに
// hpPts が貯まる (通常 +1pt / レア +3pt、上限なし)。応答には ate (normal/rare) と食後の
// hpPts・heartsBonus・healBonus を載せる。consume=ボス戦開始時に攻撃バフと体力バフを
// 両方使う (攻撃倍率 atkMult と体力効果を返して、両方 0 に戻す。1戦分)。
async function apiAdvFish(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const prog = { ...advProgressOf(key) };
  const action = String(body.action || '');
  if (action === 'catch') {
    if (body.rare) prog.fishRare = (prog.fishRare | 0) + 1;
    else prog.fishNormal = (prog.fishNormal | 0) + 1;
    await saveAdvProg(key, prog);
    return sendJson(res, 200, { ok: true, progress: pubAdvProg(prog) });
  }
  if (action === 'eat') {
    let ate = null;
    if ((prog.fishNormal | 0) > 0) { prog.fishNormal--; prog.hpPts = (prog.hpPts | 0) + 1; ate = 'normal'; }
    else if ((prog.fishRare | 0) > 0) { prog.fishRare--; prog.hpPts = (prog.hpPts | 0) + 3; ate = 'rare'; }
    else return sendJson(res, 400, { error: '魚を持っていない' });
    await saveAdvProg(key, prog);
    return sendJson(res, 200, { ok: true, ate, hpPts: prog.hpPts | 0, heartsBonus: hpHearts(prog.hpPts), healBonus: hpHeal(prog.hpPts), progress: pubAdvProg(prog) });
  }
  if (action === 'consume') {
    const atkMult = buffMult(prog.buff || 0);
    const hp = prog.hpPts | 0;
    prog.buff = 0;
    prog.hpPts = 0;
    await saveAdvProg(key, prog);
    return sendJson(res, 200, { ok: true, buff: atkMult, atkMult, hpPts: hp, heartsBonus: hpHearts(hp), healBonus: hpHeal(hp), progress: pubAdvProg(prog) });
  }
  return sendJson(res, 400, { error: '不明な操作です' });
}

// v5.37: 攻撃バフの入手先。お参り (祠) と動物の世話はどちらも +0.25、クールダウンは
// プレイヤーごと・種類ごとにサーバーで数える (メモリ内。再起動でリセットされるのは許容)。
// v5.39: 湧き水 (drink) を追加。巨樹エリアの窪地の水を飲むと +0.5、クールダウン180秒。
// 3種とも同じ buff に貯まり、ボス戦開始の consume でまとめて使われる。
const PRAY_COOLDOWN_MS = 30000;
const CARE_COOLDOWN_MS = 20000;
const DRINK_COOLDOWN_MS = 180000;
const RAID_DRINK_COOLDOWN_MS = 5000;   // v5.57: レイドの力の泉だけ5秒
const prayAt = new Map();   // loginId -> 最後にお参りした時刻
const careAt = new Map();   // loginId -> 最後に世話した時刻
const drinkAt = new Map();   // loginId -> 最後に湧き水を飲んだ時刻
const BUFF_GAINS = {
  pray:  { table: prayAt,  cd: PRAY_COOLDOWN_MS,  gain: 0.25 },
  care:  { table: careAt,  cd: CARE_COOLDOWN_MS,  gain: 0.25 },
  drink: { table: drinkAt, cd: DRINK_COOLDOWN_MS, gain: 0.5 }
};
async function advBuffGain(body, res, kind) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const cfg = BUFF_GAINS[kind];
  const table = cfg.table;
  let cd = cfg.cd;
  const now = Date.now();
  if (kind === 'drink') {
    const pr = presence.get(key);
    if (pr && pr.x < -300) {
      // v5.58: レイドの力の泉はハート+1 (5秒クールダウン)。攻撃バフは増えない
      const run = raidRuns.get(key);
      if (!run || run.hearts <= 0) return sendJson(res, 400, { error: '今は飲めないよ' });
      if (run.hearts >= run.maxHearts) return sendJson(res, 400, { error: 'ハートは満タンだよ' });
      const leftR = RAID_DRINK_COOLDOWN_MS - (now - (table.get(key) || 0));
      if (leftR > 0) return sendJson(res, 429, { error: 'cooldown', retryAfterSec: Math.ceil(leftR / 1000) });
      table.set(key, now);
      run.hearts += 1;
      const progR = advProgressOf(key);
      return sendJson(res, 200, { ok: true, healed: true, hearts: run.hearts, maxHearts: run.maxHearts, buff: buffMult(progR.buff || 0), cdSec: Math.round(RAID_DRINK_COOLDOWN_MS / 1000), progress: pubAdvProg(progR) });
    }
  }
  const left = cd - (now - (table.get(key) || 0));
  if (left > 0) return sendJson(res, 429, { error: 'cooldown', retryAfterSec: Math.ceil(left / 1000) });
  table.set(key, now);
  const prog = { ...advProgressOf(key) };
  prog.buff = Math.round(((prog.buff || 0) + cfg.gain) * 100) / 100;
  await saveAdvProg(key, prog);
  return sendJson(res, 200, { ok: true, buff: buffMult(prog.buff), cdSec: Math.round(cd / 1000), progress: pubAdvProg(prog) });   // v5.57: cdSec でクライアント表示を合わせる
}
async function apiAdvPray(body, res) { return advBuffGain(body, res, 'pray'); }
async function apiAdvCare(body, res) { return advBuffGain(body, res, 'care'); }
async function apiAdvDrink(body, res) { return advBuffGain(body, res, 'drink'); }

// ---------- v5.51: レイドボス (ワールド4) ----------
// 街の西・山の向こうの谷 (ワールド座標 x −600 付近) にいる最強のボス。入場は全員OK
// (ポイント・解放条件なし)。ボスはサーバー共有の1体で、誰かエリアにいる間だけ
// 最深部 (x=-656) からゲートライン (x=-602) へ前進する。ダメージを与えると少し
// 押し戻され、受けている間は前進が遅くなる。ゲートラインまで押し切られたら
// エリア内の全員が街まで吹き飛ばされ、ボスは全回復して最深部へ戻る。
// プレイヤーの体力はハート制 (5 + 魚の体力バフ分)。ボスの攻撃 (3秒ごと・予告1秒・
// 範囲10m) で減り、0 になった人だけが吹き飛ばされる。v5.53: ハートは時間でも
// 回復する (30秒に1個、回復バフで短縮・下限8秒)。攻撃バフ (atkMult) と魚の
// 体力バフはレイドでも効くが、v5.54 からラン終了時 (吹き飛ばし・帰還・ボス撃破)
// に消費されなくなった (adv 側の buff / hpPts はそのまま残る。消えるのは冒険
// エリアの山頂ボス戦開始時だけ)。撃破するとエリア内の全員へ raid +100pt (日次上限1)、
// お姫様は街へ行き、ボスは3時間後に復活してお姫様も檻へ戻る。
// 調整値の検証は diag/raidsim601.mjs (v5.52: ソロはポクテ連打でもゲート到達で敗北・
// バフ×2の4人で約9〜10分・3人ではほぼ不可能な想定)。
const RAID_BOSS_MAXHP = 110000;         // 1人では絶対に届かない体力 (v5.52で大幅増)
const RAID_BOSS_SPEED = 0.80;           // 前進速度 m/s (v5.52で加速)
const RAID_BOSS_SLOW = 0.35;            // ダメージを受けている間 (2秒以内) の速度倍率 (v5.52で弱体化)
const RAID_KNOCK = 0.0014;              // ダメージ1点あたりの押し戻し m (v5.52で弱体化)
const RAID_BOSS_DEEP_X = -656;          // ボスの初期位置 (最深部側)
const RAID_BOSS_MIN_X = -660;           // 押し戻しの下限 (初期位置より少しだけ奥まで)
const RAID_BOSS_GATE_X = -602;          // ゲートライン (ここまで来たら全員吹き飛ばし)
const RAID_BOSS_Z = 0;                  // ボスは谷の中央線 (z=0) を進む
const RAID_BOSS_ATK_MS = 3000;          // ボスの攻撃間隔 (v5.52で短縮)
const RAID_BOSS_TELE_MS = 1000;         // 攻撃の予告時間
const RAID_BOSS_RANGE = 10;             // ボスの攻撃が届く距離 (水平距離。飛行中でも届く)
const RAID_RESPAWN_MS = 3 * 3600 * 1000;   // 撃破から復活まで3時間
const RAID_DMG = { punch: 1.2, beam: 90, missile: 150 };   // 基礎ダメージ (atkMult 倍される)
const RAID_RANGE = { punch: 4, beam: 14, missile: 30 };     // 射程 (水平距離)
const RAID_BEAM_CD_MS = 4000;           // ビームのクールダウン (クライアント側のチャージ2秒と合わせて周期6秒)
const RAID_PUNCH_MIN_MS = 90;           // パンチの最小間隔 (連打の上限)
const RAID_AMMO_MAX = 5;               // ミサイルの所持上限 (補充箱で回復)
const RAID_REGEN_BASE_MS = 30000;      // v5.53: ハート1個の回復間隔 (回復バフ0の時)
const RAID_REGEN_PER_HEAL_MS = 4000;   // v5.53: 回復バフ1点ごとに間隔が短くなる量
const RAID_REGEN_MIN_MS = 8000;        // v5.53: 回復間隔の下限
const RAID_CRATE = { x: -598, z: 6 };   // ミサイル補充箱の場所
const RAID_AREA = { x0: -672, x1: -588, z0: -16, z1: 16 };   // ワールド4の範囲 (presence 座標の判定用)
// v5.59: お姫様の護送 (rescued=檻で待つ / following=ついて歩く / town=街の散歩 / captive=囚われ)
const RAID_CAGE_S = { x: -664, z: 0 };            // お姫様の檻 (クライアント RAID_CAGE と同じ)
const PRINCESS_MEET_R = 3;                        // 檻にこの距離まで近づくと出てきてついてくる
const PRINCESS_FOLLOW_DIST = 1.0;                 // プレイヤーの後ろこの距離を歩く
const PRINCESS_SPEED = 2.6;                       // 歩く速さ m/s (歩き2.3より少し速い)
const PRINCESS_SPEED_MAX = 7;                     // 離れた時の急ぎ足の上限 m/s
const PRINCESS_TELEPORT_GAP = 25;                 // これ以上離れたらプレイヤーのそばへ追いつく

let raidState = { alive: true, hp: RAID_BOSS_MAXHP, bossX: RAID_BOSS_DEEP_X, respawnAt: 0, princess: 'captive', lastHitAt: 0, teleAt: 0, nextAtkAt: 0, wipeAt: 0 };
const raidRuns = new Map();   // loginId -> {hearts, maxHearts, ammo, beamCdUntil, punchAt, lastHealAt} (ラン中だけ存在)
const raidBlown = new Map();  // loginId -> 吹き飛ばされた時刻 (ランが消えた後もクライアントへ届くよう少し残す)
const raidFx = [];            // 直近の攻撃エフェクト {k, f, ts} (/api/players で配って全員に同じ演出を出す)
let princessPos = { x: RAID_CAGE_S.x, z: RAID_CAGE_S.z };   // v5.59: お姫様の位置 (メモリだけ。再起動で檻に戻る)
let princessTarget = null;    // v5.59: 今ついて行っている人の loginId (小文字)

async function raidSave() {
  if (!pool) return;   // DBが無い環境ではメモリ内だけ (従来のフォールバックと同じ扱い)
  try {
    await pool.query(
      `INSERT INTO raid_state (id, alive, hp, boss_x, respawn_at, princess) VALUES (1, $1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET alive = $1, hp = $2, boss_x = $3, respawn_at = $4, princess = $5`,
      [raidState.alive, Math.round(raidState.hp), raidState.bossX, raidState.respawnAt, raidState.princess]);
  } catch (e) { console.error('レイド状態のDB保存に失敗:', e.message); }
}
function raidInArea(p) {
  return !!p && p.x >= RAID_AREA.x0 && p.x <= RAID_AREA.x1 && p.z >= RAID_AREA.z0 && p.z <= RAID_AREA.z1;
}
function raidAtkMult(key) {   // 冒険バフ (攻撃) の合計倍率。バフが無ければ 1
  const m = buffMult(advProgressOf(key).buff || 0);
  return m > 0 ? m : 1;
}
async function raidConsume(key) {   // v5.54: ラン終了でも冒険バフ (攻撃・魚の体力pt) は消費しない (Vera指示)。呼び出し側は従来どおり残し、ここでは何もしない
}
function raidStartRun(key) {
  const prog = advProgressOf(key);
  const hearts = 5 + hpHearts(prog.hpPts | 0);   // 体力バフはハート上限に変わる (v5.37 と同じ換算)
  const run = { hearts, maxHearts: hearts, ammo: RAID_AMMO_MAX, beamCdUntil: 0, punchAt: 0, lastHealAt: Date.now() };   // v5.53: lastHealAt=ハート回復の時計
  raidRuns.set(key, run);
  return run;
}
function raidRegenMs(key) {   // v5.53: ハート1個分の回復間隔ms (回復バフが多いほど短い。下限8秒・上限30秒)
  const heal = hpHeal(advProgressOf(key).hpPts | 0);
  return Math.max(RAID_REGEN_MIN_MS, Math.min(RAID_REGEN_BASE_MS, RAID_REGEN_BASE_MS - RAID_REGEN_PER_HEAL_MS * heal));
}
function raidTrimFx() {
  const now = Date.now();
  while (raidFx.length && now - raidFx[0].ts > 1500) raidFx.shift();
  if (raidFx.length > 40) raidFx.splice(0, raidFx.length - 40);
}
function raidPublic() {   // /api/players で全員へ配る共有状態
  const now = Date.now();
  return {
    alive: raidState.alive,
    hpFrac: raidState.alive ? Math.max(0, raidState.hp / RAID_BOSS_MAXHP) : 0,
    bossX: Math.round(raidState.bossX * 10) / 10,
    respawnLeft: raidState.alive ? 0 : Math.max(0, Math.ceil((raidState.respawnAt - now) / 1000)),
    princess: raidState.princess,
    princessX: Math.round(princessPos.x * 10) / 10,   // v5.59: 護送中の位置 (rescued/following で意味を持つ)
    princessZ: Math.round(princessPos.z * 10) / 10,
    teleLeft: raidState.teleAt ? Math.max(0, raidState.teleAt + RAID_BOSS_TELE_MS - now) : -1,
    wipeAt: raidState.wipeAt || 0,
    fx: raidFx.filter(f => now - f.ts < 900)
  };
}
function raidSelfOf(key) {   // /api/players で本人へだけ配る自分のラン状態
  const run = raidRuns.get(key);
  return {
    hearts: run ? run.hearts : null,
    maxHearts: run ? run.maxHearts : null,
    ammo: run ? run.ammo : null,
    beamCdLeft: run ? Math.max(0, run.beamCdUntil - Date.now()) : 0,
    blownAt: raidBlown.get(key) || 0
  };
}
function raidPrincessTick(now) {   // v5.59: お姫様の護送 (raidTick の250msごとに呼ばれる)
  const st = raidState.princess;
  if (st !== 'rescued' && st !== 'following') return;
  if (raidState.alive) {   // 念のため: ボス生存中は檻の中
    raidState.princess = 'captive'; princessPos = { x: RAID_CAGE_S.x, z: RAID_CAGE_S.z }; princessTarget = null;
    raidSave(); return;
  }
  // エリア内にいる新鮮な presence の一覧
  const inArea = [];
  for (const [key, p] of presence) {
    if (now - p.lastSeen > PRESENCE_FRESH_MS) continue;
    if (raidInArea(p)) inArea.push([key, p]);
  }
  if (st === 'rescued') {
    princessPos = { x: RAID_CAGE_S.x, z: RAID_CAGE_S.z };
    // 檻に近づいた人がいたら出てきて、その人について歩き始める
    let best = null, bestD = PRINCESS_MEET_R;
    for (const [key, p] of inArea) {
      const d = Math.hypot(p.x - RAID_CAGE_S.x, p.z - RAID_CAGE_S.z);
      if (d <= bestD) { bestD = d; best = key; }
    }
    if (best) {
      raidState.princess = 'following'; princessTarget = best;
      raidSave();
    }
    return;
  }
  // following: ついて行っていた人が新鮮な presence のままエリア外 (街) へ出たら護送完了。
  // 切断 (presence が古い/無い) の場合は街へは行かず、エリア内の別の一番近い人に乗り換える。
  // 誰もいなければその場で待つ (誰か入ってきたらその人について行く)。
  const prevP = princessTarget ? presence.get(princessTarget) : null;
  if (prevP && now - prevP.lastSeen <= PRESENCE_FRESH_MS && !raidInArea(prevP)) {
    raidState.princess = 'town'; princessTarget = null;
    raidSave();
    return;
  }
  if (!inArea.length) return;   // 待機 (位置はそのまま)
  // 一番近い人について行く (乗り換えは自然に起きる)
  let bestKey = null, bestP = null, bestD = Infinity;
  for (const [key, p] of inArea) {
    const d = Math.hypot(p.x - princessPos.x, p.z - princessPos.z);
    if (d < bestD) { bestD = d; bestKey = key; bestP = p; }
  }
  princessTarget = bestKey;
  const dx = bestP.x - princessPos.x, dz = bestP.z - princessPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist > PRINCESS_TELEPORT_GAP) {
    // 置いていかれたらプレイヤーの少し後ろへ追いつく (永久に取り残されないため)
    princessPos = { x: bestP.x - (dx / dist) * 1.5, z: bestP.z - (dz / dist) * 1.5 };
  } else if (dist > PRINCESS_FOLLOW_DIST) {
    // プレイヤーの後ろ PRINCESS_FOLLOW_DIST の地点へ歩く。離れるほど急ぐ (上限あり)
    const gap = dist - PRINCESS_FOLLOW_DIST;
    const speed = Math.min(PRINCESS_SPEED + Math.max(0, gap - 3) * 0.8, PRINCESS_SPEED_MAX);
    const step = Math.min(gap, speed * 0.25);   // raidTick は250ms間隔
    princessPos = { x: princessPos.x + (dx / dist) * step, z: princessPos.z + (dz / dist) * step };
  }
  // 谷の外へは出ない (ゲートの手前で止まる。街へは状態遷移で移る)
  princessPos.x = Math.max(RAID_AREA.x0 + 2, Math.min(-594, princessPos.x));
  princessPos.z = Math.max(-13, Math.min(13, princessPos.z));
}
function raidTick() {
  const now = Date.now();
  // 復活時刻が来たらボスが戻り、お姫様も檻へ帰る
  if (!raidState.alive && raidState.respawnAt && now >= raidState.respawnAt) {
    raidState.alive = true; raidState.hp = RAID_BOSS_MAXHP; raidState.bossX = RAID_BOSS_DEEP_X;
    raidState.princess = 'captive'; raidState.respawnAt = 0; raidState.teleAt = 0; raidState.nextAtkAt = 0;
    princessPos = { x: RAID_CAGE_S.x, z: RAID_CAGE_S.z }; princessTarget = null;   // v5.59
    raidSave();
  }
  // エリアの出入り (presence の座標で判定)。出たらラン終了 (v5.54: バフは消費しない)
  let anyone = false;
  for (const [key, p] of presence) {
    if (now - p.lastSeen > PRESENCE_FRESH_MS) continue;
    if (raidInArea(p)) { anyone = true; if (!raidRuns.has(key)) raidStartRun(key); }
    else if (raidRuns.has(key)) { raidRuns.delete(key); raidConsume(key); }
  }
  for (const key of [...raidRuns.keys()]) if (!presence.has(key)) { raidRuns.delete(key); raidConsume(key); }
  for (const [key, ts] of [...raidBlown]) if (now - ts > 60000) raidBlown.delete(key);
  // v5.53: ハートの時間回復 (ボス生存中・エリア内に新鮮な presence がある人だけ)。
  // 満タンの間は時計を現在に合わせ続け、被弾ではリセットしない。回復したら時計を
  // 1間隔分だけ進める (1ティックの回復は最大1個。長い空白があっても一気に回復しない)。
  if (raidState.alive && anyone) {
    for (const [key, run] of raidRuns) {
      const p = presence.get(key);
      if (!p || now - p.lastSeen > PRESENCE_FRESH_MS || !raidInArea(p)) continue;
      if (run.hearts >= run.maxHearts) { run.lastHealAt = now; continue; }
      if (run.hearts <= 0) continue;   // 吹き飛ばし待ち (ハート0) の人は回復しない
      const iv = raidRegenMs(key);
      if (now - run.lastHealAt >= iv) { run.hearts += 1; run.lastHealAt += iv; }
    }
  }
  raidPrincessTick(now);   // v5.59: ボス撃破後もお姫様の護送は進める
  if (!raidState.alive || !anyone) return;
  // 前進 (ダメージを受けている間は遅くなる)
  const slow = (now - raidState.lastHitAt < 2000) ? RAID_BOSS_SLOW : 1;
  raidState.bossX += RAID_BOSS_SPEED * slow * 0.25;
  if (raidState.bossX >= RAID_BOSS_GATE_X) {
    // ゲートラインまで押し切られた: エリア内の全員を街まで吹き飛ばし、ボスは全回復で最深部へ
    for (const key of raidRuns.keys()) raidBlown.set(key, now);
    raidState.wipeAt = now;
    raidState.bossX = RAID_BOSS_DEEP_X; raidState.hp = RAID_BOSS_MAXHP; raidState.teleAt = 0; raidState.nextAtkAt = 0;
    raidSave();
    return;
  }
  // ボスの攻撃: 範囲内に誰かいれば予告 (1秒) → 範囲内の全員に1ダメージ
  if (raidState.teleAt) {
    if (now >= raidState.teleAt + RAID_BOSS_TELE_MS) {
      raidState.teleAt = 0;
      raidState.nextAtkAt = now + RAID_BOSS_ATK_MS;
      raidFx.push({ k: 'bossatk', f: '', ts: now }); raidTrimFx();
      for (const [key, p] of presence) {
        if (now - p.lastSeen > PRESENCE_FRESH_MS) continue;
        const run = raidRuns.get(key);
        if (!run) continue;
        if (Math.hypot(p.x - raidState.bossX, p.z - RAID_BOSS_Z) <= RAID_BOSS_RANGE) {
          run.hearts -= 1;
          if (run.hearts <= 0) raidBlown.set(key, now);   // 体力が尽きた人だけ吹き飛ばされる (ラン終了とバフ消費はエリアを出た時点で)
        }
      }
    }
  } else if (now >= raidState.nextAtkAt) {
    let inRange = false;
    for (const [key, p] of presence) {
      if (now - p.lastSeen > PRESENCE_FRESH_MS) continue;
      if (!raidRuns.has(key)) continue;
      if (Math.hypot(p.x - raidState.bossX, p.z - RAID_BOSS_Z) <= RAID_BOSS_RANGE) { inRange = true; break; }
    }
    if (inRange) raidState.teleAt = now;
    else raidState.nextAtkAt = now + 1000;   // 誰も届く場所にいなければ1秒後に再判定
  }
}
setInterval(raidTick, 250);

async function apiRaidAttack(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const kind = String(body.kind || '');
  if (!RAID_RANGE[kind]) return sendJson(res, 400, { error: '不明な攻撃です' });
  const now = Date.now();
  const fail = (code, error) => sendJson(res, code, { error, raid: raidPublic(), raidSelf: raidSelfOf(key) });
  if (!raidState.alive) return fail(400, 'ボスはまだ復活していない（あと' + Math.max(0, Math.ceil((raidState.respawnAt - now) / 60000)) + '分）');
  const p = presence.get(key);
  if (!p || now - p.lastSeen > PRESENCE_FRESH_MS || !raidInArea(p)) return fail(400, 'レイドエリアにいないみたい');
  let run = raidRuns.get(key);
  if (!run) run = raidStartRun(key);
  const dist = Math.hypot(p.x - raidState.bossX, p.z - RAID_BOSS_Z);   // 水平距離だけ (飛行中でも同じ扱い)
  if (dist > RAID_RANGE[kind]) return fail(400, kind === 'punch' ? '遠すぎてパンチが届かない！' : kind === 'beam' ? '遠すぎてビームが届かない！' : '遠すぎてミサイルが届かない！');
  if (kind === 'punch' && now - run.punchAt < RAID_PUNCH_MIN_MS) return fail(429, '速すぎ！少し待って');
  if (kind === 'beam' && now < run.beamCdUntil) return fail(429, 'ビームはあと' + Math.ceil((run.beamCdUntil - now) / 1000) + '秒で撃てる');
  if (kind === 'missile' && run.ammo <= 0) return fail(400, 'ミサイルが無い！ゲート脇の補充箱で補充して');
  if (kind === 'punch') run.punchAt = now;
  if (kind === 'beam') run.beamCdUntil = now + RAID_BEAM_CD_MS;
  if (kind === 'missile') run.ammo -= 1;
  const dmg = Math.round(RAID_DMG[kind] * raidAtkMult(key) * 10) / 10;
  raidState.hp -= dmg;
  raidState.bossX = Math.max(RAID_BOSS_MIN_X, raidState.bossX - dmg * RAID_KNOCK);   // ダメージで少し押し戻される
  raidState.lastHitAt = now;
  raidFx.push({ k: kind, f: key, ts: now }); raidTrimFx();
  let added = null, points = null;
  if (raidState.hp <= 0) {
    // 撃破: エリア内の全員へ +100pt (日次上限1)。お姫様は檻に残り、迎えに来た人と
    // 一緒に歩いて街へ行く (v5.59。v5.54: バフは消費しない)
    raidState.hp = 0; raidState.alive = false;
    raidState.respawnAt = now + RAID_RESPAWN_MS;
    raidState.princess = 'rescued'; raidState.teleAt = 0;
    princessPos = { x: RAID_CAGE_S.x, z: RAID_CAGE_S.z }; princessTarget = null;
    for (const [k2, p2] of presence) {
      if (now - p2.lastSeen > PRESENCE_FRESH_MS || !raidInArea(p2)) continue;
      const r = await awardPoints(k2, 'raid');
      if (k2 === key) { added = r.added; points = r.total; }
      await raidConsume(k2);
    }
    await raidSave();
  }
  const resp = { ok: true, dmg, raid: raidPublic(), raidSelf: raidSelfOf(key) };
  if (points !== null) { resp.points = points; resp.added = added; }
  return sendJson(res, 200, resp);
}

async function apiRaidRefill(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const now = Date.now();
  const p = presence.get(key);
  if (!p || now - p.lastSeen > PRESENCE_FRESH_MS || !raidInArea(p)) return sendJson(res, 400, { error: 'レイドエリアにいないみたい', raidSelf: raidSelfOf(key) });
  if (Math.hypot(p.x - RAID_CRATE.x, p.z - RAID_CRATE.z) > 2.5) return sendJson(res, 400, { error: '補充箱のそばでないと補充できない', raidSelf: raidSelfOf(key) });
  let run = raidRuns.get(key);
  if (!run) run = raidStartRun(key);
  run.ammo = RAID_AMMO_MAX;
  return sendJson(res, 200, { ok: true, raidSelf: raidSelfOf(key) });
}

// v5.55: そらアスレチック (ワールド5) のゴール申告。heartbeat の位置がゴールの星の足場
// (0,-600) の半径4.5m以内にある時だけ受け付ける。初回クリアで wing_up を立て (羽の
// グレードアップ。羽未所持でも記録され、後で羽を取ったら最初から金色になる)、
// 2回目以降は athletic ポイント +5pt (日次上限3)。断る時は理由を返す (クライアントが表示)。
const ATH_GOAL = { x: 0, z: -600, r: 4.5 };
async function apiAthleticClear(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  const key = a.loginId.toLowerCase();
  const p = presence.get(key);
  if (!p || Date.now() - p.lastSeen > PRESENCE_FRESH_MS) return sendJson(res, 400, { error: '位置が確認できないみたい' });
  if (p.z >= -300 || Math.hypot(p.x - ATH_GOAL.x, p.z - ATH_GOAL.z) > ATH_GOAL.r) {
    return sendJson(res, 400, { error: 'ゴールにいないみたい' });
  }
  const first = !a.wingUp;
  if (first) {
    a.wingUp = true;
    if (pool) {
      try { await pool.query('UPDATE accounts SET wing_up = TRUE WHERE login_id = $1', [key]); }
      catch (e) { console.error('羽グレードアップのDB保存に失敗:', e.message); }
    } else saveData();
    const total = await pointsOf(key);
    return sendJson(res, 200, { ok: true, first: true, wingUp: true, added: 0, total });
  }
  const pts = await awardPoints(key, 'athletic');
  return sendJson(res, 200, { ok: true, first: false, wingUp: true, added: pts.added, total: pts.total });
}

async function apiPointsAll(body, res) {
  const a = authOf(body);
  if (!a) return sendJson(res, 401, { authFailed: true });
  if (!a.isHost) return sendJson(res, 403, { error: '店主だけが見られます' });
  return sendJson(res, 200, { list: await pointsAll() });
}

const API = {
  '/api/register': apiRegister,
  '/api/login': apiLogin,
  '/api/me': apiMe,
  '/api/logout': apiLogout,
  '/api/heartbeat': apiHeartbeat,
  '/api/players': apiPlayers,
  '/api/emote': apiEmote,
  '/api/fireworks': apiFireworks,
  '/api/balloon': apiBalloon,
  '/api/bird': apiBird,
  '/api/say': apiSay,
  '/api/messages': apiMessages,
  '/api/leave': apiLeave,
  '/api/board/list': apiBoardList,
  '/api/board/post': apiBoardPost,
  '/api/board/delete': apiBoardDelete,
  '/api/points/earn': apiPointsEarn,
  '/api/points/me': apiPointsMe,
  '/api/points/all': apiPointsAll, '/api/avatar/set': apiAvatarSet, '/api/doll/grant': apiDollGrant, '/api/wings/grant': apiWingsGrant,
  '/api/adv/grant': apiAdvGrant, '/api/adv/state': apiAdvState, '/api/adv/touch': apiAdvTouch, '/api/adv/boss': apiAdvBoss, '/api/adv/fish': apiAdvFish,
  '/api/adv/replay-clear': apiAdvReplayClear, '/api/adv/replay-stage': apiAdvReplayStage, '/api/adv/replay-boss': apiAdvReplayBoss, '/api/adv/replay-reset': apiAdvReplayReset, '/api/adv/pray': apiAdvPray, '/api/adv/care': apiAdvCare, '/api/adv/drink': apiAdvDrink,
  '/api/raid/attack': apiRaidAttack, '/api/raid/refill': apiRaidRefill,   // v5.51: レイドボス
  '/api/athletic/clear': apiAthleticClear   // v5.55: そらアスレチックのクリア申告
};

// ---------- HTTP ----------
function sendJson(res, code, obj) {
  const s = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(s) });
  res.end(s);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg'
};

// v5.60: キャッシュ方針 (上のヘッダーコメント参照)。versioned = URLに ?v= が付いている
function cacheControlFor(ext, versioned) {
  if (ext === '.html') return 'no-cache';
  if (ext === '.glb' || ext === '.mp3') return versioned ? 'public, max-age=2592000, immutable' : 'public, max-age=2592000';
  if (ext === '.png' || ext === '.jpg') return versioned ? 'public, max-age=2592000, immutable' : 'public, max-age=86400';
  return 'public, max-age=86400';
}
function serveStatic(req, res, urlPath, urlSearch) {
  let p = decodeURIComponent(urlPath);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('forbidden'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': cacheControlFor(ext, /[?&]v=/.test(urlSearch || ''))   // v5.60
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && API[u.pathname]) {
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > 100000) req.destroy(); });
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(raw || '{}'); } catch (e) { body = {}; }
      Promise.resolve(API[u.pathname](body, res)).catch(err => {
        console.error('APIエラー ' + u.pathname + ':', err.message);
        if (!res.headersSent) sendJson(res, 500, { error: 'server error' });
      });
    });
    return;
  }
  if (req.method === 'GET') return serveStatic(req, res, u.pathname, u.search);   // v5.60: ?v= の有無でキャッシュを変える
  res.writeHead(405); res.end();
});

// ---------- ベラ人形は店主専用 (v4.1) ----------
// 店主以外のアカウントが avatarType 'vera' になっていたら 'girl' に直す。
// 起動時に既存アカウントを一括補正し、登録時にも強制する。
async function normalizeAvatars() {
  let fixed = 0;
  for (const [key, a] of accounts) {
    let bad = a.avatarType === 'vera' && key !== HOST_LOGIN_ID;
    if (DOLL_TYPES.includes(a.avatarType) && a.doll !== a.avatarType) bad = true;   // v5.29: 解放されていないオリジナル人形
    if (bad) {
      a.avatarType = 'girl';
      fixed++;
      if (pool) {
        try { await pool.query("UPDATE accounts SET avatar_type = 'girl' WHERE login_id = $1", [key]); }
        catch (e) { console.error('アバター補正のDB保存に失敗:', e.message); }
      }
    }
  }
  if (fixed > 0) {
    if (!pool) saveData();
    console.log('アバター補正: ' + fixed + ' 件のアカウントを女の子に補正しました');
  }
}

// ---------- 起動 (DB初期化 → 店主の種まき → アバター補正 → 待ち受け) ----------
(async () => {
  await storeInit();
  await ensureHostAccount();
  await normalizeAvatars();
  server.listen(PORT, () => console.log('StarryApa shop listening on port ' + PORT + (pool ? ' (DB保存モード)' : ' (メモリ保存モード)')));
})();
