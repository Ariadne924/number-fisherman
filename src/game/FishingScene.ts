import Phaser from "phaser";
import type { Difficulty, HookState, Round } from "../types";
import { registerScene } from "./GameManager";

export interface GameSession { round: Round; difficulty: Difficulty; sound: boolean; }
export interface GameCallbacks {
  onCatch: (fish: string, correct: boolean) => void;
  onSpecial: (kind: "treasure" | "mermaid") => void;
  onHint: () => void;
}
type Fish = { group: Phaser.GameObjects.Container; value: number; vx: number; caught: boolean; name: string; kind: number };
type Special = { group: Phaser.GameObjects.Container; kind: "treasure" | "mermaid"; vx: number; active: boolean };

const COLORS = [0xf28f5b, 0x4ba3c7, 0xf1c453, 0xc180b8, 0x71b982, 0xd96d6d, 0x9475c9, 0x5fb7a8];

export class FishingScene extends Phaser.Scene {
  private session: GameSession;
  private callbacks: GameCallbacks;
  private fishes: Fish[] = [];
  private specials: Special[] = [];
  private hook!: Phaser.GameObjects.Container;
  private rope!: Phaser.GameObjects.Rectangle;
  private state: HookState = "idle";
  private hookX = 480;
  private hookY = 118;
  private caught?: Fish | Special;
  private keys?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keyDrop?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private feedback!: Phaser.GameObjects.Text;
  private reducedMotion = false;

  constructor(session: GameSession, callbacks: GameCallbacks) { super({ key: "FishingScene" }); this.session = session; this.callbacks = callbacks; }

  create() {
    registerScene(this); this.drawWorld(); this.createHook(); this.makeRound();
    this.feedback = this.add.text(480, 300, "", { fontFamily: "monospace", fontSize: "24px", color: "#fff9d6", stroke: "#243344", strokeThickness: 5 }).setOrigin(.5).setDepth(30).setVisible(false);
    this.keys = this.input.keyboard?.createCursorKeys();
    this.keyA = this.input.keyboard?.addKey("A"); this.keyD = this.input.keyboard?.addKey("D");
    this.keyDrop = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE); this.keyEnter = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => { if (pointer.y > 480) return; if (this.state === "idle" || this.state === "moving") this.drop(); });
  }

  setRound(round: Round) { this.session.round = round; this.state = "idle"; this.clearCreatures(); this.makeRound(); }
  hint() { this.callbacks.onHint(); const target = this.fishes.find(f => f.value === this.session.round.question.answer); if (target) this.tweens.add({ targets: target.group, alpha: .35, yoyo: true, repeat: 3, duration: 180 }); }
  dropFromButton() { this.drop(); }
  setReducedMotion(value: boolean) { this.reducedMotion = value; }

  private drawWorld() {
    const g = this.add.graphics();
    // sky, clouds, distant hill and lake: deliberately blocky, with no gradients.
    g.fillStyle(0x8cc9e8).fillRect(0, 0, 960, 600);
    g.fillStyle(0xeef7f7).fillRect(84, 50, 84, 16).fillRect(104, 34, 44, 16).fillRect(720, 72, 74, 14).fillRect(738, 56, 38, 16);
    g.fillStyle(0x84ad7a).fillRect(0, 126, 960, 42); g.fillStyle(0x6e9a6a).fillRect(0, 145, 960, 23);
    g.fillStyle(0x2c87ae).fillRect(0, 168, 960, 432); g.fillStyle(0x54a9c7).fillRect(0, 168, 960, 8);
    for (let x = 0; x < 960; x += 42) { g.fillStyle(0x9bd6df, .7).fillRect(x + 8, 188 + (x % 3) * 2, 22, 2); }
    // dock and fisherman
    g.fillStyle(0x6d452a).fillRect(380, 102, 205, 30).fillStyle(0x9b6437).fillRect(388, 96, 205, 27);
    g.fillStyle(0x543521).fillRect(410, 123, 15, 77).fillRect(550, 123, 15, 77);
    g.fillStyle(0x2f3948).fillRect(468, 60, 18, 30).fillStyle(0xf0b58e).fillRect(471, 45, 12, 14).fillStyle(0xbd5b3e).fillRect(466, 40, 22, 7);
    g.fillStyle(0x39465a).fillRect(456, 73, 14, 6).fillRect(486, 73, 25, 4); // rod
    // lake floor, reeds, stones
    g.fillStyle(0xd6bf87).fillRect(0, 560, 960, 40).fillStyle(0xb89b68).fillRect(0, 578, 960, 22);
    [60, 180, 320, 660, 810, 900].forEach(x => { g.fillStyle(0x2b805a).fillRect(x, 510, 7, 50).fillRect(x + 7, 525, 7, 35); });
    [125, 415, 715].forEach(x => { g.fillStyle(0x6c7a80).fillRect(x, 548, 30, 12).fillStyle(0x94a2a2).fillRect(x + 8, 542, 15, 8); });
    this.time.addEvent({ delay: 1500, loop: true, callback: () => { if (!this.reducedMotion) this.bubble(); } });
  }

  private bubble() { const x = Phaser.Math.Between(40, 920), y = Phaser.Math.Between(300, 530); const b = this.add.rectangle(x, y, 4, 4, 0xd2f3f5, .8); this.tweens.add({ targets: b, y: y - Phaser.Math.Between(35, 80), alpha: 0, duration: 1400, onComplete: () => b.destroy() }); }
  private createHook() { this.rope = this.add.rectangle(this.hookX, 141, 2, 38, 0xd7e4e5).setOrigin(.5, 0); const g = this.add.graphics(); g.fillStyle(0xe6e8e6).fillRect(-4, 0, 8, 12).fillStyle(0x53666e).fillRect(1, 12, 4, 9).fillRect(4, 19, 4, 3); this.hook = this.add.container(this.hookX, this.hookY, [g]).setDepth(20); }
  private clearCreatures() { this.fishes.forEach(f => f.group.destroy()); this.specials.forEach(s => s.group.destroy()); this.fishes = []; this.specials = []; }
  private makeRound() { this.session.round.options.forEach((value, index) => this.fishes.push(this.createFish(value, index))); this.createSpecials(); }

  private createFish(value: number, index: number): Fish {
    const x = 100 + ((index * 173 + Phaser.Math.Between(0, 80)) % 750), y = 250 + ((index * 67 + Phaser.Math.Between(0, 45)) % 245), color = COLORS[Phaser.Math.Between(0, COLORS.length - 1)], kind = Phaser.Math.Between(0, 4);
    const g = this.add.graphics();
    // Five simple, varied pixel fish silhouettes. Number is a separate child so it never mirrors.
    g.fillStyle(color).fillRect(-27, -11, 47, 22).fillRect(-34, -6, 10, 12);
    if (kind === 0) g.fillStyle(color).fillRect(20, -17, 9, 34);
    if (kind === 1) g.fillStyle(color).fillRect(19, -15, 12, 9).fillRect(19, 7, 12, 9);
    if (kind === 2) g.fillStyle(color).fillRect(-17, -17, 30, 34);
    if (kind === 3) g.fillStyle(color).fillRect(17, -19, 9, 38);
    if (kind === 4) g.fillStyle(color).fillRect(-19, -15, 34, 30);
    g.fillStyle(0xffffff).fillRect(-15, -5, 7, 7).fillStyle(0x253443).fillRect(-13, -3, 3, 3);
    const plate = this.add.rectangle(2, 0, 24, 21, 0xfaf3d4, .92); const label = this.add.text(2, 0, String(value), { fontFamily: "Arial Black, sans-serif", fontSize: "17px", color: "#263847" }).setOrigin(.5);
    const group = this.add.container(x, y, [g, plate, label]).setDepth(8); return { group, value, vx: Phaser.Math.Between(32, 58) * (Math.random() < .5 ? -1 : 1), caught: false, name: ["蓝波鱼", "珊瑚鱼", "胖胖鱼", "小丑鱼", "星星鱼"][kind], kind };
  }

  private createSpecials() {
    const chest = this.add.graphics(); chest.fillStyle(0x8e5a2d).fillRect(-18, -10, 36, 22).fillStyle(0xe4bd53).fillRect(-18, -2, 36, 5).fillRect(-3, -10, 6, 22); this.specials.push({ group: this.add.container(130, 535, [chest]).setDepth(6), kind: "treasure", vx: 0, active: true });
    const m = this.add.graphics(); m.fillStyle(0xf1c2a6).fillRect(-8, -16, 16, 18).fillStyle(0x8054a0).fillRect(-12, -24, 24, 9).fillStyle(0x5ab3a7).fillRect(-7, 2, 14, 27).fillRect(-15, 22, 30, 8); this.specials.push({ group: this.add.container(840, 420, [m]).setDepth(7), kind: "mermaid", vx: -21, active: true });
  }

  update(_: number, delta: number) {
    if (this.state === "idle" || this.state === "moving") this.handleMovement(delta);
    for (const fish of this.fishes) { if (fish.caught) continue; fish.group.x += fish.vx * delta / 1000; if (fish.group.x < 54 || fish.group.x > 906) fish.vx *= -1; }
    for (const special of this.specials) { if (!special.active || !special.vx) continue; special.group.x += special.vx * delta / 1000; if (special.group.x < 60 || special.group.x > 900) special.vx *= -1; }
    if (this.state === "dropping") { this.hookY += 265 * delta / 1000; this.syncHook(); this.detectCatch(); if (this.hookY >= 545) this.returnEmpty(); }
    if (this.state === "returning" || this.state === "caught") { this.hookY -= 250 * delta / 1000; this.syncHook(); if (this.caught) this.caught.group.setPosition(this.hookX, this.hookY + 18); if (this.hookY <= 118) this.resolveCatch(); }
  }

  private handleMovement(delta: number) { const left = !!(this.keys?.left?.isDown || this.keyA?.isDown), right = !!(this.keys?.right?.isDown || this.keyD?.isDown); if (left || right) { this.state = "moving"; this.hookX = Phaser.Math.Clamp(this.hookX + (right ? 1 : -1) * 300 * delta / 1000, 55, 905); this.syncHook(); } else if (this.state === "moving") this.state = "idle"; if ((this.keyDrop && Phaser.Input.Keyboard.JustDown(this.keyDrop)) || (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter))) this.drop(); }
  private syncHook() { this.hook.setPosition(this.hookX, this.hookY); this.rope.x = this.hookX; this.rope.height = Math.max(0, this.hookY - 80); }
  private drop() { if (this.state !== "idle" && this.state !== "moving") return; this.state = "dropping"; }
  private detectCatch() { const candidates: Array<Fish | Special> = [...this.fishes.filter(f => !f.caught), ...this.specials.filter(s => s.active)]; const hit = candidates.filter(c => Math.abs(c.group.x - this.hookX) < 28 && Math.abs(c.group.y - this.hookY) < 20).sort((a,b) => Math.abs(a.group.y - this.hookY) - Math.abs(b.group.y - this.hookY))[0]; if (!hit) return; this.caught = hit; this.state = "caught"; if ("caught" in hit) hit.caught = true; else hit.active = false; }
  private returnEmpty() { this.state = "returning"; }
  private resolveCatch() {
    const caught = this.caught; this.caught = undefined; if (!caught) { this.state = "idle"; return; }
    this.state = "feedback";
    if ("kind" in caught && !("value" in caught)) { this.callbacks.onSpecial(caught.kind); this.showFeedback(caught.kind === "treasure" ? "发现宝箱！+30 分" : "美人鱼送来祝福！+50 分", "#fff2a1"); this.time.delayedCall(900, () => { caught.group.setPosition(Phaser.Math.Between(100, 850), caught.kind === "treasure" ? 535 : Phaser.Math.Between(320, 470)); caught.active = true; this.state = "idle"; }); return; }
    const fish = caught as Fish; const correct = fish.value === this.session.round.question.answer; this.callbacks.onCatch(fish.name, correct);
    if (correct) { this.showFeedback("答对啦！", "#fff4a3"); this.starBurst(this.hookX, 155); this.time.delayedCall(1050, () => this.state = "idle"); }
    else { this.showFeedback("没关系，再算一算吧。", "#fff9d6"); fish.caught = false; fish.group.setPosition(Phaser.Math.Between(90, 870), Phaser.Math.Between(260, 500)); this.time.delayedCall(950, () => this.state = "idle"); }
  }
  private showFeedback(text: string, color: string) { this.feedback.setText(text).setColor(color).setAlpha(1).setVisible(true); this.tweens.add({ targets: this.feedback, y: 275, alpha: 0, duration: 850, onComplete: () => { this.feedback.y = 300; this.feedback.setVisible(false); } }); }
  private starBurst(x: number, y: number) { for (let i=0; i<6; i++) { const s = this.add.rectangle(x, y, 7, 7, 0xffdf6b).setDepth(28); this.tweens.add({ targets:s, x:x + Phaser.Math.Between(-45,45), y:y + Phaser.Math.Between(-38,38), alpha:0, duration:600, onComplete:()=>s.destroy() }); } }
}
