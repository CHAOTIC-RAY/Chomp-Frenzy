import type { LevelConfig } from './types';

type Kind = 'rescue' | 'escape' | 'current' | 'recover' | 'shelter';
const routes: Record<Kind, number[]> = {
  rescue: [5, 11, 19, 30, 41, 48, 53, 61, 74],
  escape: [4, 12, 20, 24, 27, 38, 51, 62, 65, 75, 79],
  current: [9, 22, 31, 37, 39, 45, 54, 60, 69, 73, 80, 83],
  recover: [2, 10, 17, 25, 32, 34, 55, 58, 66, 67, 71, 76, 82],
  shelter: [3, 13, 18, 23, 33, 40, 46, 50, 59, 68, 72, 81],
};
const byId = new Map<number, Kind>();
for (const [kind, ids] of Object.entries(routes)) {
  for (const id of ids) byId.set(id, kind as Kind);
}
const instructions = {
  rescue: 'Stay inside each bubble to free the trapped fish',
  escape: 'Race through the rings before time runs out',
  current: 'Cross the currents through each gate',
  recover: 'Collect the marked pearl fragments',
  shelter: 'Rest in each shelter to recover a heart',
};

export function missionHint(id: number) {
  const kind = byId.get(id);
  return kind ? instructions[kind] + (needsGrowth(kind) ? ' and fill the growth bar.' : '.') : '';
}

function needsGrowth(kind: Kind) {
  return kind !== 'rescue' && kind !== 'escape';
}

export class CampaignMission {
  static forLevel(level: LevelConfig) {
    const kind = byId.get(level.id);
    return kind && !level.boss && !level.isBonus ? new CampaignMission(kind, level) : null;
  }

  readonly points: { x: number; y: number }[];
  readonly limit: number;
  readonly hold: number;
  readonly texture: string;
  completed = 0;
  dwell = 0;
  seconds = 0;
  retries = 0;

  private constructor(readonly kind: Kind, level: LevelConfig) {
    const count = 3 + Math.floor((level.mapId - 1) / 4) + Number(kind === 'escape');
    this.hold = kind === 'rescue' ? 0.55 : kind === 'shelter' ? 1.6 : 0;
    this.texture = kind === 'rescue' ? (level.id === 11 ? 'seahorse' : level.id === 30 ? 'pufferfish'
      : level.id === 19 ? 'clownfish' : level.id === 61 ? 'lanternfish' : 'minnow') : 'pearl_gem';
    // Keep the first marker near spawn and the entire path below the surface.
    const direction = level.id % 2 ? -1 : 1;
    const path = kind === 'escape' ? [285, 690, 440, -170, -690, -370]
      : kind === 'current' ? [285, -280, 530, -500, 690]
      : kind === 'shelter' ? [285, 610, 30, -510, -220]
      : [285, 720, 120, -560, -780];
    this.points = Array.from({ length: count }, (_, i) => ({
      x: 1100 + direction * path[i],
      y: 280 + ((level.id * 137 + i * 307) % 550),
    }));
    this.limit = 7 + count * 2 - Math.floor(level.mapId / 4);
    this.seconds = this.limit;
  }

  get requiresGrowth() { return needsGrowth(this.kind); }
  get progress() { return this.completed / this.points.length; }
  get target() { return this.points[this.completed]; }
  get label() {
    const verb = { rescue: 'FREE', escape: 'RACE', current: 'GATES', recover: 'FIND', shelter: 'HOLD' }[this.kind];
    const clock = this.kind === 'escape' ? ' · ' + Math.ceil(this.seconds) + 's' : '';
    return verb + ' ' + this.completed + '/' + this.points.length + clock;
  }

  step(x: number, y: number, dt: number) {
    const target = this.target;
    if (!target) return false;
    if (this.kind === 'escape' && this.completed && (this.seconds -= dt) <= 0) {
      this.completed = 0;
      this.seconds = this.limit + 5 * ++this.retries;
      return false;
    }
    if (Math.hypot(target.x - x, target.y - y) > 86) {
      this.dwell = 0;
      return false;
    }
    this.dwell += dt;
    if (this.dwell < this.hold) return false;
    this.dwell = 0;
    this.completed++;
    return true;
  }
}
