import { useEffect, useMemo, useRef, useState } from "react";
import type { Difficulty, GameMode, GameResult, Round } from "./types";
import { makeRound } from "./game/questions";
import { createGame, destroyGame, dropHook, newRound, pauseGame, showHint } from "./game/GameManager";
import { load, save } from "./game/storage";

type Screen = "home" | "modes" | "difficulty" | "play" | "result" | "aquarium" | "help";
const modes: Array<[GameMode, string, string]> = [["number","认识数字","0 到 20 的数字"],["addition","加法","把两个数加起来"],["subtraction","减法","算出剩下多少"],["multiplication","乘法","乘法小练习"],["division","除法","整除小练习"],["mixed","混合模式","四种算式轮流来"]];
const difficulties: Array<[Difficulty, string, string]> = [["easy","初级","鱼儿慢一点，数字范围小"],["medium","中级","多一点鱼儿，继续挑战"],["hard","高级","数字更大，鱼儿更多"]];

export default function App() {
  const host = useRef<HTMLDivElement>(null); const saved = useMemo(load, []);
  const [screen, setScreen] = useState<Screen>("home"), [mode, setMode] = useState<GameMode>("number"), [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [roundIndex, setRoundIndex] = useState(0), [round, setRound] = useState<Round>(() => makeRound("number", "easy", 0));
  const [score, setScore] = useState(saved.score), [correct, setCorrect] = useState(0), [attempts, setAttempts] = useState(0), [hints, setHints] = useState(0), [catches, setCatches] = useState<string[]>([]), [paused, setPaused] = useState(false), [sound, setSound] = useState(saved.sound), [toast, setToast] = useState("");
  const result: GameResult = { score, correct, attempts, hints, catches };

  useEffect(() => () => destroyGame(), []);
  useEffect(() => { if (screen === "result") save({ score, catches: [...saved.catches, ...catches] }); }, [screen, score, catches, saved.catches]);
  const begin = (m = mode, d = difficulty) => {
    const first = makeRound(m, d, 0); setMode(m); setDifficulty(d); setRound(first); setRoundIndex(0); setScore(0); setCorrect(0); setAttempts(0); setHints(0); setCatches([]); setPaused(false); setScreen("play");
    requestAnimationFrame(() => { if (!host.current) return; createGame(host.current, { round: first, difficulty: d, sound }, {
      onCatch: (fish, isCorrect) => {
        setAttempts(a => a + 1);
        if (!isCorrect) { setToast("再试一次，你正在慢慢接近答案。"); return; }
        setScore(s => s + 10); setCorrect(c => c + 1); setCatches(list => [...list, fish]); setToast(`钓到了${fish}！`);
        setTimeout(() => { setRoundIndex(previous => { const nextIndex = previous + 1; if (nextIndex >= 10) { setScreen("result"); destroyGame(); return nextIndex; } const next = makeRound(m, d, nextIndex); setRound(next); newRound(next); return nextIndex; }); }, 880);
      },
      onSpecial: kind => { const bonus = kind === "treasure" ? 30 : 50; setScore(s => s + bonus); setToast(kind === "treasure" ? "宝箱里有额外积分！" : "美人鱼送来了额外积分！"); },
      onHint: () => undefined,
    }); });
  };
  const requestHint = () => { setHints(h => h + 1); showHint(); };
  const toggleSound = () => { const next = !sound; setSound(next); save({ sound: next }); };
  const finish = () => { destroyGame(); setPaused(false); setScreen("home"); };
  const allCatches = [...saved.catches, ...catches];

  return <main className="app-shell">
    {screen === "home" && <section className="home panel"><div className="home-water">🐟　　🐠　　　🐡</div><p className="eyebrow">PIXEL LAKE ADVENTURE</p><h1>数字小渔夫</h1><p className="subtitle">算出答案，钓到正确的数字鱼！</p><div className="stack"><button className="primary" onClick={() => setScreen("modes")}>开始钓鱼</button><button onClick={() => setScreen("aquarium")}>我的鱼缸</button><button onClick={() => setScreen("help")}>玩法说明</button></div></section>}
    {screen === "modes" && <section className="panel selection"><button className="back" onClick={() => setScreen("home")}>← 返回</button><h2>选一种练习</h2><div className="card-grid">{modes.map(([id, title, desc]) => <button key={id} className="mode-card" onClick={() => { setMode(id); setScreen("difficulty"); }}><b>{title}</b><small>{desc}</small></button>)}</div></section>}
    {screen === "difficulty" && <section className="panel selection"><button className="back" onClick={() => setScreen("modes")}>← 返回</button><h2>选一个难度</h2><div className="card-grid difficulty-grid">{difficulties.map(([id,title,desc]) => <button key={id} className="mode-card" onClick={() => begin(mode,id)}><b>{title}</b><small>{desc}</small></button>)}</div></section>}
    {screen === "help" && <section className="panel help"><button className="back" onClick={() => setScreen("home")}>← 返回</button><h2>怎么玩？</h2><ol><li>看上面的题目，想出答案。</li><li>用 A / D 或方向键移动鱼钩。</li><li>按空格、Enter 或轻点水面放钩。</li><li>一根鱼钩一次只会钓起一条鱼。</li></ol><p>宝箱和偶尔游过的美人鱼是额外惊喜，不影响答题。</p></section>}
    {screen === "play" && <section className="game-page"><header className="hud"><button aria-label="返回首页" onClick={finish}>⌂ 首页</button><div className="question-board"><span className="mini">第 {Math.min(roundIndex + 1, 10)} / 10 题</span><strong>{round.question.expression}</strong></div><div className="score">★ {score} 分</div><button onClick={requestHint}>💡 提示 {hints}</button><button onClick={toggleSound}>{sound ? "🔊" : "🔇"}</button><button onClick={() => { const next = !paused; setPaused(next); pauseGame(next); }}>{paused ? "继续" : "暂停"}</button></header><div className="game-canvas" ref={host}/><footer className="controls"><span>← → / A D：移动</span><button className="drop" onClick={dropHook}>放钩</button><span>已钓到 {correct} 条答案鱼</span></footer>{toast && <div className="toast">{toast}</div>}{paused && <div className="pause-layer"><div className="panel small"><h2>先休息一下</h2><button className="primary" onClick={() => { setPaused(false); pauseGame(false); }}>继续游戏</button><button onClick={() => begin()}>重新开始</button><button onClick={finish}>结束这次钓鱼</button></div></div>}</section>}
    {screen === "result" && <section className="panel result"><h2>今天的湖边探险完成啦！</h2><p className="big-score">★ {result.score} 分</p><div className="result-stats"><span>答对 {result.correct} 题</span><span>尝试 {result.attempts} 次</span><span>提示 {result.hints} 次</span></div><p>本局收获：{result.catches.join("、") || "一段练习时光"}</p><div className="stack"><button className="primary" onClick={() => begin()}>再玩一次</button><button onClick={() => setScreen("modes")}>换个模式</button><button onClick={() => setScreen("aquarium")}>看看鱼缸</button></div></section>}
    {screen === "aquarium" && <section className="panel aquarium"><button className="back" onClick={() => setScreen("home")}>← 返回</button><h2>我的鱼缸</h2><p>这里收藏着你答对题目时钓到的鱼。</p><div className="tank">{allCatches.length ? allCatches.map((fish, i) => <button className="tank-fish" style={{ left: `${8 + (i * 17) % 78}%`, top: `${25 + (i * 23) % 55}%` }} key={`${fish}-${i}`} title={fish}>🐟<small>{fish}</small></button>) : <span className="empty">先去钓一条数字鱼吧。</span>}</div></section>}
  </main>;
}
