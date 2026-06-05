import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Copy, LogIn, Play, Plus, Send, Timer, Trophy, Users } from "lucide-react";
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { get, getDatabase, onValue, ref, runTransaction, set, update } from "firebase/database";
import "./styles.css";

const TURN_SECONDS = 10;
const MAX_LIVES = 3;
const MAX_PLAYERS = 6;

const t = {
  title: "\uB05D\uB9D0\uC787\uAE30 \uBC30\uD2C0",
  setupTitle: "\uD658\uACBD \uBCC0\uC218\uAC00 \uD544\uC694\uD574\uC694",
  setupBody: "Firebase \uC6F9 \uC571 \uC124\uC815 \uAC12\uC744 .env\uC5D0 \uC785\uB825\uD55C \uB4A4 \uB2E4\uC2DC \uC2E4\uD589\uD558\uBA74 \uAC8C\uC784\uC744 \uC2DC\uC791\uD560 \uC218 \uC788\uC5B4\uC694.",
  nickname: "\uB2C9\uB124\uC784",
  nicknamePlaceholder: "\uC608: \uB2E8\uC5B4\uC655",
  createRoom: "\uBC29 \uB9CC\uB4E4\uAE30",
  roomCode: "\uBC29 \uCF54\uB4DC",
  join: "\uC785\uC7A5\uD558\uAE30",
  waiting: "\uB300\uAE30\uC911",
  start: "\uAC8C\uC784 \uC2DC\uC791",
  lastWord: "\uB9C8\uC9C0\uB9C9 \uB2E8\uC5B4",
  firstWord: "\uCCAB \uB2E8\uC5B4\uB97C \uC785\uB825\uD558\uC138\uC694",
  nextChar: "\uB2E4\uC74C \uC2DC\uC791 \uAE00\uC790",
  inputWord: "\uB2E8\uC5B4 \uC785\uB825",
  opponentTurn: "\uC0C1\uB300 \uCC28\uB840",
  submit: "\uC81C\uCD9C",
  copied: "\uBCF5\uC0AC\uB428",
  copyRoom: "\uBC29 \uCF54\uB4DC \uBCF5\uC0AC",
  win: "\uC2B9\uB9AC",
  needNickname: "\uB2C9\uB124\uC784\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.",
  created: "\uBC29\uC774 \uB9CC\uB4E4\uC5B4\uC84C\uC5B4\uC694. \uCE5C\uAD6C\uC5D0\uAC8C \uCF54\uB4DC\uB97C \uC54C\uB824\uC8FC\uC138\uC694.",
  needBoth: "\uB2C9\uB124\uC784\uACFC \uBC29 \uCF54\uB4DC\uB97C \uBAA8\uB450 \uC785\uB825\uD574 \uC8FC\uC138\uC694.",
  noRoom: "\uC874\uC7AC\uD558\uC9C0 \uC54A\uB294 \uBC29\uC774\uC5D0\uC694.",
  alreadyStarted: "\uC774\uBBF8 \uC2DC\uC791\uD55C \uBC29\uC774\uC5D0\uC694.",
  fullRoom: "\uBC29\uC5D0\uB294 \uCD5C\uB300 6\uBA85\uAE4C\uC9C0 \uB4E4\uC5B4\uC62C \uC218 \uC788\uC5B4\uC694.",
  joined: "\uC785\uC7A5\uD588\uC5B4\uC694. \uBC29\uC7A5\uC774 \uC2DC\uC791\uD558\uBA74 \uAC8C\uC784\uC774 \uC2DC\uC791\uB429\uB2C8\uB2E4.",
  hostOnly: "\uBC29\uC7A5\uB9CC \uC2DC\uC791\uD560 \uC218 \uC788\uC5B4\uC694.",
  needTwo: "\uCD5C\uC18C 2\uBA85\uC774 \uC788\uC5B4\uC57C \uC2DC\uC791\uD560 \uC218 \uC788\uC5B4\uC694.",
  gameStart: "\uAC8C\uC784 \uC2DC\uC791!",
  twoChars: "\uB450 \uAE00\uC790 \uC774\uC0C1 \uC785\uB825\uD574 \uC8FC\uC138\uC694.",
  koreanOnly: "\uD55C\uAE00 \uB2E8\uC5B4\uB9CC \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.",
  used: "\uC774\uBBF8 \uC0AC\uC6A9\uD55C \uB2E8\uC5B4\uC608\uC694.",
  shouldStart: "\uB85C \uC2DC\uC791\uD558\uB294 \uB2E8\uC5B4\uB97C \uC785\uB825\uD574\uC57C \uD574\uC694.",
  notTurn: "\uC9C0\uAE08\uC740 \uC0C1\uB300 \uCC28\uB840\uC608\uC694.",
  good: "\uC88B\uC544\uC694. \uB2E4\uC74C \uCC28\uB840\uC785\uB2C8\uB2E4."
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const hasFirebaseConfig = Object.values(firebaseConfig).every(Boolean);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getDatabase(app) : null;

function makeRoomCode() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }
function nextDeadline() { return Date.now() + TURN_SECONDS * 1000; }
function firstChar(word) { return Array.from(word.trim()).at(0) || ""; }
function lastChar(word) { return Array.from(word.trim()).at(-1) || ""; }
function roomRef(code) { return ref(db, "rooms/" + code); }
function playersList(room) { return (room.playerOrder || []).map((id) => room.players?.[id]).filter(Boolean); }
function nextActiveIndex(players, currentIndex) {
  if (players.filter((player) => player.lives > 0).length <= 1) return currentIndex;
  for (let offset = 1; offset <= players.length; offset += 1) {
    const index = (currentIndex + offset) % players.length;
    if (players[index]?.lives > 0) return index;
  }
  return currentIndex;
}
function validateWord(word, room) {
  const clean = word.trim();
  if (clean.length < 2) return t.twoChars;
  if (!/^[?-?]+$/.test(clean)) return t.koreanOnly;
  if (room.usedWords?.[clean]) return t.used;
  if (room.lastWord && firstChar(clean) !== lastChar(room.lastWord)) return "'" + lastChar(room.lastWord) + "'" + t.shouldStart;
  return "";
}

function App() {
  const [user, setUser] = useState(null);
  const [nickname, setNickname] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [activeRoomCode, setActiveRoomCode] = useState("");
  const [room, setRoom] = useState(null);
  const [word, setWord] = useState("");
  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(TURN_SECONDS);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) signInAnonymously(auth);
    });
  }, []);

  useEffect(() => {
    if (!activeRoomCode || !db) return undefined;
    return onValue(roomRef(activeRoomCode), (snapshot) => {
      if (!snapshot.exists()) { setRoom(null); setMessage(t.noRoom); return; }
      setRoom({ id: activeRoomCode, ...snapshot.val() });
    });
  }, [activeRoomCode]);

  const players = useMemo(() => room ? playersList(room) : [], [room]);
  const me = useMemo(() => players.find((player) => player.id === user?.uid), [players, user]);
  const currentPlayer = players[room?.currentIndex || 0];
  const isMyTurn = Boolean(room && me && currentPlayer?.id === me.id);
  const requiredChar = room?.lastWord ? lastChar(room.lastWord) : "";

  useEffect(() => {
    if (!room?.deadlineAt || room.status !== "playing") return undefined;
    const tick = () => setRemaining(Math.max(0, Math.ceil((room.deadlineAt - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [room?.deadlineAt, room?.status]);

  useEffect(() => {
    if (!room || !activeRoomCode || !isMyTurn || room.status !== "playing") return;
    if (!room.deadlineAt || room.deadlineAt > Date.now()) return;
    loseLife(activeRoomCode);
  }, [activeRoomCode, isMyTurn, room, remaining]);

  async function createRoom(event) {
    event.preventDefault();
    if (!user) return;
    const cleanNickname = nickname.trim();
    if (!cleanNickname) return setMessage(t.needNickname);
    const code = makeRoomCode();
    await set(roomRef(code), {
      hostId: user.uid,
      players: { [user.uid]: { id: user.uid, nickname: cleanNickname, lives: MAX_LIVES } },
      playerOrder: [user.uid],
      currentIndex: 0,
      lastWord: "",
      usedWords: { _start: true },
      history: { _start: true },
      deadlineAt: 0,
      status: "waiting",
      createdAt: Date.now()
    });
    setActiveRoomCode(code); setRoomCode(code); setMessage(t.created);
  }

  async function joinRoom(event) {
    event.preventDefault();
    if (!user) return;
    const code = roomCode.trim().toUpperCase();
    const cleanNickname = nickname.trim();
    if (!code || !cleanNickname) return setMessage(t.needBoth);
    const snapshot = await get(roomRef(code));
    if (!snapshot.exists()) return setMessage(t.noRoom);
    const data = snapshot.val();
    const order = data.playerOrder || [];
    if (!data.players?.[user.uid] && data.status !== "waiting") return setMessage(t.alreadyStarted);
    if (!data.players?.[user.uid] && order.length >= MAX_PLAYERS) return setMessage(t.fullRoom);
    if (!data.players?.[user.uid]) {
      await update(roomRef(code), {
        ["players/" + user.uid]: { id: user.uid, nickname: cleanNickname, lives: MAX_LIVES },
        playerOrder: [...order, user.uid]
      });
    }
    setActiveRoomCode(code); setMessage(t.joined);
  }

  async function startGame() {
    if (!room || !activeRoomCode || !user) return;
    if (room.hostId !== user.uid) return setMessage(t.hostOnly);
    if (players.length < 2) return setMessage(t.needTwo);
    await update(roomRef(activeRoomCode), { status: "playing", currentIndex: 0, deadlineAt: nextDeadline() });
    setMessage(t.gameStart);
  }

  async function submitWord(event) {
    event.preventDefault();
    if (!room || !activeRoomCode || !me || room.status !== "playing") return;
    const cleanWord = word.trim();
    const error = validateWord(cleanWord, room);
    if (error) return setMessage(error);
    if (!isMyTurn) return setMessage(t.notTurn);
    await runTransaction(roomRef(activeRoomCode), (latest) => {
      if (!latest || latest.status !== "playing") return latest;
      const latestPlayers = playersList(latest);
      if (latestPlayers[latest.currentIndex]?.id !== me.id) return latest;
      const nextIndex = nextActiveIndex(latestPlayers, latest.currentIndex);
      const history = latest.history || {};
      const historyKey = Date.now().toString();
      return {
        ...latest,
        lastWord: cleanWord,
        usedWords: { ...(latest.usedWords || {}), [cleanWord]: true },
        history: { ...history, [historyKey]: { word: cleanWord, nickname: me.nickname, createdAt: Date.now() } },
        currentIndex: nextIndex,
        deadlineAt: nextDeadline()
      };
    });
    setWord(""); setMessage(t.good);
  }

  async function loseLife(code) {
    if (!room || !me) return;
    await runTransaction(roomRef(code), (latest) => {
      if (!latest || latest.status !== "playing" || !latest.deadlineAt || latest.deadlineAt > Date.now()) return latest;
      const latestPlayers = playersList(latest);
      const timedOut = latestPlayers[latest.currentIndex];
      if (!timedOut || timedOut.id !== me.id) return latest;
      const nextPlayers = { ...latest.players, [timedOut.id]: { ...timedOut, lives: Math.max(0, timedOut.lives - 1) } };
      const nextRoom = { ...latest, players: nextPlayers };
      const alive = playersList(nextRoom).filter((player) => player.lives > 0);
      if (alive.length === 1) return { ...nextRoom, status: "finished", winner: alive[0], deadlineAt: 0 };
      return { ...nextRoom, currentIndex: nextActiveIndex(playersList(nextRoom), latest.currentIndex), deadlineAt: nextDeadline() };
    });
  }

  async function copyRoomCode() {
    if (!activeRoomCode) return;
    await navigator.clipboard.writeText(activeRoomCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  if (!hasFirebaseConfig) return <main className="app-shell"><section className="game-panel setup-missing"><p className="eyebrow">Firebase Setup</p><h1>{t.setupTitle}</h1><p>{t.setupBody}</p></section></main>;

  return <main className="app-shell"><section className="game-panel"><header className="top-bar"><div><p className="eyebrow">Korean Word Chain</p><h1>{t.title}</h1></div>{activeRoomCode && <button className="icon-button" onClick={copyRoomCode} title={t.copyRoom}><Copy size={19} /><span>{copied ? t.copied : activeRoomCode}</span></button>}</header>{room?.status === "finished" && room.winner ? <section className="winner-view" aria-live="polite"><Trophy size={78} /><p>{t.win}</p><strong>{room.winner.nickname}</strong></section> : <><section className="setup-grid"><form className="control-card" onSubmit={createRoom}><label htmlFor="nickname">{t.nickname}</label><input id="nickname" value={nickname} maxLength={14} onChange={(e) => setNickname(e.target.value)} placeholder={t.nicknamePlaceholder} /><button type="submit"><Plus size={18} />{t.createRoom}</button></form><form className="control-card" onSubmit={joinRoom}><label htmlFor="roomCode">{t.roomCode}</label><input id="roomCode" value={roomCode} maxLength={8} onChange={(e) => setRoomCode(e.target.value.toUpperCase())} placeholder="ABC123" /><button type="submit"><LogIn size={18} />{t.join}</button></form></section>{room && <section className="play-area"><div className="status-strip"><div><Users size={19} /><span>{players.length}/{MAX_PLAYERS}</span></div><div className={remaining <= 3 ? "danger" : ""}><Timer size={19} /><span>{room.status === "waiting" ? t.waiting : remaining + "\uCD08"}</span></div></div><div className="players">{players.map((player) => <div className={"player " + (currentPlayer?.id === player.id ? "active" : "")} key={player.id}><span>{player.nickname}</span><strong>{"?".repeat(player.lives) || "0"}</strong></div>)}</div>{room.status === "waiting" && <button className="start-button" onClick={startGame} type="button"><Play size={18} />{t.start}</button>}<div className="word-board"><p>{t.lastWord}</p><strong>{room.lastWord || t.firstWord}</strong>{requiredChar && <span>{t.nextChar}: {requiredChar}</span>}</div><form className="word-form" onSubmit={submitWord}><input value={word} disabled={!isMyTurn || room.status !== "playing"} onChange={(e) => setWord(e.target.value)} placeholder={isMyTurn ? t.inputWord : t.opponentTurn} /><button disabled={!isMyTurn || room.status !== "playing"} type="submit"><Send size={18} />{t.submit}</button></form><ol className="history">{Object.entries(room.history || {}).filter(([key]) => key !== "_start").sort((a, b) => b[1].createdAt - a[1].createdAt).slice(0, 30).map(([key, entry]) => <li key={key}><span>{entry.word}</span><small>{entry.nickname}</small></li>)}</ol></section>}</>}{message && <p className="message">{message}</p>}</section></main>;
}

createRoot(document.getElementById("root")).render(<App />);
