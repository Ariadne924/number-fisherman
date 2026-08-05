import Phaser from "phaser";
import { FishingScene, type GameCallbacks, type GameSession } from "./FishingScene";
import type { Round } from "../types";
let game: Phaser.Game | undefined;
let scene: FishingScene | undefined;

export function createGame(parent: HTMLElement, session: GameSession, callbacks: GameCallbacks) {
  destroyGame();
  game = new Phaser.Game({ type: Phaser.CANVAS, width: 960, height: 600, parent, pixelArt: true, backgroundColor: "#79b9df", scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [new FishingScene(session, callbacks)] });
}
export function newRound(round: Round) { scene?.setRound(round); }
export function showHint() { scene?.hint(); }
export function dropHook() { scene?.dropFromButton(); }
export function pauseGame(paused: boolean) { if (paused) scene?.scene.pause(); else scene?.scene.resume(); }
export function destroyGame() { game?.destroy(true); game = undefined; scene = undefined; }
export function registerScene(value: FishingScene) { scene = value; }
