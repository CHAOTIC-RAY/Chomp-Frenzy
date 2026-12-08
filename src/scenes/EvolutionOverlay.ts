import { getShopItem } from '../config';
import {
  canUnlockEvolution,
  computeEvolutionBonuses,
  EVOLUTION_NODES,
  EVOLUTION_ROOT_ID,
  getEvolutionNode,
} from '../evolutionTree';
import { paintIntegratedSkinFrame } from '../playerSkinPainter';
import { EvolutionBranch, EvolutionNodeConfig, SaveData } from '../types';

export interface EvolutionCallbacks {
  onClose: () => void;
  onUnlockNode: (node: EvolutionNodeConfig) => boolean;
  onSelectForm: (formId: string) => void;
}

const WHITE_PEARL_SVG = `
  <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true" style="display:block;flex-shrink:0;">
    <defs>
      <radialGradient id="wpGrad" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="55%" stop-color="#EAF9FF"/>
        <stop offset="100%" stop-color="#B5E3F5"/>
      </radialGradient>
    </defs>
    <circle cx="14" cy="14" r="11" fill="url(#wpGrad)" stroke="#2E1608" stroke-width="2.8"/>
    <ellipse cx="10.5" cy="10" rx="3.4" ry="2.2" transform="rotate(-25 10.5 10)" fill="#FFFFFF" opacity="0.95"/>
    <circle cx="17.5" cy="17.5" r="1.7" fill="#FFFFFF" opacity="0.7"/>
  </svg>
`;

const BRANCH_LABELS: Record<EvolutionBranch, { label: string; color: string }> = {
  root: { label: 'ORIGIN', color: '#4EE1FF' },
  agility: { label: 'AGILITY', color: '#3FE2FF' },
  chomp: { label: 'CHOMP', color: '#FF9E3D' },
  survival: { label: 'SURVIVAL', color: '#6BFF8A' },
};

export class EvolutionOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private pearlCountEl: HTMLSpanElement;
  private summaryBarEl: HTMLDivElement;
  private laneTags = new Map<EvolutionBranch, HTMLDivElement>();
  private treeSvg: SVGSVGElement;
  private nodesLayer: HTMLDivElement;
  private previewCanvas: HTMLCanvasElement;
  private detailBranchEl: HTMLSpanElement;
  private detailNameEl: HTMLDivElement;
  private detailPerkEl: HTMLDivElement;
  private detailDescEl: HTMLDivElement;
  private detailPrereqEl: HTMLDivElement;
  private detailActionBtn: HTMLButtonElement;
  private detailHintEl: HTMLDivElement;
  private nodeButtons = new Map<string, HTMLButtonElement>();

  private save: SaveData;
  private callbacks: EvolutionCallbacks;
  private visible = false;
  private selectedNodeId = 'evo_fins_1';
  private fishImg: HTMLImageElement;

  constructor(initialSave: SaveData, callbacks: EvolutionCallbacks) {
    this.save = initialSave;
    this.callbacks = callbacks;

    this.fishImg = new Image();
    this.fishImg.src = 'assets/sprites/player_fish.png';
    this.fishImg.onload = () => this.renderPreview();

    this.styleEl = document.createElement('style');
    this.styleEl.textContent = `
      .chomp-evo-backdrop {
        position: fixed;
        inset: 0;
        z-index: 920;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(4, 22, 42, 0.76);
        padding: 12px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-evo-backdrop.open {
        display: flex;
      }
      .chomp-evo-modal {
        width: min(940px, 100%);
        max-height: min(650px, 95dvh);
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
      .chomp-evo-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 16px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        flex-wrap: wrap;
      }
      .chomp-evo-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(20px, 3.6vw, 31px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
      }
      .chomp-evo-header-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .chomp-evo-pearl-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 13px;
        background: #3d210f;
        border: 3px solid #2e1608;
        border-radius: 999px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 20px;
        color: #FFFFFF;
        box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.16);
      }
      .chomp-evo-pearl-sub {
        font-size: 11px;
        color: #B8F2FF;
        letter-spacing: 0.4px;
      }
      .chomp-evo-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 19px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 6px 15px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-evo-close:hover { transform: scale(1.05); }
      .chomp-evo-close:active { transform: translateY(2px) scale(0.97); }

      .chomp-evo-summary-bar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 7px 14px;
        background: rgba(34, 16, 6, 0.48);
        border-bottom: 3px solid #2e1608;
      }
      .chomp-evo-stat-chip {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11.5px;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(11, 35, 64, 0.88);
        border: 2px solid rgba(155, 249, 255, 0.34);
        color: #d8f8ff;
        letter-spacing: 0.3px;
      }
      .chomp-evo-stat-chip.highlight {
        background: #3d210f;
        border-color: #FFE65C;
        color: #FFE65C;
      }
      @keyframes chompEvoFlow {
        from { stroke-dashoffset: 48; }
        to { stroke-dashoffset: 0; }
      }
      .chomp-evo-flow-line {
        animation: chompEvoFlow 1.4s linear infinite;
      }

      .chomp-evo-body {
        display: grid;
        grid-template-columns: 1fr 278px;
        gap: 12px;
        padding: 12px 14px;
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }

      .chomp-evo-tree-wrap {
        position: relative;
        background:
          radial-gradient(circle at 22% 18%, rgba(112, 232, 255, 0.24) 0%, transparent 45%),
          radial-gradient(circle at 82% 80%, rgba(168, 118, 255, 0.22) 0%, transparent 48%),
          linear-gradient(180deg, #105e8d 0%, #09355c 52%, #06213d 100%);
        border: 4px solid #2e1608;
        border-radius: 18px;
        box-shadow: inset 0 5px 16px rgba(0, 0, 0, 0.42);
        overflow: hidden;
        min-height: 360px;
      }
      .chomp-evo-lane-tag {
        position: absolute;
        left: 10px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        letter-spacing: 0.7px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(6, 28, 52, 0.78);
        border: 2px solid rgba(255, 255, 255, 0.22);
        pointer-events: none;
        z-index: 2;
      }
      .chomp-evo-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
      }
      .chomp-evo-nodes {
        position: absolute;
        inset: 0;
        z-index: 3;
      }

      .chomp-evo-node {
        position: absolute;
        transform: translate(-50%, -50%);
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 112px;
        outline: none;
        transition: transform 0.14s ease;
      }
      .chomp-evo-node:hover {
        transform: translate(-50%, -50%) scale(1.07);
        z-index: 8;
      }
      .chomp-evo-node-orb {
        position: relative;
        width: 54px;
        height: 54px;
        border-radius: 50%;
        border: 4px solid #2e1608;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'LilitaOne', sans-serif;
        font-size: 24px;
        color: #FFFFFF;
        text-shadow: 0 2px 0 #0B2340;
        box-shadow: 0 5px 0 #1b0c04, inset 0 4px 0 rgba(255, 255, 255, 0.35);
        background: #234766;
        transition: box-shadow 0.15s ease, filter 0.15s ease;
      }
      .chomp-evo-node.is-form .chomp-evo-node-orb {
        width: 62px;
        height: 62px;
        border-radius: 18px;
        font-size: 27px;
      }
      .chomp-evo-node.state-unlocked .chomp-evo-node-orb {
        box-shadow: 0 0 14px var(--node-accent), 0 5px 0 #1b0c04, inset 0 4px 0 rgba(255, 255, 255, 0.45);
      }
      .chomp-evo-node.state-available .chomp-evo-node-orb {
        animation: chompEvoPulse 1.5s infinite ease-in-out;
      }
      .chomp-evo-node.state-locked .chomp-evo-node-orb {
        background: #1b344d !important;
        color: #82a4bf;
        filter: saturate(0.4);
      }
      .chomp-evo-node.selected .chomp-evo-node-orb {
        outline: 4px solid #FFE65C;
        outline-offset: 2px;
      }
      @keyframes chompEvoPulse {
        0%, 100% { box-shadow: 0 0 6px #FFE65C, 0 5px 0 #1b0c04; }
        50% { box-shadow: 0 0 20px #FFE65C, 0 5px 0 #1b0c04; }
      }

      .chomp-evo-badge {
        position: absolute;
        top: -8px;
        right: -10px;
        min-width: 26px;
        height: 22px;
        padding: 0 6px;
        border-radius: 999px;
        border: 2.5px solid #2e1608;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        box-shadow: 0 2px 0 #1b0c04;
      }
      .chomp-evo-badge.cost {
        background: #fff9eb;
        color: #2e1608;
      }
      .chomp-evo-badge.owned {
        background: #39d966;
        color: #0b2340;
      }
      .chomp-evo-badge.active {
        background: #FFE047;
        color: #2e1608;
      }
      .chomp-evo-badge.locked {
        background: #48647d;
        color: #d6e9f8;
      }

      .chomp-evo-node-label {
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        line-height: 1.15;
        color: #FFF9EB;
        text-align: center;
        background: rgba(11, 35, 64, 0.86);
        border: 2px solid #2e1608;
        border-radius: 8px;
        padding: 2px 6px;
        text-shadow: 0 1.5px 0 #0B2340;
        max-width: 112px;
        white-space: normal;
        overflow-wrap: break-word;
      }

      /* Right / Bottom Inspector Panel */
      .chomp-evo-inspector {
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 4px solid #2e1608;
        border-radius: 18px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        box-shadow: inset 0 2px 0 rgba(255, 224, 178, 0.24);
        overflow-y: auto;
      }
      .chomp-evo-preview-frame {
        background: radial-gradient(circle at 50% 45%, #1d7db5 0%, #0b3a63 88%);
        border: 3.5px solid #2e1608;
        border-radius: 14px;
        padding: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.35);
      }
      .chomp-evo-preview-canvas {
        width: 196px;
        height: 126px;
        display: block;
      }
      .chomp-evo-branch-pill {
        align-self: flex-start;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        padding: 3px 10px;
        border-radius: 999px;
        border: 2.5px solid #2e1608;
        color: #0b2340;
      }
      .chomp-evo-detail-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 21px;
        line-height: 1.12;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        overflow-wrap: break-word;
      }
      .chomp-evo-detail-perk {
        font-family: 'LilitaOne', sans-serif;
        font-size: 13.5px;
        color: #9BF9FF;
        background: rgba(11, 35, 64, 0.72);
        border: 2.5px solid #2e1608;
        border-radius: 10px;
        padding: 5px 9px;
        text-shadow: 0 1.5px 0 #0b2340;
        overflow-wrap: break-word;
      }
      .chomp-evo-detail-prereq {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11.5px;
        color: #ffd88a;
        letter-spacing: 0.3px;
      }
      .chomp-evo-detail-desc {
        font-size: 13px;
        line-height: 1.38;
        color: #FFF4E0;
        flex: 1;
        overflow-wrap: break-word;
      }
      .chomp-evo-action-btn {
        width: 100%;
        font-family: 'LilitaOne', sans-serif;
        font-size: 16px;
        padding: 10px 10px;
        border-radius: 12px;
        border: 3.5px solid #2e1608;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        box-shadow: 0 4px 0 #2e1608;
        color: #FFFFFF;
        text-shadow: 0 2px 0 #2e1608;
        text-align: center;
        line-height: 1.15;
        transition: transform 0.1s ease;
      }
      .chomp-evo-action-btn:hover:not(:disabled) { transform: scale(1.03); }
      .chomp-evo-action-btn:active:not(:disabled) { transform: translateY(2px) scale(0.98); }
      .chomp-evo-action-btn.unlock {
        background: linear-gradient(180deg, #4ce072 0%, #239945 100%);
      }
      .chomp-evo-action-btn.equip {
        background: linear-gradient(180deg, #44bce8 0%, #1c719e 100%);
      }
      .chomp-evo-action-btn.equipped {
        background: linear-gradient(180deg, #ffe047 0%, #e09c1a 100%);
        color: #2e1608;
        text-shadow: none;
        cursor: default;
      }
      .chomp-evo-action-btn.locked {
        background: #593925;
        color: #d6bfa9;
        cursor: not-allowed;
        opacity: 0.88;
      }
      .chomp-evo-tip {
        font-size: 11.5px;
        color: #f7dfc0;
        text-align: center;
        background: rgba(46, 22, 8, 0.34);
        border-radius: 10px;
        padding: 6px 8px;
        line-height: 1.3;
        overflow-wrap: break-word;
      }

      /* Mobile / Portrait / Narrow Responsive Layout */
      @media (max-width: 720px) {
        .chomp-evo-backdrop {
          padding: 8px;
        }
        .chomp-evo-modal {
          max-height: 95dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-evo-header {
          padding: 8px 12px;
          gap: 6px;
        }
        .chomp-evo-title {
          font-size: 20px;
        }
        .chomp-evo-pearl-pill {
          font-size: 16px;
          padding: 4px 10px;
        }
        .chomp-evo-close {
          font-size: 16px;
          padding: 5px 12px;
        }
        .chomp-evo-body {
          grid-template-columns: 1fr;
          grid-template-rows: minmax(220px, 1fr) auto;
          gap: 8px;
          padding: 8px 10px;
        }
        .chomp-evo-tree-wrap {
          min-height: 220px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .chomp-evo-svg, .chomp-evo-nodes {
          min-width: 520px;
        }
        .chomp-evo-node {
          width: 88px;
        }
        .chomp-evo-node-orb {
          width: 44px;
          height: 44px;
          font-size: 19px;
        }
        .chomp-evo-node.is-form .chomp-evo-node-orb {
          width: 50px;
          height: 50px;
          font-size: 21px;
        }
        .chomp-evo-node-label {
          font-size: 10.5px;
          max-width: 86px;
        }
        .chomp-evo-inspector {
          padding: 9px 10px;
          gap: 5px;
          max-height: 42dvh;
        }
        .chomp-evo-preview-frame {
          display: none;
        }
        .chomp-evo-detail-name {
          font-size: 17px;
        }
        .chomp-evo-detail-desc {
          font-size: 12px;
        }
        .chomp-evo-tip {
          display: none;
        }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-evo-backdrop {
          padding: 6px;
        }
        .chomp-evo-modal {
          max-height: 96dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-evo-header {
          padding: 6px 12px;
        }
        .chomp-evo-title {
          font-size: 19px;
        }
        .chomp-evo-pearl-pill {
          font-size: 15px;
          padding: 3px 10px;
        }
        .chomp-evo-close {
          font-size: 15px;
          padding: 4px 12px;
        }
        .chomp-evo-body {
          grid-template-columns: 1fr 224px;
          grid-template-rows: 1fr;
          gap: 8px;
          padding: 8px 10px;
        }
        .chomp-evo-tree-wrap {
          min-height: 0;
          overflow-x: auto;
        }
        .chomp-evo-node {
          width: 86px;
        }
        .chomp-evo-node-orb {
          width: 42px;
          height: 42px;
          font-size: 18px;
        }
        .chomp-evo-node.is-form .chomp-evo-node-orb {
          width: 48px;
          height: 48px;
          font-size: 20px;
        }
        .chomp-evo-node-label {
          font-size: 10px;
          max-width: 84px;
        }
        .chomp-evo-inspector {
          padding: 8px;
          gap: 5px;
          max-height: none;
        }
        .chomp-evo-preview-frame {
          display: none;
        }
        .chomp-evo-detail-name {
          font-size: 16px;
        }
        .chomp-evo-detail-perk {
          font-size: 12px;
        }
        .chomp-evo-detail-desc {
          font-size: 11.5px;
        }
        .chomp-evo-action-btn {
          padding: 7px 8px;
          font-size: 14px;
        }
        .chomp-evo-tip {
          display: none;
        }
      }
    `;
    document.head.appendChild(this.styleEl);

    this.root = document.createElement('div');
    this.root.className = 'chomp-evo-backdrop';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Fish Evolution Tree');

    const modal = document.createElement('div');
    modal.className = 'chomp-evo-modal';

    // Header
    const header = document.createElement('div');
    header.className = 'chomp-evo-header';

    const title = document.createElement('div');
    title.className = 'chomp-evo-title';
    title.textContent = 'FISH EVOLUTION TREE';

    const headerRight = document.createElement('div');
    headerRight.className = 'chomp-evo-header-right';

    const pearlPill = document.createElement('div');
    pearlPill.className = 'chomp-evo-pearl-pill';
    pearlPill.innerHTML = WHITE_PEARL_SVG;
    this.pearlCountEl = document.createElement('span');
    this.pearlCountEl.textContent = `${initialSave.growthPearls ?? 0}`;
    const pearlSub = document.createElement('span');
    pearlSub.className = 'chomp-evo-pearl-sub';
    pearlSub.textContent = 'GROWTH';
    pearlPill.append(this.pearlCountEl, pearlSub);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chomp-evo-close';
    closeBtn.textContent = 'DONE';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onClose();
    });

    headerRight.append(pearlPill, closeBtn);
    header.append(title, headerRight);

    // Active Build Summary Bar
    this.summaryBarEl = document.createElement('div');
    this.summaryBarEl.className = 'chomp-evo-summary-bar';

    // Body
    const body = document.createElement('div');
    body.className = 'chomp-evo-body';

    // Tree Graph Canvas
    const treeWrap = document.createElement('div');
    treeWrap.className = 'chomp-evo-tree-wrap';

    const laneDefs: { branch: EvolutionBranch; text: string; top: string; color: string }[] = [
      { branch: 'agility', text: 'AGILITY BRANCH', top: '3%', color: '#6CF8FF' },
      { branch: 'chomp', text: 'CHOMP BRANCH', top: '35%', color: '#FFE047' },
      { branch: 'survival', text: 'SURVIVAL BRANCH', top: '67%', color: '#6BFF8A' },
    ];
    for (const lane of laneDefs) {
      const tag = document.createElement('div');
      tag.className = 'chomp-evo-lane-tag';
      tag.textContent = lane.text;
      tag.style.top = lane.top;
      tag.style.left = '27%';
      tag.style.color = lane.color;
      this.laneTags.set(lane.branch, tag);
      treeWrap.appendChild(tag);
    }

    this.treeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.treeSvg.setAttribute('viewBox', '0 0 1000 500');
    this.treeSvg.setAttribute('preserveAspectRatio', 'none');
    this.treeSvg.classList.add('chomp-evo-svg');

    this.nodesLayer = document.createElement('div');
    this.nodesLayer.className = 'chomp-evo-nodes';

    treeWrap.append(this.treeSvg, this.nodesLayer);

    // Build Node Buttons
    for (const node of EVOLUTION_NODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chomp-evo-node' + (node.isForm ? ' is-form' : '');
      btn.style.left = `${node.posX * 100}%`;
      btn.style.top = `${node.posY * 100}%`;
      btn.style.setProperty('--node-accent', node.accentColor);
      btn.dataset.nodeId = node.id;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectedNodeId = node.id;
        this.refreshUI();
      });
      this.nodeButtons.set(node.id, btn);
      this.nodesLayer.appendChild(btn);
    }

    // Inspector Panel
    const inspector = document.createElement('div');
    inspector.className = 'chomp-evo-inspector';

    const previewFrame = document.createElement('div');
    previewFrame.className = 'chomp-evo-preview-frame';
    this.previewCanvas = document.createElement('canvas');
    this.previewCanvas.width = 240;
    this.previewCanvas.height = 152;
    this.previewCanvas.className = 'chomp-evo-preview-canvas';
    previewFrame.appendChild(this.previewCanvas);

    this.detailBranchEl = document.createElement('span');
    this.detailBranchEl.className = 'chomp-evo-branch-pill';

    this.detailNameEl = document.createElement('div');
    this.detailNameEl.className = 'chomp-evo-detail-name';

    this.detailPerkEl = document.createElement('div');
    this.detailPerkEl.className = 'chomp-evo-detail-perk';

    this.detailPrereqEl = document.createElement('div');
    this.detailPrereqEl.className = 'chomp-evo-detail-prereq';

    this.detailDescEl = document.createElement('div');
    this.detailDescEl.className = 'chomp-evo-detail-desc';

    this.detailActionBtn = document.createElement('button');
    this.detailActionBtn.type = 'button';
    this.detailActionBtn.className = 'chomp-evo-action-btn';
    this.detailActionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const node = getEvolutionNode(this.selectedNodeId);
      if (!node) return;
      const unlocked = this.save.unlockedEvolutions.includes(node.id);
      if (unlocked && node.isForm) {
        this.callbacks.onSelectForm(node.id);
        this.refreshUI();
      } else if (!unlocked && canUnlockEvolution(node.id, this.save.unlockedEvolutions, this.save.growthPearls)) {
        if (this.callbacks.onUnlockNode(node)) {
          this.refreshUI();
        }
      }
    });

    this.detailHintEl = document.createElement('div');
    this.detailHintEl.className = 'chomp-evo-tip';
    this.detailHintEl.textContent =
      'Collect White Growth Pearls from open Seabed Clams or Daily Challenges to evolve!';

    inspector.append(
      previewFrame,
      this.detailBranchEl,
      this.detailNameEl,
      this.detailPerkEl,
      this.detailPrereqEl,
      this.detailDescEl,
      this.detailActionBtn,
      this.detailHintEl
    );

    body.append(treeWrap, inspector);
    modal.append(header, this.summaryBarEl, body);
    this.root.appendChild(modal);

    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === this.root) {
        this.close();
        this.callbacks.onClose();
      }
    });

    document.body.appendChild(this.root);
    this.refreshUI();
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public open(save: SaveData): void {
    this.save = save;
    this.visible = true;
    this.root.classList.add('open');
    // Auto-select first unlockable node if current selection is already unlocked non-form
    const current = getEvolutionNode(this.selectedNodeId);
    if (!current) {
      this.selectedNodeId = EVOLUTION_ROOT_ID;
    }
    this.refreshUI();
  }

  public close(): void {
    this.visible = false;
    this.root.classList.remove('open');
  }

  public updateSave(save: SaveData): void {
    this.save = save;
    if (this.visible) {
      this.refreshUI();
    }
  }

  private refreshUI(): void {
    const unlockedList = this.save.unlockedEvolutions ?? [EVOLUTION_ROOT_ID];
    const unlockedSet = new Set(unlockedList);
    const growthPearls = this.save.growthPearls ?? 0;
    const activeForm = this.save.activeEvolutionForm ?? EVOLUTION_ROOT_ID;

    this.pearlCountEl.textContent = `${growthPearls}`;

    // 0. Active Build Summary Strip
    const bonuses = computeEvolutionBonuses(unlockedList);
    const spdPct = Math.round((bonuses.swimSpeedMult - 1) * 100);
    const bitePct = Math.round((bonuses.chompRadiusMult - 1) * 100);
    const dashCdPct = Math.round((1 - bonuses.dashCooldownMult) * 100);
    const activeFormNode = getEvolutionNode(activeForm);
    this.summaryBarEl.innerHTML = `
      <span class="chomp-evo-stat-chip highlight">EVOLVED: ${unlockedSet.size}/${EVOLUTION_NODES.length}</span>
      <span class="chomp-evo-stat-chip">FORM: ${(activeFormNode?.formLabel ?? 'Classic Cadet').toUpperCase()}</span>
      <span class="chomp-evo-stat-chip">SWIM +${spdPct}%</span>
      <span class="chomp-evo-stat-chip">BITE +${bitePct}%</span>
      <span class="chomp-evo-stat-chip">DASH CD -${dashCdPct}%</span>
      <span class="chomp-evo-stat-chip">MAX HEARTS: ${3 + bonuses.bonusMaxLives}</span>
      ${bonuses.startWithShield ? '<span class="chomp-evo-stat-chip highlight">START SHIELD</span>' : ''}
    `;

    // Update per-branch progress badges
    for (const branch of ['agility', 'chomp', 'survival'] as EvolutionBranch[]) {
      const tag = this.laneTags.get(branch);
      if (!tag) continue;
      const branchNodes = EVOLUTION_NODES.filter((n) => n.branch === branch);
      const count = branchNodes.filter((n) => unlockedSet.has(n.id)).length;
      tag.textContent = `${BRANCH_LABELS[branch].label} BRANCH • ${count}/${branchNodes.length}`;
    }

    // 1. Draw SVG connecting branch curves + horizontal lane dividers
    this.treeSvg.innerHTML = '';
    for (const divY of [172, 328]) {
      const divider = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      divider.setAttribute('x1', '220');
      divider.setAttribute('y1', String(divY));
      divider.setAttribute('x2', '980');
      divider.setAttribute('y2', String(divY));
      divider.setAttribute('stroke', 'rgba(155, 249, 255, 0.12)');
      divider.setAttribute('stroke-width', '2');
      divider.setAttribute('stroke-dasharray', '10 10');
      this.treeSvg.appendChild(divider);
    }

    for (const node of EVOLUTION_NODES) {
      if (!node.prereqId) continue;
      const parent = getEvolutionNode(node.prereqId);
      if (!parent) continue;

      const x1 = parent.posX * 1000;
      const y1 = parent.posY * 500;
      const x2 = node.posX * 1000;
      const y2 = node.posY * 500;
      const midX = (x1 + x2) * 0.5;
      const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

      const isUnlocked = unlockedSet.has(node.id);
      const isAvail = !isUnlocked && unlockedSet.has(parent.id);

      // Soft outer glow for unlocked paths
      if (isUnlocked) {
        const glowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        glowPath.setAttribute('d', d);
        glowPath.setAttribute('fill', 'none');
        glowPath.setAttribute('stroke', node.accentColor);
        glowPath.setAttribute('stroke-width', '18');
        glowPath.setAttribute('stroke-linecap', 'round');
        glowPath.setAttribute('opacity', '0.24');
        this.treeSvg.appendChild(glowPath);
      }

      // Dark wood/navy outline under-stroke
      const bgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      bgPath.setAttribute('d', d);
      bgPath.setAttribute('fill', 'none');
      bgPath.setAttribute('stroke', '#0B2340');
      bgPath.setAttribute('stroke-width', isUnlocked ? '14' : '11');
      bgPath.setAttribute('stroke-linecap', 'round');
      bgPath.setAttribute('opacity', isUnlocked ? '0.95' : '0.65');
      this.treeSvg.appendChild(bgPath);

      // Main colored branch line
      const fgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      fgPath.setAttribute('d', d);
      fgPath.setAttribute('fill', 'none');
      fgPath.setAttribute('stroke', isUnlocked ? node.accentColor : isAvail ? '#FFE65C' : '#416380');
      fgPath.setAttribute('stroke-width', isUnlocked ? '7' : '5');
      fgPath.setAttribute('stroke-linecap', 'round');
      if (!isUnlocked) {
        fgPath.setAttribute('stroke-dasharray', isAvail ? '14 10' : '8 10');
        if (isAvail) {
          fgPath.classList.add('chomp-evo-flow-line');
        }
      }
      fgPath.setAttribute('opacity', isUnlocked ? '1' : isAvail ? '0.92' : '0.45');
      this.treeSvg.appendChild(fgPath);
    }

    // 2. Update Node Buttons
    for (const node of EVOLUTION_NODES) {
      const btn = this.nodeButtons.get(node.id);
      if (!btn) continue;

      const isUnlocked = unlockedSet.has(node.id);
      const prereqMet = !node.prereqId || unlockedSet.has(node.prereqId);
      const canBuy = !isUnlocked && prereqMet && growthPearls >= node.cost;
      const isActiveForm = node.isForm && activeForm === node.id;

      btn.classList.toggle('state-unlocked', isUnlocked);
      btn.classList.toggle('state-available', canBuy);
      btn.classList.toggle('state-locked', !isUnlocked && !prereqMet);
      btn.classList.toggle('selected', node.id === this.selectedNodeId);

      const orbBg = isUnlocked
        ? `linear-gradient(180deg, ${node.accentColor} 0%, #195e85 100%)`
        : prereqMet
          ? `linear-gradient(180deg, #2d6f9e 0%, #143f63 100%)`
          : '#1b344d';

      let badgeHtml = '';
      if (isActiveForm) {
        badgeHtml = `<span class="chomp-evo-badge active">★ ON</span>`;
      } else if (isUnlocked) {
        badgeHtml = `<span class="chomp-evo-badge owned">✓</span>`;
      } else if (prereqMet) {
        badgeHtml = `<span class="chomp-evo-badge cost"><span style="width:9px;height:9px;border-radius:50%;background:#fff;border:2px solid #2e1608;display:inline-block;"></span>${node.cost}</span>`;
      } else {
        badgeHtml = `<span class="chomp-evo-badge locked">🔒${node.cost}</span>`;
      }

      btn.innerHTML = `
        <div class="chomp-evo-node-orb" style="background:${orbBg};">
          <span>${node.iconSymbol}</span>
          ${badgeHtml}
        </div>
        <div class="chomp-evo-node-label">${node.name}</div>
      `;
    }

    // 3. Update Inspector Panel
    const sel = getEvolutionNode(this.selectedNodeId) ?? EVOLUTION_NODES[0];
    const isUnlocked = unlockedSet.has(sel.id);
    const prereqMet = !sel.prereqId || unlockedSet.has(sel.prereqId);
    const canBuy = !isUnlocked && prereqMet && growthPearls >= sel.cost;
    const isActiveForm = sel.isForm && activeForm === sel.id;
    const branchMeta = BRANCH_LABELS[sel.branch];
    const parentNode = sel.prereqId ? getEvolutionNode(sel.prereqId) : undefined;

    this.detailBranchEl.textContent = sel.isForm
      ? `${branchMeta.label} • EVOLVED FORM`
      : `${branchMeta.label} • TIER ${sel.tier}`;
    this.detailBranchEl.style.background = sel.accentColor;

    this.detailNameEl.textContent = sel.name;
    this.detailPerkEl.textContent = `PERK: ${sel.shortPerk}`;
    this.detailPrereqEl.textContent = parentNode
      ? prereqMet
        ? `✓ REQUIRES: ${parentNode.name.toUpperCase()}`
        : `🔒 REQUIRES: ${parentNode.name.toUpperCase()}`
      : '★ STARTING ORIGIN NODE';
    this.detailDescEl.textContent = sel.description;

    this.detailActionBtn.className = 'chomp-evo-action-btn';
    if (isActiveForm) {
      this.detailActionBtn.classList.add('equipped');
      this.detailActionBtn.textContent = '★ ACTIVE FORM';
      this.detailActionBtn.disabled = true;
    } else if (isUnlocked && sel.isForm) {
      this.detailActionBtn.classList.add('equip');
      this.detailActionBtn.textContent = 'EQUIP EVOLVED FORM';
      this.detailActionBtn.disabled = false;
    } else if (isUnlocked) {
      this.detailActionBtn.classList.add('equipped');
      this.detailActionBtn.textContent = '✓ PERK UNLOCKED';
      this.detailActionBtn.disabled = true;
    } else if (canBuy) {
      this.detailActionBtn.classList.add('unlock');
      this.detailActionBtn.innerHTML = `EVOLVE ${WHITE_PEARL_SVG} ${sel.cost}`;
      this.detailActionBtn.disabled = false;
    } else if (prereqMet) {
      this.detailActionBtn.classList.add('locked');
      this.detailActionBtn.innerHTML = `NEED ${WHITE_PEARL_SVG} ${sel.cost}`;
      this.detailActionBtn.disabled = true;
    } else {
      this.detailActionBtn.classList.add('locked');
      this.detailActionBtn.textContent = parentNode
        ? `UNLOCK ${parentNode.name.toUpperCase()} FIRST`
        : 'LOCKED';
      this.detailActionBtn.disabled = true;
    }

    this.renderPreview();
  }

  private renderPreview(): void {
    const ctx = this.previewCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.previewCanvas.width;
    const h = this.previewCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const sel = getEvolutionNode(this.selectedNodeId) ?? EVOLUTION_NODES[0];
    const previewFormId = sel.isForm ? sel.id : this.save.activeEvolutionForm ?? EVOLUTION_ROOT_ID;

    // Form aura glow behind Finny
    const cx = w * 0.52;
    const cy = h * 0.54;
    if (previewFormId === 'evo_form_zephyr') {
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 68);
      grad.addColorStop(0, 'rgba(108, 248, 255, 0.58)');
      grad.addColorStop(1, 'rgba(108, 248, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.fill();

      // Speed streak lines
      ctx.strokeStyle = 'rgba(108, 248, 255, 0.78)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const [x1, y1, len] of [
        [22, 46, 40],
        [14, 76, 48],
        [28, 106, 36],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + len, y1);
        ctx.stroke();
      }
    } else if (previewFormId === 'evo_form_titan') {
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 70);
      grad.addColorStop(0, 'rgba(255, 224, 71, 0.52)');
      grad.addColorStop(0.6, 'rgba(255, 112, 74, 0.25)');
      grad.addColorStop(1, 'rgba(255, 112, 74, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.fill();
    } else if (previewFormId === 'evo_form_lumina') {
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 72);
      grad.addColorStop(0, 'rgba(208, 148, 255, 0.58)');
      grad.addColorStop(0.6, 'rgba(107, 255, 234, 0.24)');
      grad.addColorStop(1, 'rgba(107, 255, 234, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 72, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting bioluminescent pearl motes
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const mx = cx + Math.cos(a) * 58;
        const my = cy + Math.sin(a) * 44;
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#7CF8FF';
        ctx.beginPath();
        ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Evolved Form Dorsal Crest behind Finny (with gradient membrane & fin rays)
    if (previewFormId === 'evo_form_zephyr') {
      const cg = ctx.createLinearGradient(cx, cy - 66, cx, cy - 18);
      cg.addColorStop(0, '#B8FCFF');
      cg.addColorStop(0.55, '#5BF4FF');
      cg.addColorStop(1, '#1A9FD9');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#101C3A';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 26);
      ctx.quadraticCurveTo(cx - 10, cy - 66, cx + 22, cy - 30);
      ctx.lineTo(cx - 4, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 28, 58, 0.35)';
      ctx.lineWidth = 1.6;
      for (const ox of [-12, -2, 8]) {
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy - 22);
        ctx.quadraticCurveTo(cx + ox - 4, cy - 38, cx + ox - 8, cy - 48);
        ctx.stroke();
      }
    } else if (previewFormId === 'evo_form_titan') {
      const cg = ctx.createLinearGradient(cx, cy - 56, cx, cy - 22);
      cg.addColorStop(0, '#FFF6A8');
      cg.addColorStop(0.55, '#FFE047');
      cg.addColorStop(1, '#E07A1A');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#101C3A';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy - 22);
      ctx.lineTo(cx - 18, cy - 52);
      ctx.lineTo(cx - 4, cy - 30);
      ctx.lineTo(cx + 8, cy - 56);
      ctx.lineTo(cx + 22, cy - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (previewFormId === 'evo_form_lumina') {
      ctx.strokeStyle = '#E5C4FF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx + 4, cy - 44, 24, 8, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw Finny sprite using the same upgraded integrated skin painter as Shop & gameplay
    if (this.fishImg.complete && this.fishImg.naturalWidth > 0) {
      const skin = getShopItem(this.save.equippedSkin);
      paintIntegratedSkinFrame(
        ctx,
        this.fishImg,
        0,
        0,
        this.fishImg.naturalWidth,
        this.fishImg.naturalHeight,
        cx - 72,
        cy - 72,
        144,
        144,
        skin?.skinPattern ?? 'cadet'
      );
    }
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
