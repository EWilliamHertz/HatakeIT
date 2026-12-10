import React, { useEffect, useRef, useState } from 'react';
import { places } from '@/data/memoir-game';
import type Phaser from 'phaser';

// Eagerly prefetch the Phaser engine so it is instantly cached in browser memory
const phaserModulePromise = import('phaser');

export type WorldHandle = {
  travel: (id: string) => void;
  walkTo: (id: string, onArrive?: () => void) => void;
  stopWalk: () => void;
  move: (direction: string, down: boolean) => void;
  playPromenadeCutscene?: () => void;
};

type Props = {
  target: string;
  chapter: number;
  paused: boolean;
  onNear: (near: boolean) => void;
  onInteract: () => void;
  onPosition: (x: number, y: number) => void;
  handle: React.MutableRefObject<WorldHandle | null>;
};

interface Pedestrian {
  container: Phaser.GameObjects.Container;
  minX: number;
  maxX: number;
  speed: number;
  dir: number;
  phase: number;
}

interface SmokePuff {
  gfx: Phaser.GameObjects.Graphics;
  baseX: number;
  baseY: number;
  progress: number;
  speed: number;
}

interface Pigeon {
  container: Phaser.GameObjects.Container;
  baseX: number;
  baseY: number;
  peckTimer: number;
}

export default function YstadWorld(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  current.current = props;
  const [loadingEngine, setLoadingEngine] = useState<boolean>(true);
  const [cutsceneSubtitle, setCutsceneSubtitle] = useState<string | null>(null);
  const onSkipCutsceneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let disposed = false;
    let destroy: (() => void) | undefined;

    void phaserModulePromise.then(({ default: Phaser }) => {
      if (disposed || !host.current) return;

      class Ystad extends Phaser.Scene {
        // Scene mode: 'exterior' | 'interior_legacy' | 'interior_apartment'
        sceneMode: 'exterior' | 'interior_legacy' | 'interior_apartment' =
          props.chapter === 1 ? 'interior_apartment' : 'exterior';
        transitioning = false;
        autopilot: { queue: { x: number; y: number }[]; done?: () => void } | null = null;

        // Player & followers
        player?: Phaser.GameObjects.Container;
        dog?: Phaser.GameObjects.Container;
        dogTail?: Phaser.GameObjects.Graphics;
        pommac?: Phaser.GameObjects.Container;
        gloria?: Phaser.GameObjects.Container;
        gloriaHair?: Phaser.GameObjects.Graphics;
        eyeSparkle?: Phaser.GameObjects.Graphics;
        hugoAlert?: Phaser.GameObjects.Text;

        // Cutscene state
        cutsceneActive = false;
        cutsceneEyeContact = false;
        hasPlayedCutscene = false;

        marker?: Phaser.GameObjects.Container;
        keys: Record<string, Phaser.Input.Keyboard.Key> = {};
        touch = new Set<string>();
        tick = 0;
        lastNear = false;

        // Visual containers
        exteriorGroup?: Phaser.GameObjects.Container;
        legacyGroup?: Phaser.GameObjects.Container;
        apartmentGroup?: Phaser.GameObjects.Container;
        apartmentBdayGroup?: Phaser.GameObjects.Container;
        apartmentCh3Group?: Phaser.GameObjects.Container;
        fadeOverlay?: Phaser.GameObjects.Graphics;

        // Animated elements
        pedestrians: Pedestrian[] = [];
        fountainSpray?: Phaser.GameObjects.Graphics;
        fountainRipples?: Phaser.GameObjects.Graphics;
        flags: { gfx: Phaser.GameObjects.Graphics; x: number; y: number; w: number; h: number; type: 'se' | 'skane' }[] = [];
        pigeons: Pigeon[] = [];
        smokePuffs: SmokePuff[] = [];
        riverWaves?: Phaser.GameObjects.Graphics;
        seaWaves?: Phaser.GameObjects.Graphics;
        candleFlames?: Phaser.GameObjects.Graphics;

        // Story NPCs grouped by chapter
        ch1ExteriorNpcs: Phaser.GameObjects.Container[] = [];
        ch2ExteriorNpcs: Phaser.GameObjects.Container[] = [];
        ch3ExteriorNpcs: Phaser.GameObjects.Container[] = [];

        // Interior NPCs
        legacyNpcs: Phaser.GameObjects.Container[] = [];
        apartmentNpcs: Phaser.GameObjects.Container[] = [];

        // Saved coordinates when entering interiors
        exteriorSavedPos = { x: 680, y: 910 };

        create() {
          this.exteriorGroup = this.add.container(0, 0);
          this.legacyGroup = this.add.container(0, 0);
          this.apartmentGroup = this.add.container(0, 0);

          // Configure initial visibility based on sceneMode
          if (this.sceneMode === 'interior_apartment') {
            this.exteriorGroup.setVisible(false);
            this.legacyGroup.setVisible(false);
            this.apartmentGroup.setVisible(true);
          } else {
            this.exteriorGroup.setVisible(true);
            this.legacyGroup.setVisible(false);
            this.apartmentGroup.setVisible(false);
          }

          this.fadeOverlay = this.add.graphics().setDepth(3000);

          // -------------------------------------------------------------
          // 1. EXTERIOR YSTAD WORLD (2500 x 1600)
          // -------------------------------------------------------------
          const eg = this.add.graphics();
          this.exteriorGroup.add(eg);

          const rect = (x: number, y: number, w: number, h: number, c: number) => {
            eg.fillStyle(c);
            eg.fillRect(x, y, w, h);
          };

          // Base terrain
          rect(0, 0, 2500, 1600, 0x6e8863);
          eg.fillStyle(0x7e9872);
          for (let x = 0; x < 2500; x += 16) {
            for (let y = 0; y < 1600; y += 16) {
              if ((x * 19 + y * 29) % 7 === 0) eg.fillRect(x, y, 2, 2);
            }
          }

          // A) Baltic Sea Coast & Marina (South edge: y: 1440..1600)
          rect(0, 1470, 2500, 130, 0x304f64);
          rect(0, 1445, 2500, 25, 0xd8c59f);
          for (let x = 0; x < 2500; x += 30) rect(x, 1448, 4, 2, 0xc7b28a);

          // Pier & Lighthouse
          rect(490, 1435, 30, 130, 0x78624a);
          for (let py = 1440; py < 1560; py += 8) rect(490, py, 30, 1, 0x544230);
          rect(498, 1545, 14, 26, 0xd64545);
          rect(498, 1553, 14, 6, 0xffffff);
          rect(501, 1540, 8, 6, 0xfce881);

          // B) Norra Promenaden & River (North edge: y: 120..240)
          rect(0, 155, 2500, 12, 0xa89980);
          rect(0, 167, 2500, 72, 0x48767f);
          rect(0, 239, 2500, 12, 0xa89980);

          rect(0, 115, 2500, 38, 0xc7b99c);
          for (let i = 0; i < 2500; i += 28) {
            rect(i, 117, 3, 2, 0xb0a183);
            rect(i + 14, 148, 3, 2, 0xb0a183);
          }

          const tree = (x: number, y: number) => {
            rect(x + 5, y + 22, 6, 12, 0x584c37);
            rect(x - 9, y + 12, 34, 14, 0x455c42);
            rect(x - 5, y, 26, 22, 0x3d6046);
            rect(x, y - 5, 18, 19, 0x4d754e);
            rect(x + 2, y - 3, 11, 9, 0x668656);
          };
          for (let x = 40; x < 2480; x += 55) {
            tree(x, 75);
            tree(x + 20, 255);
          }

          // Benches along Norra Promenaden
          for (let x = 120; x < 2400; x += 220) {
            rect(x, 140, 28, 6, 0x6e5944);
            rect(x + 3, 146, 3, 5, 0x3a3028);
            rect(x + 22, 146, 3, 5, 0x3a3028);
          }

          // Roads & bridge
          const road = (x: number, y: number, w: number, h: number) => {
            rect(x - 10, y - 10, w + 20, h + 20, 0xbbb199);
            rect(x, y, w, h, 0x4d5351);
            if (w > h) {
              for (let i = x + 10; i < x + w - 10; i += 40) rect(i, y + h / 2 - 1, 18, 2, 0xded5be);
            } else {
              for (let i = y + 10; i < y + h - 10; i += 40) rect(x + w / 2 - 1, i, 2, 18, 0xded5be);
            }
          };
          road(1140, 0, 75, 1460);

          // River Bridge
          rect(1130, 150, 95, 102, 0xc2b79e);
          rect(1138, 155, 79, 92, 0x8a765e);
          for (let yb = 158; yb < 244; yb += 6) rect(1138, yb, 79, 1, 0x5e4f3f);
          rect(1132, 152, 4, 98, 0x2b3331);
          rect(1221, 152, 4, 98, 0x2b3331);

          road(0, 1160, 1140, 65);
          road(220, 780, 65, 600);
          road(550, 930, 65, 520);
          road(2040, 270, 65, 1180);

          // C) SANKTA MARIA KYRKA & KLOSTRET (North of Stortorget)
          rect(420, 360, 170, 120, 0x8e3c32);
          rect(410, 480, 190, 8, 0x54473b);
          rect(460, 310, 70, 55, 0x8e3c32);
          rect(455, 275, 80, 35, 0x3f6b5c);
          rect(490, 255, 10, 20, 0x3f6b5c);
          rect(492, 250, 6, 6, 0xe5c66b);
          rect(485, 325, 20, 20, 0xf0ece1);
          rect(494, 328, 2, 8, 0x222222);
          rect(494, 334, 5, 2, 0x222222);
          rect(491, 350, 8, 10, 0x2d241d);
          rect(493, 354, 4, 3, 0xd49b42); // Tornväktaren lur

          rect(650, 370, 150, 110, 0x934238);
          rect(670, 390, 110, 70, 0x5a7550);
          rect(675, 395, 100, 60, 0x82966a);
          for (let rx = 685; rx < 770; rx += 18) {
            for (let ry = 405; ry < 450; ry += 16) rect(rx, ry, 5, 5, 0xd64f4f);
          }

          // D) STORTORGET
          rect(400, 700, 340, 210, 0xc7ba9f);
          for (let x = 405; x < 735; x += 14) {
            for (let y = 705; y < 905; y += 12) {
              rect(x, y, 11, 9, (x + y) % 3 === 0 ? 0xbaa98d : (x + y) % 3 === 1 ? 0xd5c7ac : 0xb1a287);
            }
          }
          rect(396, 696, 348, 5, 0x6e6556);
          rect(396, 910, 348, 5, 0x6e6556);
          rect(396, 696, 5, 218, 0x6e6556);

          // Rådhuset
          rect(460, 590, 210, 106, 0x933d32);
          rect(456, 586, 218, 6, 0xded5be);
          rect(500, 562, 130, 28, 0x933d32);
          rect(525, 542, 80, 20, 0x933d32);
          for (let wx = 478; wx < 650; wx += 26) {
            rect(wx, 610, 12, 18, 0xdfe9e6);
            rect(wx, 650, 12, 18, 0xdfe9e6);
          }
          rect(555, 548, 14, 14, 0xf6f0d8);

          // Stortorget Fountain
          rect(546, 746, 48, 48, 0x76827e);
          rect(550, 750, 40, 40, 0x3b6670);
          rect(564, 764, 12, 12, 0x8a9490);

          // LEGACY GAMES EXTERIOR (x: 520..630, y: 830..910)
          rect(516, 810, 114, 100, 0x28384b);
          rect(512, 806, 122, 6, 0xdfc67b);
          rect(516, 826, 114, 18, 0x182432);
          rect(524, 850, 36, 32, 0xecd38c);
          rect(528, 854, 12, 16, 0x2c4e74);
          rect(544, 854, 12, 16, 0x742c38);
          rect(570, 850, 28, 50, 0x4e3522); // Door
          rect(574, 854, 20, 42, 0x6e4e32);
          rect(566, 895, 36, 10, 0xb83232); // Welcome Mat

          // THE APARTMENT EXTERIOR (x: 650..735, y: 840..930) - 2 min walk from Legacy Games!
          rect(650, 835, 95, 95, 0xd4b26f); // Warm yellow Swedish residential townhouse
          rect(646, 830, 103, 6, 0x8e4235);
          rect(650, 814, 95, 18, 0x6d3628); // Slanted roof
          // Windows
          for (let awx = 660; awx < 735; awx += 32) {
            rect(awx, 850, 16, 20, 0x354442);
            rect(awx + 2, 852, 12, 16, 0xfcefa2); // Warm cozy interior light
          }
          // Apartment front entrance door
          rect(676, 882, 28, 48, 0x422d1d);
          rect(680, 886, 20, 40, 0x5a3f2b);
          rect(674, 925, 32, 8, 0x8a3838);   // Red apartment welcome mat

          // E) GÅGATAN (STORA ÖSTERGATAN) (x: 740..1380, y: 760..840)
          rect(740, 760, 640, 80, 0xcbc0a7);
          for (let gx = 742; gx < 1378; gx += 16) {
            for (let gy = 762; gy < 838; gy += 10) {
              rect(gx, gy, 14, 8, (gx + gy) % 4 === 0 ? 0xb7aa90 : (gx + gy) % 4 === 1 ? 0xd7cbaf : 0xc4b79c);
            }
          }
          rect(740, 756, 640, 5, 0x766c5d);
          rect(740, 839, 640, 5, 0x766c5d);

          const gabledHouse = (x: number, y: number, w: number, h: number, facadeColor: number, timber: boolean) => {
            rect(x + 4, y + 6, w, h, 0x3d4941);
            rect(x, y, w, h, facadeColor);
            rect(x - 2, y - 4, w + 4, 6, 0x8e4235);
            if (timber) {
              for (let by = y + 10; by < y + h; by += 24) rect(x, by, w, 2, 0x352316);
              for (let bx = x + 8; bx < x + w; bx += 22) rect(bx, y, 2, h, 0x352316);
            }
            for (let wx = x + 8; wx < x + w - 14; wx += 24) {
              rect(wx, y + 18, 12, 16, 0x3a4b49);
              rect(wx + 2, y + 20, 8, 12, 0x9fc0bb);
            }
            rect(x + w / 2 - 8, y + h - 22, 16, 22, 0x483424);
          };
          gabledHouse(750, 650, 110, 106, 0xd1b376, true);
          gabledHouse(870, 640, 115, 116, 0xb86c57, false);
          gabledHouse(995, 650, 130, 106, 0x7c9688, true);
          gabledHouse(1135, 640, 120, 116, 0xc79878, true);
          gabledHouse(1265, 650, 110, 106, 0xb3765e, false);

          gabledHouse(750, 844, 115, 106, 0xb87363, true);
          gabledHouse(875, 844, 110, 106, 0xcaa769, false);
          gabledHouse(995, 844, 125, 106, 0x6e8799, true);
          gabledHouse(1130, 844, 120, 106, 0xb3765e, true);
          gabledHouse(1260, 844, 115, 106, 0xcaa769, false);

          for (let lx = 780; lx < 1360; lx += 80) {
            rect(lx, 753, 3, 7, 0x252a28);
            rect(lx - 2, 750, 7, 4, 0xf7e297);
            rect(lx + 40, 835, 14, 6, 0x6a5642);
            rect(lx + 42, 833, 4, 3, 0xd44f4f);
          }

          // F) ÖSTERPORTSTORG
          rect(1380, 700, 360, 210, 0xc4b79b);
          for (let x = 1385; x < 1735; x += 14) {
            for (let y = 705; y < 905; y += 12) {
              rect(x, y, 11, 9, (x * 3 + y * 7) % 2 === 0 ? 0xbaa98d : 0xd2c3a5);
            }
          }
          rect(1376, 696, 368, 5, 0x6e6556);
          rect(1376, 910, 368, 5, 0x6e6556);

          rect(1530, 770, 60, 60, 0x587850);
          rect(1536, 776, 48, 48, 0x8a9e70);
          rect(1550, 790, 20, 20, 0x593d2c);
          rect(1548, 787, 24, 5, 0x2c4a3e);

          // G) ÖSTERPORTSSKOLAN (ÖP SKOLA) — TO THE RIGHT SIDE OF ÖSTERPORTSTORG (3D)
          rect(1765, 715, 255, 200, 0x2b3832); // Cast shadow
          rect(1770, 880, 240, 25, 0x632b26);  // 3D Depth wall
          rect(1770, 715, 240, 170, 0x9b443b); // Red brick facade
          rect(1766, 710, 248, 6, 0xded5be);
          rect(1770, 675, 240, 36, 0x424e52);  // 3D Mansard Roof
          rect(1790, 650, 50, 26, 0x9b443b);
          rect(1805, 655, 14, 14, 0xf5eed5);  // Clock
          for (let wx = 1790; wx < 1990; wx += 28) {
            rect(wx, 735, 16, 24, 0xf0ece1);
            rect(wx + 2, 737, 12, 20, 0x4e6d6c);
            rect(wx, 780, 16, 24, 0xf0ece1);
            rect(wx + 2, 782, 12, 20, 0x4e6d6c);
          }
          rect(1765, 780, 20, 48, 0x7d352e); // 3D entrance portico facing square
          rect(1760, 788, 12, 32, 0xded5be);
          rect(1762, 792, 10, 28, 0x3d2719);

          // H) ÖSTRA SKOLAN — MOVED 2X SIZE RIGHT, 1X DOWN (x: 2150..2420, y: 1050..1330)
          rect(2155, 1055, 265, 125, 0x2e3b35);
          rect(2150, 1050, 260, 110, 0xccb27c);
          rect(2146, 1046, 268, 6, 0x8e4235);
          rect(2150, 1024, 260, 24, 0x7a392e);
          for (let wx = 2170; wx < 2390; wx += 26) {
            rect(wx, 1068, 14, 22, 0x354442);
            rect(wx + 2, 1070, 10, 18, 0x9ec2bc);
          }
          rect(2260, 1120, 24, 38, 0x4d3320);

          rect(2140, 1160, 280, 160, 0x4f5451); // Schoolyard
          // Hopscotch
          rect(2218, 1180, 16, 16, 0xf0ece1);
          rect(2218, 1198, 16, 16, 0xf0ece1);
          rect(2208, 1216, 16, 16, 0xf0ece1);
          rect(2228, 1216, 16, 16, 0xf0ece1);
          // Bench
          rect(2245, 1175, 45, 9, 0x6e5944);
          rect(2250, 1184, 4, 7, 0x3a3028);
          rect(2281, 1184, 4, 7, 0x3a3028);

          // I) ARDENNER
          rect(280, 1120, 160, 95, 0x8d5c4c);
          rect(340, 1175, 44, 9, 0x426848); // Bench

          // WORLD LABELS
          const label = (x: number, y: number, t: string, bg = '#3d4d42') => {
            const txt = this.add
              .text(x, y, t, {
                fontFamily: 'monospace',
                fontSize: '11px',
                color: '#f0e6cd',
                backgroundColor: bg,
                padding: { x: 7, y: 4 }
              })
              .setOrigin(0.5)
              .setDepth(1500);
            this.exteriorGroup?.add(txt);
            return txt;
          };

          label(570, 690, 'STORTORGET');
          label(570, 930, 'LEGACY GAMES [E to Enter]', '#1e2e42');
          label(695, 945, 'THE APARTMENT (HEMMA) [E to Enter]', '#4a3b1e');
          label(1060, 742, 'GÅGATAN (STORA ÖSTERGATAN)', '#48382c');
          label(1560, 690, 'ÖSTERPORTSTORG');
          label(1890, 630, 'ÖSTERPORTSSKOLAN (ÖP)', '#5e2a24');
          label(2280, 1010, 'ÖSTRA SKOLAN', '#5e4e24');
          label(500, 280, 'SANKTA MARIA KYRKA', '#5e2a24');
          label(725, 350, 'KLOSTRET I YSTAD', '#3e4a32');
          label(1160, 100, 'NORRA PROMENADEN');
          label(360, 1105, 'ARDENNER');

          // -------------------------------------------------------------
          // 2. 2D ZELDA INTERIOR: THE APARTMENT (HEMMA) - 9TH BIRTHDAY
          // (Centered at x: 4200, y: 3000)
          // -------------------------------------------------------------
          const apG = this.add.graphics();
          this.apartmentGroup.add(apG);

          const aX = 4000;
          const aY = 3000;
          const aW = 560;
          const aH = 420;

          const airect = (x: number, y: number, w: number, h: number, c: number) => {
            apG.fillStyle(c);
            apG.fillRect(x, y, w, h);
          };

          // Outer black void
          airect(aX - 100, aY - 100, aW + 200, aH + 200, 0x121417);

          // Warm wooden parquet floor
          airect(aX, aY, aW, aH, 0x9b7852);
          for (let fy = aY; fy < aY + aH; fy += 14) {
            airect(aX, fy, aW, 1, 0x7e5f3e);
            for (let fx = aX + (fy % 28 === 0 ? 0 : 25); fx < aX + aW; fx += 50) {
              airect(fx, fy, 1, 14, 0x7e5f3e);
            }
          }

          // Cozy living room rug
          airect(aX + 130, aY + 140, 300, 180, 0xb84b4b);
          airect(aX + 136, aY + 146, 288, 168, 0xd47565);

          // Walls with cozy Swedish wallpaper
          airect(aX, aY, aW, 45, 0x544738);
          airect(aX, aY + 45, aW, 6, 0x3d3226);
          airect(aX, aY, 20, aH, 0x544738);
          airect(aX + aW - 20, aY, 20, aH, 0x544738);
          airect(aX, aY + aH - 20, aW, 20, 0x544738);

          // Framed family photo portraits on wall
          const photo = (px: number, py: number, name: string) => {
            airect(px - 1, py - 1, 28, 24, 0xd4c28d);
            airect(px, py, 26, 22, 0x2b3842);
            const pt = this.add.text(px + 13, py + 11, name, {
              fontFamily: 'monospace',
              fontSize: '7px',
              color: '#f0ece1'
            }).setOrigin(0.5);
            this.apartmentGroup?.add(pt);
          };
          photo(aX + 80, aY + 12, 'PIA');
          photo(aX + 130, aY + 12, 'LUNA');
          photo(aX + 410, aY + 12, 'WILL.');
          photo(aX + 460, aY + 12, 'FAMILY');

          // Apartment sub-groups for chapter-specific interior
          this.apartmentBdayGroup = this.add.container(0, 0);
          this.apartmentCh3Group = this.add.container(0, 0);
          this.apartmentGroup.add(this.apartmentBdayGroup);
          this.apartmentGroup.add(this.apartmentCh3Group);

          // Birthday balloons (Chapter 1)
          const bdayGfx = this.add.graphics();
          this.apartmentBdayGroup.add(bdayGfx);
          const balloon = (bx: number, by: number, c: number) => {
            bdayGfx.fillStyle(c).fillRect(bx, by, 14, 18);
            bdayGfx.fillStyle(0xcccccc).fillRect(bx + 6, by + 18, 2, 8);
          };
          balloon(aX + 40, aY + 55, 0xd44f4f);
          balloon(aX + 58, aY + 50, 0x4f8fd4);
          balloon(aX + 490, aY + 55, 0xe5c66b);
          balloon(aX + 508, aY + 50, 0x52b86c);

          // DINING TABLE (Center: aX + 280, aY + 220)
          airect(aX + 190, aY + 180, 180, 85, 0x6e4e32);
          airect(aX + 196, aY + 186, 168, 73, 0xf5f0e1); // Checkered tablecloth

          // The Birthday Cake (Chapter 1)
          bdayGfx.fillStyle(0x7a4328).fillRect(aX + 258, aY + 205, 44, 32); // Chocolate sponge
          bdayGfx.fillStyle(0xfffcf0).fillRect(aX + 254, aY + 202, 52, 10); // Cream frosting
          // Strawberries
          bdayGfx.fillStyle(0xd93838);
          for (let sx = aX + 258; sx < aX + 300; sx += 10) {
            bdayGfx.fillRect(sx, aY + 198, 4, 4);
          }

          // 9 Candles (Chapter 1)
          this.candleFlames = this.add.graphics().setDepth(3100);
          this.apartmentBdayGroup.add(this.candleFlames);

          // Birthday banner (Chapter 1)
          const bdayBanner = this.add.text(aX + aW / 2, aY + 30, '★ HAPPY 9TH BIRTHDAY, WILLIAM! ★', {
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#f0d68a',
            stroke: '#2b1c11',
            strokeThickness: 3
          }).setOrigin(0.5);
          this.apartmentBdayGroup.add(bdayBanner);

          // CHAPTER 3: HUGO'S BEDROOM / CUTTING TABLE
          const ch3Gfx = this.add.graphics();
          this.apartmentCh3Group.add(ch3Gfx);

          // Wooden cutting board on Hugo's table
          ch3Gfx.fillStyle(0x705234).fillRect(aX + 248, aY + 200, 64, 42);
          ch3Gfx.fillStyle(0x856340).fillRect(aX + 250, aY + 202, 60, 38);

          // 100g hash slab (dense brown resin block with 4-way cut lines)
          ch3Gfx.fillStyle(0x382315).fillRect(aX + 264, aY + 210, 32, 22);
          ch3Gfx.fillStyle(0x27170d).fillRect(aX + 266, aY + 212, 28, 18);
          // Cut lines for 4 x 25g portions
          ch3Gfx.fillStyle(0xd4a559).fillRect(aX + 279, aY + 210, 2, 22);
          ch3Gfx.fillStyle(0xd4a559).fillRect(aX + 264, aY + 220, 32, 2);

          // Warm slicing blade / utility knife
          ch3Gfx.fillStyle(0xd1d5db).fillRect(aX + 302, aY + 215, 14, 4); // Steel blade
          ch3Gfx.fillStyle(0x1f2937).fillRect(aX + 316, aY + 214, 10, 6); // Handle

          // Chapter 3 Room Banner
          const roomBanner = this.add.text(aX + aW / 2, aY + 30, '★ HUGO’S ROOM · THE 100G HASH SLAB (AGE 14) ★', {
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#f0d68a',
            stroke: '#2b1c11',
            strokeThickness: 3
          }).setOrigin(0.5);
          this.apartmentCh3Group.add(roomBanner);

          const tableTag = this.add.text(aX + 280, aY + 185, 'Hugo’s Work Table · Cut 100g Slab [E]', {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: '#fced98',
            backgroundColor: '#1b2633',
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          this.apartmentCh3Group.add(tableTag);

          // Exit Door Mat
          airect(aX + 245, aY + aH - 28, 70, 24, 0x8a3838);
          airect(aX + 248, aY + aH - 25, 64, 18, 0xa64646);
          const apExit = this.add.text(aX + 280, aY + aH - 14, '▼ EXIT TO YSTAD STREETS [E]', {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: '#fced98',
            backgroundColor: '#261818',
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          this.apartmentGroup.add(apExit);

          // -------------------------------------------------------------
          // 3. 2D ZELDA INTERIOR: LEGACY GAMES SHOP
          // (Centered at x: 3000, y: 3000)
          // -------------------------------------------------------------
          const lgG = this.add.graphics();
          this.legacyGroup.add(lgG);

          const iX = 3000;
          const iY = 3000;
          const iW = 560;
          const iH = 420;

          const lirect = (x: number, y: number, w: number, h: number, c: number) => {
            lgG.fillStyle(c);
            lgG.fillRect(x, y, w, h);
          };

          lirect(iX - 100, iY - 100, iW + 200, iH + 200, 0x121417);
          lirect(iX, iY, iW, iH, 0x7d5b3d);
          for (let fy = iY; fy < iY + iH; fy += 14) {
            lirect(iX, fy, iW, 1, 0x614429);
          }
          lirect(iX, iY, iW, 45, 0x422f20);
          lirect(iX, iY + 45, iW, 6, 0x2b1c11);
          lirect(iX, iY, 20, iH, 0x422f20);
          lirect(iX + iW - 20, iY, 20, iH, 0x422f20);
          lirect(iX, iY + iH - 20, iW, 20, 0x422f20);

          // Posters
          const poster = (px: number, py: number, pw: number, ph: number, c: number, title: string) => {
            lirect(px - 1, py - 1, pw + 2, ph + 2, 0xd4c28d);
            lirect(px, py, pw, ph, c);
            const pt = this.add.text(px + pw / 2, py + ph / 2, title, {
              fontFamily: 'monospace',
              fontSize: '8px',
              color: '#ffffff'
            }).setOrigin(0.5);
            this.legacyGroup?.add(pt);
          };
          poster(iX + 40, iY + 8, 38, 28, 0x213b5c, 'MTG');
          poster(iX + 110, iY + 8, 38, 28, 0x6b2626, 'SHARDS');
          poster(iX + 380, iY + 8, 38, 28, 0x245437, 'LOTUS');
          poster(iX + 460, iY + 8, 38, 28, 0x54266b, 'TEZZERET');

          // Alessandro's Counter
          lirect(iX + 150, iY + 110, 260, 45, 0x543722);
          lirect(iX + 155, iY + 115, 250, 35, 0xecdca5);
          lirect(iX + 155, iY + 115, 250, 4, 0xffffff);
          for (let cx = iX + 165; cx < iX + 390; cx += 25) {
            lirect(cx, iY + 122, 16, 22, 0x2c4566);
            lirect(cx + 2, iY + 124, 12, 18, 0xe5c66b);
          }
          lirect(iX + 340, iY + 95, 30, 20, 0x7a3232); // Booster boxes
          lirect(iX + 375, iY + 95, 30, 20, 0x2c4e74);

          // Tables
          const gamingTable = (tx: number, ty: number) => {
            lirect(tx, ty, 150, 75, 0x503522);
            lirect(tx + 8, ty + 8, 62, 58, 0x1e3626);
            lirect(tx + 80, ty + 8, 62, 58, 0x261e36);
          };
          gamingTable(iX + 50, iY + 220);
          gamingTable(iX + 350, iY + 220);

          // Exit door
          lirect(iX + 245, iY + iH - 30, 70, 25, 0xa32e2e);
          const legacyExit = this.add.text(iX + 280, iY + iH - 15, '▼ EXIT TO STORTORGET [E]', {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: '#fced98',
            backgroundColor: '#261818',
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          this.legacyGroup.add(legacyExit);

          // -------------------------------------------------------------
          // CHARACTERS & NPCS (EXTERIOR & INTERIORS)
          // -------------------------------------------------------------
          const person = (x: number, y: number, shirt: number, hat?: number) => {
            const a = this.add.graphics();
            a.fillStyle(0x283832, 0.4);
            a.fillEllipse(0, 10, 18, 9);
            a.fillStyle(0x353c3d);
            a.fillRect(-5, 5, 4, 7);
            a.fillRect(2, 5, 4, 7);
            a.fillStyle(shirt);
            a.fillRect(-7, -6, 14, 13);
            a.fillStyle(0xd9b091);
            a.fillRect(-5, -13, 10, 8);
            a.fillStyle(hat ?? 0x4a3b30);
            a.fillRect(-6, -16, 12, 4);
            return this.add.container(x, y, [a]).setDepth(y);
          };

          // Player Container
          // If Chapter 1: Starts INSIDE apartment at birthday table!
          let pStartX = aX + 280;
          let pStartY = aY + 280;
          if (props.chapter === 2) {
            pStartX = 760;
            pStartY = 138;
          } else if (props.chapter === 3) {
            pStartX = 480;
            pStartY = 980;
          }
          this.player = person(pStartX, pStartY, 0xe5c66b, 0x3d3128);

          // Dog follower Bobby (Black & White Shetland Sheepdog / Bi-black Sheltie)
          const dogArt = this.add.graphics();
          dogArt.fillStyle(0x18201b, 0.4).fillEllipse(0, 8, 20, 8); // ground shadow
          dogArt.fillStyle(0x141416).fillRect(-9, -3, 17, 10);      // jet black Sheltie body
          dogArt.fillStyle(0xffffff).fillRect(1, -5, 9, 8).fillRect(-5, -1, 6, 8); // white chest ruff & collar
          dogArt.fillStyle(0xffffff).fillRect(4, -4, 3, 5);          // white facial blaze
          dogArt.fillStyle(0x141416).fillRect(1, -8, 3, 4).fillRect(7, -8, 3, 4); // black Sheltie ears
          dogArt.fillStyle(0xf8f8f8).fillRect(-7, 6, 3, 5).fillRect(4, 6, 3, 5); // white paws/socks
          this.dogTail = this.add.graphics();
          this.dogTail.fillStyle(0x141416).fillRect(-12, -5, 4, 3); // black tail
          this.dogTail.fillStyle(0xffffff).fillRect(-14, -5, 2, 3); // white tail tip
          this.dog = this.add.container(pStartX + 22, pStartY + 14, [dogArt, this.dogTail]);
          this.exteriorGroup?.add(this.dog);

          // Pommac Skog Sundberg container
          this.pommac = person(pStartX - 25, pStartY - 4, 0x365d70, 0x202426);
          this.exteriorGroup?.add(this.pommac);

          // Gloria (Jogging across the river on the south bank path)
          const gloriaGfx = this.add.graphics();
          gloriaGfx.fillStyle(0x283832, 0.4).fillEllipse(0, 10, 18, 9);
          gloriaGfx.fillStyle(0x24282e).fillRect(-5, 5, 4, 7).fillRect(2, 5, 4, 7); // dark tights
          gloriaGfx.fillStyle(0xf8f8f8).fillRect(-6, 11, 5, 3).fillRect(2, 11, 5, 3); // white sneakers
          gloriaGfx.fillStyle(0xdf647e).fillRect(-7, -6, 14, 13); // rose/coral athletic top
          gloriaGfx.fillStyle(0xd9b091).fillRect(-5, -13, 10, 8); // face
          this.gloriaHair = this.add.graphics();
          this.gloriaHair.fillStyle(0x0e1012).fillRect(-7, -15, 14, 7); // black hair top
          this.gloriaHair.fillStyle(0x0e1012).fillRect(-8, -12, 4, 14); // long black hair strands
          this.gloriaHair.fillStyle(0x0e1012).fillRect(4, -12, 4, 14);
          this.gloriaHair.fillStyle(0x0e1012).fillRect(-3, -16, 6, 16); // ponytail
          this.gloria = this.add.container(1040, 268, [gloriaGfx, this.gloriaHair]).setDepth(268);
          this.exteriorGroup?.add(this.gloria);

          // Cutscene visual effects
          this.eyeSparkle = this.add.graphics().setDepth(2500).setVisible(false);
          this.eyeSparkle.fillStyle(0xfde047, 0.95).fillCircle(0, 0, 6);
          this.eyeSparkle.fillStyle(0xffffff, 1).fillCircle(0, 0, 2.5);
          this.exteriorGroup?.add(this.eyeSparkle);

          this.hugoAlert = this.add.text(0, -32, '!', {
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#fde047',
            backgroundColor: '#1b2633',
            padding: { x: 5, y: 1 }
          }).setOrigin(0.5).setVisible(false);
          this.player.add(this.hugoAlert);

          // APARTMENT BIRTHDAY PARTY NPCS (Mother Pia, Sister Luna, Viktor, Carl)
          const pia = person(aX + 220, aY + 220, 0xbd556b);     // Mom Pia in rose dress
          const luna = person(aX + 250, aY + 170, 0x8a5cbd);    // Sister Luna
          const viktor = person(aX + 310, aY + 170, 0x4d6cbd);  // Viktor
          const carl = person(aX + 340, aY + 220, 0x5cbd6e);    // Carl
          this.apartmentNpcs = [pia, luna, viktor, carl];
          this.apartmentNpcs.forEach(n => this.apartmentBdayGroup?.add(n));

          const tag = (container: Phaser.GameObjects.Container, x: number, y: number, text: string) => {
            const t = this.add.text(x, y - 24, text, {
              fontFamily: 'monospace',
              fontSize: '9px',
              color: '#f0ece1',
              backgroundColor: '#1b2633',
              padding: { x: 4, y: 2 }
            }).setOrigin(0.5);
            container.add(t);
          };

          tag(this.dog, 0, 0, "Bobby (Family Dog)");
          tag(this.pommac, 0, 0, 'Pommac');
          tag(this.gloria, 0, 0, 'Gloria (Across River)');

          if (this.apartmentBdayGroup) {
            tag(this.apartmentBdayGroup, aX + 220, aY + 220, 'Mom Pia');
            tag(this.apartmentBdayGroup, aX + 250, aY + 170, 'Sister Luna');
            tag(this.apartmentBdayGroup, aX + 310, aY + 170, 'Viktor');
            tag(this.apartmentBdayGroup, aX + 340, aY + 220, 'Carl');
          }

          // LEGACY GAMES INTERIOR NPCS
          const alessandro = person(iX + 280, iY + 95, 0xd45d52);
          const fab = person(iX + 115, iY + 250, 0x5b7aa8);
          const hector = person(iX + 380, iY + 250, 0xaa8b5b);
          const ashab = person(iX + 440, iY + 250, 0x3d7a5b);
          this.legacyNpcs = [alessandro, fab, hector, ashab];
          this.legacyNpcs.forEach(n => this.legacyGroup?.add(n));
          if (this.legacyGroup) {
            tag(this.legacyGroup, iX + 280, iY + 95, 'Alessandro (Counter)');
            tag(this.legacyGroup, iX + 115, iY + 250, 'Fab ("You are Hugo!")');
            tag(this.legacyGroup, iX + 380, iY + 250, 'Hector (Draft Bulk)');
            tag(this.legacyGroup, iX + 440, iY + 250, 'Ashab (Opening Packs)');
          }

          // EXTERIOR NPCS
          this.ch1ExteriorNpcs = [
            person(2280, 1180, 0x7695a8), // Axel Larsson at Östra Skolan
            person(2300, 1185, 0x8a9e70)  // Nick Serlstedt
          ];
          this.ch1ExteriorNpcs.forEach(n => this.exteriorGroup?.add(n));

          this.ch2ExteriorNpcs = [
            person(350, 1195, 0x6e889b),  // Qlino
            person(375, 1195, 0x889b6e)   // Mackan
          ];
          this.ch2ExteriorNpcs.forEach(n => this.exteriorGroup?.add(n));
          tag(this.ch2ExteriorNpcs[0]!, 0, 0, 'Qlino');
          tag(this.ch2ExteriorNpcs[1]!, 0, 0, 'Mackan');

          this.ch3ExteriorNpcs = [
            person(480, 980, 0x984d50),   // Viktor
            person(980, 980, 0x4f6c88),   // Ultranhede
            person(1240, 640, 0x7a8c62),  // Ultranitri
            person(1720, 1000, 0x946b52), // Ragnar
            person(1720, 640, 0x5d7582)   // Charles
          ];
          this.ch3ExteriorNpcs.forEach(n => this.exteriorGroup?.add(n));
          tag(this.ch3ExteriorNpcs[0]!, 0, 0, 'Viktor');
          tag(this.ch3ExteriorNpcs[1]!, 0, 0, 'Ultranhede');
          tag(this.ch3ExteriorNpcs[2]!, 0, 0, 'Ultranitri');
          tag(this.ch3ExteriorNpcs[3]!, 0, 0, 'Ragnar Van Heden');
          tag(this.ch3ExteriorNpcs[4]!, 0, 0, 'Charles Ingvar');

          // Walking exterior pedestrians
          const createWalker = (minX: number, maxX: number, y: number, shirt: number, speed: number) => {
            const cont = person(minX + Math.random() * (maxX - minX), y, shirt);
            this.exteriorGroup?.add(cont);
            this.pedestrians.push({
              container: cont,
              minX,
              maxX,
              speed,
              dir: Math.random() > 0.5 ? 1 : -1,
              phase: Math.random() * 10
            });
          };
          createWalker(770, 1350, 785, 0x85587e, 0.45);
          createWalker(770, 1350, 805, 0x4e7868, 0.55);
          createWalker(780, 1340, 820, 0x786e4e, 0.4);
          createWalker(420, 720, 780, 0x526b7a, 0.35);
          createWalker(1400, 1700, 760, 0x687a52, 0.45);
          createWalker(1400, 1700, 840, 0x8a5b6e, 0.38);

          // Exterior particles
          this.fountainSpray = this.add.graphics().setDepth(645);
          this.fountainRipples = this.add.graphics().setDepth(635);
          this.exteriorGroup.add(this.fountainSpray);
          this.exteriorGroup.add(this.fountainRipples);

          this.riverWaves = this.add.graphics().setDepth(200);
          this.seaWaves = this.add.graphics().setDepth(200);
          this.exteriorGroup.add(this.riverWaves);
          this.exteriorGroup.add(this.seaWaves);

          const createFlag = (x: number, y: number, w: number, h: number, type: 'se' | 'skane') => {
            const pole = this.add.graphics().setDepth(y + 1);
            pole.fillStyle(0x444444);
            pole.fillRect(x - 2, y - 28, 3, 30);
            pole.fillStyle(0xe5c66b);
            pole.fillCircle(x - 1, y - 29, 3);
            const flagGfx = this.add.graphics().setDepth(y + 2);
            this.flags.push({ gfx: flagGfx, x, y: y - 28, w, h, type });
            this.exteriorGroup?.add(pole);
            this.exteriorGroup?.add(flagGfx);
          };
          createFlag(600, 560, 18, 12, 'se');
          createFlag(1420, 760, 18, 12, 'se');
          createFlag(1680, 760, 18, 12, 'skane');
          createFlag(1815, 650, 18, 12, 'se');

          // Pigeons
          const createPigeon = (x: number, y: number) => {
            const p = this.add.graphics();
            p.fillStyle(0x768285);
            p.fillEllipse(0, 0, 6, 4);
            const cont = this.add.container(x, y, [p]).setDepth(y);
            this.exteriorGroup?.add(cont);
            this.pigeons.push({ container: cont, baseX: x, baseY: y, peckTimer: Math.random() * 200 });
          };
          createPigeon(480, 760);
          createPigeon(610, 790);
          createPigeon(1450, 780);

          // Chimney smoke
          const chimneySpots = [
            { x: 500, y: 570 },
            { x: 690, y: 810 },
            { x: 800, y: 635 },
            { x: 1850, y: 655 }
          ];
          chimneySpots.forEach(c => {
            for (let i = 0; i < 3; i++) {
              const smokeGfx = this.add.graphics().setDepth(1600);
              this.exteriorGroup?.add(smokeGfx);
              this.smokePuffs.push({
                gfx: smokeGfx,
                baseX: c.x,
                baseY: c.y,
                progress: (i / 3) * 100,
                speed: 0.25 + Math.random() * 0.1
              });
            }
          });

          // Target Marker
          const ring = this.add.graphics().lineStyle(2, 0xf0d68a).strokeCircle(0, 0, 18);
          const pin = this.add.text(0, -32, '◆', { fontSize: '20px', color: '#f0d68a' }).setOrigin(0.5);
          this.marker = this.add.container(0, 0, [ring, pin]).setDepth(1800);

          // Camera setup
          if (this.sceneMode === 'interior_apartment') {
            this.cameras.main.setBounds(3900, 2900, 760, 620).setZoom(1.3).startFollow(this.player, true, 0.09, 0.09);
          } else {
            this.cameras.main.setBounds(0, 0, 2500, 1600).setZoom(1.25).startFollow(this.player, true, 0.09, 0.09);
          }

          onSkipCutsceneRef.current = () => this.endPromenadeCutscene();

          // Auto-trigger promenade cutscene in Chapter 2 on initial load
          if (props.chapter === 2 && this.sceneMode === 'exterior') {
            this.startPromenadeCutscene();
          }

          // Keyboard input
          if (this.input.keyboard) {
            this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E') as Record<string, Phaser.Input.Keyboard.Key>;
            this.input.keyboard.on('keydown-E', () => {
              if (this.cutsceneActive) {
                this.endPromenadeCutscene();
                return;
              }
              if (this.sceneMode === 'exterior') {
                if (this.player) {
                  // Check if near Legacy Games door
                  if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 570, 885) < 55) {
                    this.enterLegacyGames();
                    return;
                  }
                  // Check if near Apartment door
                  if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 680, 915) < 55) {
                    this.enterApartment();
                    return;
                  }
                }
              } else if (this.sceneMode === 'interior_legacy') {
                if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, 3280, 3390) < 55) {
                  this.exitToExterior();
                  return;
                }
              } else if (this.sceneMode === 'interior_apartment') {
                if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, 4280, 3395) < 55) {
                  this.exitToExterior();
                  return;
                }
              }

              if (this.lastNear) {
                current.current.onInteract();
              }
            });
          }

          const handleSkipKey = (e: KeyboardEvent) => {
            if (this.cutsceneActive && (e.code === 'Space' || e.code === 'Escape' || e.code === 'Enter')) {
              this.endPromenadeCutscene();
            }
          };
          window.addEventListener('keydown', handleSkipKey);
          this.events.once('shutdown', () => window.removeEventListener('keydown', handleSkipKey));

          // Handle ref setup for parent travel/move calls
          current.current.handle.current = {
            playPromenadeCutscene: () => {
              if (this.sceneMode !== 'exterior') {
                this.exitToExterior(() => this.startPromenadeCutscene());
              } else {
                this.startPromenadeCutscene();
              }
            },
            walkTo: (id: string, onArrive?: () => void) => this.beginWalk(id, onArrive),
            stopWalk: () => {
              this.autopilot = null;
            },
            travel: (id: string) => {
              this.autopilot = null;
              if (id === 'promenade') {
                if (this.sceneMode !== 'exterior') {
                  this.exitToExterior(() => this.startPromenadeCutscene());
                } else {
                  this.startPromenadeCutscene();
                }
                return;
              }

              if (id === 'apartment') {
                if (this.sceneMode !== 'interior_apartment') {
                  this.enterApartment();
                } else if (this.player) {
                  this.player.setPosition(4280, 3260);
                }
                return;
              }

              if (id === 'legacy') {
                if (this.sceneMode !== 'interior_legacy') {
                  this.enterLegacyGames();
                } else if (this.player) {
                  this.player.setPosition(3280, 3180);
                }
                return;
              }

              // Traveling to exterior
              if (this.sceneMode !== 'exterior') {
                this.exitToExterior(() => {
                  const p = places.find(place => place.id === id);
                  if (p && this.player) this.player.setPosition(p.x, p.y + 35);
                });
                return;
              }

              const p = places.find(place => place.id === id);
              if (p && this.player) this.player.setPosition(p.x, p.y + 35);
            },
            move: (d: string, down: boolean) => {
              if (down) this.touch.add(d);
              else this.touch.delete(d);
            }
          };
        }

        // -------------------------------------------------------------
        // PROMENADE CUTSCENE METHODS
        // -------------------------------------------------------------
        startPromenadeCutscene() {
          if (!this.player || !this.pommac || !this.dog || !this.gloria) return;
          this.cutsceneActive = true;
          this.cutsceneEyeContact = false;
          this.hasPlayedCutscene = true;

          this.player.setPosition(760, 138);
          this.pommac.setPosition(735, 138);
          this.dog.setPosition(785, 144);
          this.gloria.setPosition(1380, 268);
          this.eyeSparkle?.setVisible(false);
          this.hugoAlert?.setVisible(false);

          this.cameras.main.stopFollow();
          this.cameras.main.pan(960, 205, 500, 'Sine.easeInOut');

          setCutsceneSubtitle("Pommac and I were walking my family's dog, Bobby, along Norra Promenaden...");
        }

        endPromenadeCutscene() {
          if (!this.cutsceneActive) return;
          this.cutsceneActive = false;
          this.cutsceneEyeContact = false;
          this.eyeSparkle?.setVisible(false);
          this.hugoAlert?.setVisible(false);

          if (this.player) {
            this.player.setPosition(1160, 138);
            this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
          }
          if (this.pommac) this.pommac.setPosition(1135, 138);
          if (this.dog) this.dog.setPosition(1182, 144);
          if (this.gloria) this.gloria.setPosition(1040, 268);

          setCutsceneSubtitle(null);
          current.current.onNear(true);
          current.current.onInteract();
        }

        // -------------------------------------------------------------
        // ZELDA ROOM TRANSITION HELPERS
        // -------------------------------------------------------------
        // -------------------------------------------------------------
        // STORY AUTO-WALK
        // The character walks to the next memory instead of the story
        // teleporting around him. Runs even while the dialogue is open.
        // -------------------------------------------------------------
        stepAutopilot(delta: number, time: number) {
          const p = this.player;
          if (!p || !this.autopilot) return;
          const waypoint = this.autopilot.queue[0];
          if (!waypoint) {
            const done = this.autopilot.done;
            this.autopilot = null;
            done?.();
            return;
          }
          const distance = Phaser.Math.Distance.Between(p.x, p.y, waypoint.x, waypoint.y);
          if (distance <= 3) {
            this.autopilot.queue.shift();
            return;
          }
          const angle = Math.atan2(waypoint.y - p.y, waypoint.x - p.x);
          const stepLength = Math.min(distance, delta * 0.235);
          p.x += Math.cos(angle) * stepLength;
          p.y += Math.sin(angle) * stepLength;
          p.setDepth(p.y);
          p.rotation = Math.sin(time * 0.018) * 0.045;
        }

        beginWalk(id: string, done?: () => void) {
          const place = places.find(item => item.id === id);
          if (!place) {
            done?.();
            return;
          }
          this.touch.clear();
          this.autopilot = null;

          if (id === 'apartment') {
            if (this.sceneMode !== 'interior_apartment') this.enterApartment();
            this.autopilot = { queue: [{ x: 4280, y: 3255 }], done };
            return;
          }
          if (id === 'legacy') {
            if (this.sceneMode !== 'interior_legacy') this.enterLegacyGames();
            this.autopilot = { queue: [{ x: 3280, y: 3180 }], done };
            return;
          }
          if (this.sceneMode !== 'exterior') {
            this.exitToExterior(() => this.beginExteriorWalk(place, done));
            return;
          }
          this.beginExteriorWalk(place, done);
        }

        beginExteriorWalk(place: { x: number; y: number }, done?: () => void) {
          const p = this.player;
          if (!p) {
            done?.();
            return;
          }
          const queue: { x: number; y: number }[] = [];
          const onNorthBank = p.y <= 168;
          const onSouthBank = p.y >= 240;
          const targetNorth = place.y <= 168;
          const targetSouth = place.y >= 240;

          // The river is only crossable at the bridge.
          if ((onNorthBank && targetSouth) || (onSouthBank && targetNorth)) {
            queue.push({ x: 1178, y: onNorthBank ? 150 : 250 });
            queue.push({ x: 1178, y: onNorthBank ? 250 : 150 });
          }
          queue.push({ x: place.x, y: place.y + 30 });
          this.autopilot = { queue, done };
        }

        enterApartment() {
          if (this.transitioning || !this.player) return;
          this.transitioning = true;
          this.exteriorSavedPos = { x: this.player.x, y: this.player.y };

          this.cameras.main.fade(220, 0, 0, 0, false, (_cam: unknown, progress: number) => {
            if (progress === 1) {
              const ch = current.current.chapter;
              this.sceneMode = 'interior_apartment';
              this.exteriorGroup?.setVisible(false);
              this.legacyGroup?.setVisible(false);
              this.apartmentGroup?.setVisible(true);
              this.apartmentBdayGroup?.setVisible(ch === 1);
              this.apartmentCh3Group?.setVisible(ch === 3);

              this.player?.setPosition(4280, 3375);
              this.cameras.main.setBounds(3900, 2900, 760, 620).setZoom(1.3);
              this.cameras.main.fadeIn(220, 0, 0, 0, (_c: unknown, inProgress: number) => {
                if (inProgress === 1) this.transitioning = false;
              });
            }
          });
        }

        enterLegacyGames() {
          if (this.transitioning || !this.player) return;
          this.transitioning = true;
          this.exteriorSavedPos = { x: this.player.x, y: this.player.y };

          this.cameras.main.fade(220, 0, 0, 0, false, (_cam: unknown, progress: number) => {
            if (progress === 1) {
              this.sceneMode = 'interior_legacy';
              this.exteriorGroup?.setVisible(false);
              this.apartmentGroup?.setVisible(false);
              this.legacyGroup?.setVisible(true);

              this.player?.setPosition(3280, 3375);
              this.cameras.main.setBounds(2900, 2900, 760, 620).setZoom(1.25);
              this.cameras.main.fadeIn(220, 0, 0, 0, (_c: unknown, inProgress: number) => {
                if (inProgress === 1) this.transitioning = false;
              });
            }
          });
        }

        exitToExterior(onDone?: () => void) {
          if (this.transitioning || !this.player) return;
          this.transitioning = true;

          this.cameras.main.fade(220, 0, 0, 0, false, (_cam: unknown, progress: number) => {
            if (progress === 1) {
              const prevMode = this.sceneMode;
              this.sceneMode = 'exterior';
              this.legacyGroup?.setVisible(false);
              this.apartmentGroup?.setVisible(false);
              this.exteriorGroup?.setVisible(true);

              if (prevMode === 'interior_apartment') {
                this.player?.setPosition(680, 915);
              } else {
                this.player?.setPosition(570, 890);
              }

              this.cameras.main.setBounds(0, 0, 2500, 1600).setZoom(1.25);
              this.cameras.main.fadeIn(220, 0, 0, 0, (_c: unknown, inProgress: number) => {
                if (inProgress === 1) {
                  this.transitioning = false;
                  onDone?.();
                }
              });
            }
          });
        }

        override update(_time: number, delta: number) {
          const p = this.player;
          if (!p || this.transitioning) return;

          const chapter = current.current.chapter;
          const target = places.find(place => place.id === current.current.target);

          this.stepAutopilot(delta, _time);

          // Animated Candle Flames in Apartment (Chapter 1 only)
          if (this.candleFlames) {
            if (this.sceneMode === 'interior_apartment' && chapter === 1) {
              this.candleFlames.clear();
              const flameWobble = Math.sin(_time * 0.02) * 1.5;
              for (let c = 0; c < 9; c++) {
                const cx = 4258 + c * 5;
                const cy = 3200;
                // Candle wick
                this.candleFlames.fillStyle(0xdddddd);
                this.candleFlames.fillRect(cx, cy, 1, 4);
                // Flame
                this.candleFlames.fillStyle(0xffd54f, 0.9);
                this.candleFlames.fillCircle(cx + 0.5 + (c % 2 ? flameWobble : -flameWobble), cy - 2, 2.2);
                this.candleFlames.fillStyle(0xff8f00, 0.8);
                this.candleFlames.fillCircle(cx + 0.5, cy - 1, 1.2);
              }
            } else {
              this.candleFlames.clear();
            }
          }

          // -----------------------------------------------------------
          // A) EXTERIOR MODE LOGIC
          // -----------------------------------------------------------
          if (this.sceneMode === 'exterior') {
            this.ch1ExteriorNpcs.forEach(n => n.setVisible(chapter === 1));
            this.ch2ExteriorNpcs.forEach(n => n.setVisible(chapter === 2));
            this.ch3ExteriorNpcs.forEach(n => n.setVisible(chapter === 3));

            const isCh2 = chapter === 2;
            this.pommac?.setVisible(isCh2);
            this.gloria?.setVisible(isCh2);
            this.dog?.setVisible(isCh2);

            // Cutscene active along Norra Promenaden
            if (this.cutsceneActive) {
              const walkSpeed = delta * 0.075;
              p.x += walkSpeed;
              p.y = 138;
              p.rotation = Math.sin(_time * 0.015) * 0.045;
              p.setDepth(p.y);

              if (this.pommac) {
                this.pommac.setPosition(p.x - 25, 138);
                this.pommac.rotation = Math.sin(_time * 0.015 + 0.4) * 0.045;
                this.pommac.setDepth(138);
              }

              if (this.dog) {
                this.dog.setPosition(p.x + 22, 144);
                this.dog.setDepth(144);
                if (this.dogTail) this.dogTail.rotation = Math.sin(_time * 0.03) * 0.6;
              }

              if (this.gloria) {
                const jogSpeed = delta * 0.082;
                this.gloria.x -= jogSpeed;
                this.gloria.y = 268 + Math.abs(Math.sin(_time * 0.022)) * 3;
                this.gloria.rotation = Math.sin(_time * 0.022) * 0.06;
                this.gloria.setDepth(268);
                if (this.gloriaHair) this.gloriaHair.rotation = Math.sin(_time * 0.022) * 0.35;
              }

              const midX = (p.x + (this.gloria ? this.gloria.x : p.x)) * 0.5;
              this.cameras.main.scrollX = midX - 480;
              this.cameras.main.scrollY = 205 - 300;

              // Eye contact moment across the river
              if (p.x >= 980 && !this.cutsceneEyeContact) {
                this.cutsceneEyeContact = true;
                if (this.gloria && this.eyeSparkle) {
                  this.eyeSparkle.setPosition(this.gloria.x, this.gloria.y - 30).setVisible(true);
                }
                this.hugoAlert?.setVisible(true);
                setCutsceneSubtitle("Across the river, I spotted Gloria jogging. That was one of the first times I truly paid attention to her.");
              }

              if (this.cutsceneEyeContact && this.gloria && this.eyeSparkle) {
                this.eyeSparkle.setPosition(this.gloria.x, this.gloria.y - 30);
              }

              if (p.x >= 1160) {
                this.endPromenadeCutscene();
              }
              return;
            }

            // Normal Chapter 2 companion following
            if (isCh2) {
              if (this.pommac) {
                this.pommac.setPosition(p.x - 24, p.y - 4).setDepth(p.y - 4);
                this.pommac.rotation = p.rotation;
              }
              if (this.dog) {
                this.dog.setPosition(p.x + 22, p.y + 14).setDepth(p.y + 14);
                if (this.dogTail) this.dogTail.rotation = Math.sin(_time * 0.02) * 0.4;
              }
              if (this.gloria) {
                this.gloria.y = 268 + Math.sin(_time * 0.005) * 1.5;
                if (this.gloriaHair) this.gloriaHair.rotation = Math.sin(_time * 0.008) * 0.15;
              }
            }

            if (target) this.marker?.setPosition(target.x, target.y);
            this.marker?.setVisible(!!target);

            if (!current.current.paused && !this.autopilot) {
              const pressed = (...keys: string[]) => keys.some(k => this.keys[k]?.isDown || this.touch.has(k));
              const dx = Number(pressed('D', 'RIGHT')) - Number(pressed('A', 'LEFT'));
              const dy = Number(pressed('S', 'DOWN')) - Number(pressed('W', 'UP'));
              const len = Math.hypot(dx, dy) || 1;
              const speed = delta * 0.22;
              const nx = Phaser.Math.Clamp(p.x + (dx / len) * speed, 20, 2480);
              const ny = Phaser.Math.Clamp(p.y + (dy / len) * speed, 25, 1440);

              const inRiverY = ny > 165 && ny < 240;
              const atBridge = nx >= 1130 && nx <= 1225;
              if (!inRiverY || atBridge) p.setPosition(nx, ny);

              p.setDepth(p.y);
              p.rotation = (dx || dy) ? Math.sin(_time * 0.018) * 0.045 : 0;

              // Door steps
              if (nx >= 555 && nx <= 590 && ny >= 850 && ny <= 880) {
                this.enterLegacyGames();
                return;
              }
              if (nx >= 665 && nx <= 695 && ny >= 880 && ny <= 910) {
                this.enterApartment();
                return;
              }
            }

            // Pedestrians
            this.pedestrians.forEach(ped => {
              const cont = ped.container;
              ped.phase += delta * 0.008;
              cont.x += ped.dir * ped.speed * (delta * 0.06);
              if (cont.x > ped.maxX) { cont.x = ped.maxX; ped.dir = -1; }
              else if (cont.x < ped.minX) { cont.x = ped.minX; ped.dir = 1; }
              cont.y += Math.sin(ped.phase) * 0.35;
              cont.setDepth(cont.y);
            });

            // Fountain
            if (this.fountainSpray && this.fountainRipples) {
              this.fountainSpray.clear();
              this.fountainRipples.clear();
              const rippleR1 = ((_time * 0.02) % 18) + 2;
              this.fountainRipples.lineStyle(1, 0x82b2bd, 0.6 * (1 - rippleR1 / 20));
              this.fountainRipples.strokeCircle(570, 770, rippleR1);
              const sprayH = 8 + Math.sin(_time * 0.006) * 3;
              this.fountainSpray.fillStyle(0xdcf6fa, 0.9);
              this.fountainSpray.fillCircle(570, 768 - sprayH, 2.5);
            }

            // Waves & Flags
            if (this.riverWaves) {
              this.riverWaves.clear();
              this.riverWaves.lineStyle(1, 0x6ca5b0, 0.5);
              for (let rx = 0; rx < 2500; rx += 50) {
                const wy = 195 + Math.sin(_time * 0.003 + rx * 0.05) * 4;
                this.riverWaves.lineBetween(rx, wy, rx + 24, wy);
              }
            }
            if (this.seaWaves) {
              this.seaWaves.clear();
              this.seaWaves.lineStyle(2, 0x6e9cb8, 0.6);
              for (let sx = 0; sx < 2500; sx += 60) {
                const sy = 1480 + Math.sin(_time * 0.002 + sx * 0.03) * 6;
                this.seaWaves.lineBetween(sx, sy, sx + 35, sy);
              }
            }
            this.flags.forEach(f => {
              f.gfx.clear();
              const fw = f.w + Math.sin(_time * 0.007 + f.x) * 3;
              f.gfx.fillStyle(f.type === 'se' ? 0x005293 : 0xcc222b);
              f.gfx.fillRect(f.x, f.y, fw, f.h);
              f.gfx.fillStyle(0xfecb00);
              f.gfx.fillRect(f.x + 5, f.y, 3, f.h);
              f.gfx.fillRect(f.x, f.y + 4, fw, 3);
            });

            // Pigeons
            this.pigeons.forEach(pig => {
              pig.peckTimer += delta * 0.05;
              if (pig.peckTimer > 80) {
                pig.container.rotation = Math.sin(pig.peckTimer * 0.2) * 0.3;
                if (pig.peckTimer > 120) {
                  pig.peckTimer = 0;
                  pig.container.rotation = 0;
                  pig.container.x = pig.baseX + (Math.random() - 0.5) * 6;
                  pig.container.y = pig.baseY + (Math.random() - 0.5) * 4;
                }
              }
            });

            // Smoke
            this.smokePuffs.forEach(sp => {
              sp.gfx.clear();
              sp.progress += sp.speed * (delta * 0.06);
              if (sp.progress > 100) sp.progress = 0;
              const alpha = 0.5 * (1 - sp.progress / 100);
              const r = 3 + (sp.progress / 100) * 8;
              sp.gfx.fillStyle(0xd5dedd, alpha);
              sp.gfx.fillCircle(sp.baseX + Math.sin(sp.progress * 0.05) * 6, sp.baseY - (sp.progress / 100) * 28, r);
            });

            // Near detection in exterior
            const near = !!target && (
              target.id === 'apartment'
                ? Phaser.Math.Distance.Between(p.x, p.y, 680, 915) < 70
                : target.id === 'legacy'
                ? Phaser.Math.Distance.Between(p.x, p.y, 570, 885) < 70
                : Phaser.Math.Distance.Between(p.x, p.y, target.x, target.y) < 85
            );

            if (near !== this.lastNear) {
              this.lastNear = near;
              current.current.onNear(near);
            }
          }

          // -----------------------------------------------------------
          // B) APARTMENT INTERIOR (Ch1: 9th Birthday / Ch3: Hugo's Room & Hash Slab)
          // -----------------------------------------------------------
          else if (this.sceneMode === 'interior_apartment') {
            this.apartmentBdayGroup?.setVisible(chapter === 1);
            this.apartmentCh3Group?.setVisible(chapter === 3);
            this.dog?.setVisible(false);

            if (target?.id === 'apartment') {
              this.marker?.setPosition(4280, 3220).setVisible(true);
            } else {
              this.marker?.setVisible(false);
            }

            if (!current.current.paused && !this.autopilot) {
              const pressed = (...keys: string[]) => keys.some(k => this.keys[k]?.isDown || this.touch.has(k));
              const dx = Number(pressed('D', 'RIGHT')) - Number(pressed('A', 'LEFT'));
              const dy = Number(pressed('S', 'DOWN')) - Number(pressed('W', 'UP'));
              const len = Math.hypot(dx, dy) || 1;
              const speed = delta * 0.2;

              let nx = Phaser.Math.Clamp(p.x + (dx / len) * speed, 4025, 4535);
              let ny = Phaser.Math.Clamp(p.y + (dy / len) * speed, 3055, 3390);

              // Dining table collision (4190..4370, 3180..3265)
              if (nx >= 4185 && nx <= 4375 && ny >= 3175 && ny <= 3265) {
                ny = p.y;
              }

              p.setPosition(nx, ny);
              p.setDepth(p.y);
              p.rotation = (dx || dy) ? Math.sin(_time * 0.018) * 0.045 : 0;

              // Step on exit doormat to exit to Ystad street
              if (nx >= 4245 && nx <= 4315 && ny >= 3380) {
                this.exitToExterior();
                return;
              }
            }

            // In apartment, player is near target if current target is 'apartment'
            const nearApartment = (target?.id === 'apartment');
            if (nearApartment !== this.lastNear) {
              this.lastNear = nearApartment;
              current.current.onNear(nearApartment);
            }
          }

          // -----------------------------------------------------------
          // C) LEGACY GAMES INTERIOR
          // -----------------------------------------------------------
          else if (this.sceneMode === 'interior_legacy') {
            this.dog?.setVisible(false);
            this.marker?.setVisible(false);

            if (!current.current.paused && !this.autopilot) {
              const pressed = (...keys: string[]) => keys.some(k => this.keys[k]?.isDown || this.touch.has(k));
              const dx = Number(pressed('D', 'RIGHT')) - Number(pressed('A', 'LEFT'));
              const dy = Number(pressed('S', 'DOWN')) - Number(pressed('W', 'UP'));
              const len = Math.hypot(dx, dy) || 1;
              const speed = delta * 0.2;

              let nx = Phaser.Math.Clamp(p.x + (dx / len) * speed, 3025, 3535);
              let ny = Phaser.Math.Clamp(p.y + (dy / len) * speed, 3055, 3390);

              // Counter & tables collision
              if (nx >= 3145 && nx <= 3415 && ny >= 3095 && ny <= 3155) ny = p.y;
              if (nx >= 3045 && nx <= 3205 && ny >= 3215 && ny <= 3295) ny = p.y;
              if (nx >= 3345 && nx <= 3505 && ny >= 3215 && ny <= 3295) ny = p.y;

              p.setPosition(nx, ny);
              p.setDepth(p.y);
              p.rotation = (dx || dy) ? Math.sin(_time * 0.018) * 0.045 : 0;

              if (nx >= 3255 && nx <= 3305 && ny >= 3380) {
                this.exitToExterior();
                return;
              }
            }

            const nearInterior = (target?.id === 'legacy');
            if (nearInterior !== this.lastNear) {
              this.lastNear = nearInterior;
              current.current.onNear(nearInterior);
            }
          }

          if (++this.tick % 10 === 0) {
            current.current.onPosition(p.x, p.y);
          }
        }
      }

      if (host.current) {
        while (host.current.firstChild) {
          host.current.removeChild(host.current.firstChild);
        }
      }

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host.current,
        width: 960,
        height: 600,
        backgroundColor: '#121417',
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },
        scene: Ystad,
        render: {
          antialias: true,
          antialiasGL: true,
          roundPixels: false,
          powerPreference: 'high-performance'
        }
      });

      setLoadingEngine(false);
      destroy = () => game.destroy(true);
    });

    return () => {
      disposed = true;
      destroy?.();
      if (props.handle) {
        props.handle.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {loadingEngine && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#121417] text-zinc-300 font-mono text-xs gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
          <div className="tracking-widest uppercase text-amber-400 text-[10px]">
            Arriving in Ystad, Sweden...
          </div>
        </div>
      )}
      <div ref={host} className="absolute inset-0" aria-label="Top-down pixel-art Ystad game world" />
      {cutsceneSubtitle && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-40 flex flex-col items-center px-4 animate-in fade-in duration-300">
          <div className="max-w-xl w-full bg-black/90 backdrop-blur-md border border-amber-400/50 rounded-xl p-4 shadow-[0_12px_36px_rgba(0,0,0,0.85)] text-center pointer-events-auto">
            <div className="text-[10px] font-mono tracking-widest uppercase text-amber-400 font-bold mb-1 flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              Norra Promenaden · Ystad
            </div>
            <p className="text-sm sm:text-base font-serif italic text-zinc-100 leading-relaxed mb-3">
              &ldquo;{cutsceneSubtitle}&rdquo;
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onSkipCutsceneRef.current?.()}
                className="px-3.5 py-1.5 bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-xs font-mono rounded border border-amber-400/40 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
              >
                Skip Cutscene [Space / ESC]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
