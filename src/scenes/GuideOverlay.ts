type GuideTabId = 'basics' | 'powerups' | 'hazards' | 'modes';

interface GuideCardItem {
  icon: string;
  badge: string;
  badgeColor: string;
  title: string;
  body: string;
}

const GUIDE_SECTIONS: Record<GuideTabId, { heading: string; intro: string; cards: GuideCardItem[] }> = {
  basics: {
    heading: 'CONTROLS & GROWTH',
    intro: 'Swim smoothly, chomp smaller sea life to grow larger, and chain combos to rack up huge scores!',
    cards: [
      {
        icon: '🖱️',
        badge: 'MOVEMENT',
        badgeColor: '#4EE1FF',
        title: 'Swim & Steer',
        body: 'Move your mouse or drag on touch screens to swim. You can also steer with WASD / Arrow keys or a gamepad left stick.',
      },
      {
        icon: '⚡',
        badge: 'DASH',
        badgeColor: '#6BFF8A',
        title: 'Burst Dash',
        body: 'Click, tap the Dash button, press Space, or press Gamepad A to burst forward! Great for catching fast prey or escaping predators.',
      },
      {
        icon: '🐟',
        badge: 'SIZE TIERS',
        badgeColor: '#FFE047',
        title: 'Small → Medium → Large → Mega',
        body: 'Fish smaller than you are edible (green slot on the HUD). Larger predators marked with "!" will hurt you until you outgrow them!',
      },
      {
        icon: '🔥',
        badge: 'COMBOS',
        badgeColor: '#FF9E3D',
        title: 'Chomp Multipliers',
        body: 'Keep biting before the combo timer runs out. A streak of 15 earns the x5 Mega Chomp multiplier.',
      },
      {
        icon: '🐚',
        badge: 'COMPANIONS',
        badgeColor: '#FFD268',
        title: 'Swim Together',
        body: 'When hearts appear by a friend, keep close to guard them from bigger fish. On other dives Marlo speeds up dash recovery, Old Pinch blocks a hit, Nova scatters predators, and Dot draws pearls closer.',
      },
    ],
  },
  powerups: {
    heading: 'POWERUPS, CLAMS & CHESTS',
    intro: 'Grab glowing pickups and seabed treasures to turn the tide and unlock permanent upgrades.',
    cards: [
      {
        icon: '💨',
        badge: 'FRENZY DASH',
        badgeColor: '#FFCA4A',
        title: 'Unlimited Turbo Dash',
        body: 'Zero dash cooldown and blazing speed! Dashing during Frenzy lets you plow safely past hazards.',
      },
      {
        icon: '🛡️',
        badge: 'PEARL SHIELD',
        badgeColor: '#6CF5E8',
        title: 'Hit & Status Protection',
        body: 'Absorbs one predator bite or hazard hit and shields you from Shock, Poison, and Ink status effects.',
      },
      {
        icon: '🦷',
        badge: 'RARE • MEGA JAW',
        badgeColor: '#FFD268',
        title: 'Eat Any Fish',
        body: 'Eat at least 12 fish to give Mega Jaw a chance to appear. Its golden glow lets Pip eat even giant sharks for a short time.',
      },
      {
        icon: '🦪',
        badge: 'SEABED CLAMS',
        badgeColor: '#FFFFFF',
        title: 'White Growth Pearls',
        body: 'Clams slowly grow White Growth Pearls on the ocean floor. Spend them in the EVOLVE tree for permanent perks & apex forms!',
      },
      {
        icon: '🧰',
        badge: 'PEARL CHESTS',
        badgeColor: '#FFE047',
        title: 'Timed Treasure Risk',
        body: 'Open chests hold huge bonus pearls—but when a chest rattles and flashes red, swim back before the lid snaps shut!',
      },
      {
        icon: '⭐',
        badge: 'STARFISH BOOST',
        badgeColor: '#D59BFF',
        title: 'Instant Combo & Growth',
        body: 'Instantly boosts your combo streak, fills the Frenzy meter, and adds bonus score and growth.',
      },
    ],
  },
  hazards: {
    heading: 'HAZARDS & STATUS EFFECTS',
    intro: 'Later ocean maps bring smarter predators, swirling currents, mechanical subs, and tricky sea creatures.',
    cards: [
      {
        icon: '🦈',
        badge: 'PREDATORS',
        badgeColor: '#FF5C8A',
        title: 'Barracudas, Sailfish & Sharks',
        body: 'Watch for the red "!" alert above chasing hunters. Predators grow faster and sharper in deeper maps—dash away until you reach their tier!',
      },
      {
        icon: '🌀',
        badge: 'WHIRLPOOLS',
        badgeColor: '#4EE1FF',
        title: 'Swirling Currents',
        body: 'Pulls nearby fish and Pip toward the vortex center. Use Dash to break free if caught near the edge.',
      },
      {
        icon: '🚢',
        badge: 'SUBMARINES',
        badgeColor: '#FF9E3D',
        title: 'Depth Charges',
        body: 'Quirky subs cruise the reef and drop blinking depth charges. Stay clear of the expanding red blast ring!',
      },
      {
        icon: '⚡',
        badge: 'STATUS EFFECTS',
        badgeColor: '#C58CFF',
        title: 'Shock, Poison & Ink',
        body: 'Electric Rays briefly stun you, Pufferfish & Lionfish slow you with Poison, and Octopuses squirt Ink across the screen. Pearl Shield blocks them!',
      },
    ],
  },
  modes: {
    heading: 'BREACHING, BOSSES & MODES',
    intro: 'Master sky leaps, topple biome bosses, and test your skills in Daily Challenges and Endless Waves!',
    cards: [
      {
        icon: '🌊',
        badge: 'SKY BREACH',
        badgeColor: '#6BFFEA',
        title: 'Leap Above the Waves',
        body: 'Unlock the Sky Breach Fin in the Shop (or reach Level 3) to dash upward through sunlit waves for arcs of Sky Pearls—watch out for Coastal Swoopers!',
      },
      {
        icon: '👑',
        badge: 'BOSS BATTLES',
        badgeColor: '#FFE047',
        title: 'Stun Orbs & Tail Chomps',
        body: 'At Stage 7 of every map, a Biome Boss arrives! Grab glowing Stun Orbs or chomp the boss from behind when its shield drops.',
      },
      {
        icon: '📅',
        badge: 'DAILY CHALLENGE',
        badgeColor: '#FFBA47',
        title: 'New Seed Every Day',
        body: 'A unique daily biome and gameplay modifier (Turbo Tides, Pearl Storm, Glass Cannon & more) with bonus Pink & Growth Pearl rewards!',
      },
      {
        icon: '♾️',
        badge: 'ENDLESS SURVIVAL',
        badgeColor: '#FF6B4A',
        title: 'Escalating Ocean Waves',
        body: 'Survive wave after wave of tougher predators, shifting biomes, and Boss Waves every 5 rounds. Chase your highest wave & score!',
      },
    ],
  },
};

export class GuideOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private tabButtons = new Map<GuideTabId, HTMLButtonElement>();
  private contentEl: HTMLDivElement;
  private activeTab: GuideTabId = 'basics';
  private visible = false;
  private onClose: () => void;

  constructor(onClose: () => void) {
    this.onClose = onClose;

    this.styleEl = document.createElement('style');
    this.styleEl.textContent = `
      .chomp-guide-backdrop {
        position: fixed;
        inset: 0;
        z-index: 930;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(5, 22, 40, 0.78);
        padding: 14px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-guide-backdrop.open { display: flex; }
      .chomp-guide-modal {
        width: min(880px, 100%);
        max-height: min(650px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-guide-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
      }
      .chomp-guide-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(20px, 3.6vw, 31px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
      }
      .chomp-guide-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 18px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 6px 16px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-guide-close:hover { transform: scale(1.05); }
      .chomp-guide-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(46, 22, 8, 0.34);
        border-bottom: 3px solid #2e1608;
      }
      .chomp-guide-tab {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        padding: 7px 14px;
        border-radius: 11px;
        border: 3px solid #2e1608;
        background: #5b3116;
        color: #f7dfc0;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-guide-tab:hover { transform: translateY(-1px); }
      .chomp-guide-tab.active {
        background: linear-gradient(180deg, #ffe45c 0%, #e5a324 100%);
        color: #2e1608;
      }
      .chomp-guide-body {
        padding: 14px 16px 18px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1;
        min-height: 0;
      }
      .chomp-guide-intro {
        font-size: 14px;
        color: #fff4df;
        background: rgba(11, 35, 64, 0.55);
        border: 2.5px solid #2e1608;
        border-radius: 12px;
        padding: 9px 13px;
        margin-bottom: 12px;
        line-height: 1.4;
      }
      .chomp-guide-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 11px;
      }
      .chomp-guide-card {
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 3.5px solid #2e1608;
        border-radius: 15px;
        padding: 11px 12px;
        box-shadow: 0 4px 0 #2e1608, inset 0 2px 0 rgba(255, 224, 178, 0.25);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .chomp-guide-card-top {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .chomp-guide-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: rgba(11, 35, 64, 0.72);
        border: 2.5px solid #2e1608;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }
      .chomp-guide-badge {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        padding: 2px 9px;
        border-radius: 999px;
        border: 2px solid #2e1608;
        color: #0b2340;
      }
      .chomp-guide-card-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: 16.5px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        line-height: 1.15;
      }
      .chomp-guide-card-text {
        font-size: 13px;
        line-height: 1.38;
        color: #fff3de;
      }
      @media (max-width: 600px) {
        .chomp-guide-backdrop { padding: 8px; }
        .chomp-guide-header { padding: 9px 12px; }
        .chomp-guide-tabs {
          padding: 8px 10px;
          flex-wrap: nowrap;
          overflow-x: auto;
        }
        .chomp-guide-tab {
          flex-shrink: 0;
          font-size: 12.5px;
          padding: 6px 11px;
        }
        .chomp-guide-grid { grid-template-columns: 1fr; }
      }
      @media (max-height: 500px) {
        .chomp-guide-backdrop { padding: 6px; }
        .chomp-guide-header { padding: 6px 12px; }
        .chomp-guide-tabs { padding: 6px 10px; }
        .chomp-guide-body { padding: 10px 12px; }
      }
    `;
    document.head.appendChild(this.styleEl);

    this.root = document.createElement('div');
    this.root.className = 'chomp-guide-backdrop';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'How to Play Guide');

    const modal = document.createElement('div');
    modal.className = 'chomp-guide-modal';

    const header = document.createElement('div');
    header.className = 'chomp-guide-header';

    const title = document.createElement('div');
    title.className = 'chomp-guide-title';
    title.textContent = 'CADET REEF GUIDE';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chomp-guide-close';
    closeBtn.textContent = 'DONE';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.onClose();
    });
    header.append(title, closeBtn);

    const tabs = document.createElement('div');
    tabs.className = 'chomp-guide-tabs';
    const tabDefs: { id: GuideTabId; label: string }[] = [
      { id: 'basics', label: 'CONTROLS & GROWTH' },
      { id: 'powerups', label: 'POWERUPS & CLAMS' },
      { id: 'hazards', label: 'HAZARDS & STATUS' },
      { id: 'modes', label: 'MODES & BOSSES' },
    ];
    for (const def of tabDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chomp-guide-tab' + (def.id === this.activeTab ? ' active' : '');
      btn.textContent = def.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeTab = def.id;
        this.renderTab();
      });
      this.tabButtons.set(def.id, btn);
      tabs.appendChild(btn);
    }

    this.contentEl = document.createElement('div');
    this.contentEl.className = 'chomp-guide-body';

    modal.append(header, tabs, this.contentEl);
    this.root.appendChild(modal);

    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === this.root) {
        this.close();
        this.onClose();
      }
    });

    document.body.appendChild(this.root);
    this.renderTab();
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public open(): void {
    this.visible = true;
    this.root.classList.add('open');
    this.renderTab();
  }

  public close(): void {
    this.visible = false;
    this.root.classList.remove('open');
  }

  private renderTab(): void {
    for (const [id, btn] of this.tabButtons.entries()) {
      btn.classList.toggle('active', id === this.activeTab);
    }
    const section = GUIDE_SECTIONS[this.activeTab];
    this.contentEl.innerHTML = '';

    const intro = document.createElement('div');
    intro.className = 'chomp-guide-intro';
    intro.textContent = section.intro;
    this.contentEl.appendChild(intro);

    const grid = document.createElement('div');
    grid.className = 'chomp-guide-grid';

    for (const item of section.cards) {
      const card = document.createElement('div');
      card.className = 'chomp-guide-card';

      const top = document.createElement('div');
      top.className = 'chomp-guide-card-top';

      const icon = document.createElement('div');
      icon.className = 'chomp-guide-icon';
      icon.textContent = item.icon;

      const badge = document.createElement('span');
      badge.className = 'chomp-guide-badge';
      badge.style.background = item.badgeColor;
      badge.textContent = item.badge;

      top.append(icon, badge);

      const h = document.createElement('div');
      h.className = 'chomp-guide-card-title';
      h.textContent = item.title;

      const p = document.createElement('div');
      p.className = 'chomp-guide-card-text';
      p.textContent = item.body;

      card.append(top, h, p);
      grid.appendChild(card);
    }

    this.contentEl.appendChild(grid);
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
