import { ETHIC_AXIS, GESTALT_ID, WHEEL_SPOKES, build, candidate, check, creationOptions, entries, escape, ethicArt, ethicCost, iconImg, limits, name, pretty, } from './state.js';
import { button, plural, stageTitle } from './dom.js';
import { openNeeds } from './report.js';

export function ethicPips(used, total) {
  const count = Math.max(total, used);
  return `<span class="pips" title="${used} of ${total} ethic points used">${Array.from({length:count}, (_,i) => `<span class="pip ${i < used ? (i >= total ? 'over' : 'filled') : ''}"></span>`).join('')}</span>`;
}
export function wheelHTML() {
  const selectedSet = new Set(build.ethics);
  const {by: needs} = openNeeds();
  const neededBy = id => needs.has(id) ? `Needed by ${needs.get(id).map(pick => entries[pick].name).join(', ')}` : '';
  const maxEthics = limits.ethics;
  const minEthics = limits.minEthics ?? 0;
  const rangeText = minEthics < maxEthics ? `${minEthics} to ${maxEthics}` : `${maxEthics}`;
  const isGestalt = selectedSet.has(GESTALT_ID);
  const heldOn = axis => axis ? build.ethics.find(e => ETHIC_AXIS.get(e) === axis) : null;
  const itemName = id => entries[id]?.name || pretty(id);

  const cx = 174, cy = 174, rInner = 86, rOuter = 136;
  const polar = (angleDeg, radius) => {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
  };

  const spokeLines = [];
  for (let i = 0; i < 6; i++) {
    const [x1, y1] = polar(i * 30, rOuter + 14);
    const [x2, y2] = polar(i * 30 + 180, rOuter + 14);
    spokeLines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="1"/>`);
  }

  const activeRays = [];
  const nodes = [];
  for (const s of WHEEL_SPOKES) {
    for (const [tier, id, radius] of [['normal', s.normal, rInner], ['fanatic', s.fanatic, rOuter]]) {
      if (!entries[id]) continue;
      const [x, y] = polar(s.angle, radius);
      const sel = selectedSet.has(id);
      const cost = ethicCost(id);
      const held = heldOn(s.axis);
      const extra = cost - (held && !sel ? ethicCost(held) : 0);
      const canPick = sel || check.points + extra <= maxEthics;
      const need = neededBy(id);
      const note = `${itemName(id)} — ${plural(cost, 'ethic point')}${need ? `. ${need}` : ''}`;
      const unavailable = `Unavailable: would put you over ${maxEthics} points`;
      if (sel) {
        activeRays.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke-width="2" stroke-linecap="round"/>`);
      }
      nodes.push(`<button class="ethic-node ${tier==='fanatic'?'is-fanatic':''} ${need?'is-needed':''} ${sel?'is-selected':''} ${canPick?'':'is-unavailable is-dimmed'}"
        style="left:${(x/348*100).toFixed(2)}%;top:${(y/348*100).toFixed(2)}%"
        data-action="wheel-ethic" data-value="${id}"
        title="${escape(canPick ? note : `${note}. ${unavailable}`)}"
        aria-label="${escape(canPick ? note : `${note}. ${unavailable}`)}"
        aria-pressed="${sel}"${canPick ? '' : ' aria-disabled="true"'}>
        ${ethicArt(id)}
      </button>`);
    }
  }

  if (entries[GESTALT_ID]) {
    const sel = isGestalt;
    const cost = ethicCost(GESTALT_ID);
    const canPick = sel || check.points + cost <= maxEthics;
    const need = neededBy(GESTALT_ID);
    const note = `${itemName(GESTALT_ID)} — ${plural(cost, 'ethic point')}. Can share the wheel with a 1-point ethic${need ? `. ${need}` : ''}`;
    const unavailable = `Unavailable: would put you over ${maxEthics} points`;
    nodes.push(`<button class="ethic-node is-gestalt ${need?'is-needed':''} ${sel?'is-selected':''} ${canPick?'':'is-unavailable is-dimmed'}"
      style="left:50%;top:50%"
      data-action="wheel-ethic" data-value="${GESTALT_ID}"
      title="${escape(canPick ? note : `${note}. ${unavailable}`)}"
      aria-label="${escape(canPick ? note : `${note}. ${unavailable}`)}"
      aria-pressed="${sel}"${canPick ? '' : ' aria-disabled="true"'}>
      ${ethicArt(GESTALT_ID)}
    </button>`);
  }

  const authorities = creationOptions.filter(e => e.kind === 'authority');
  // Errors the build already has are not the candidate's fault.
  const known = new Set([...check.errors, check.ethicsText]);
  const authTiles = authorities.map(a => {
    const sel = build.authority === a.id;
    const reason = sel ? '' : candidate(a.id).blocking.find(text => !known.has(text)) || '';
    const need = neededBy(a.id);
    return `<button class="authority-tile ${need?'is-needed':''} ${sel?'is-selected':''} ${reason?'is-conflict':''}"
      data-action="wheel-authority" data-value="${a.id}"${need ? ` title="${escape(need)}"` : ''}
      aria-label="${name(a.id)}${reason ? ` — ${escape(reason)}` : ''}${need ? `. ${escape(need)}` : ''}" aria-pressed="${sel}">
      ${iconImg(a.id, true)}
      <span>${name(a.id)}</span>
    </button>`;
  }).join('');


  const legend = `Inner ring 1 point, outer ring (Fanatic) 2 points${entries[GESTALT_ID] ? `, centre ${ethicCost(GESTALT_ID)} points` : ''}.${needs.size ? ' A dashed line marks what your picks still need.' : ''}`;

  return `
    <p class="wheel-legend">${escape(legend)}</p>
    <div class="wheel-card ethics-step">
      <div class="wheel-header">
        <h3>Ethics</h3>
        <div class="wheel-points" title="${escape(`Spend ${rangeText} points`)}">
          ${ethicPips(check.points, maxEthics)}
          <span>${check.points} of ${maxEthics} point${maxEthics === 1 ? '' : 's'}</span>
          ${build.ethics.length ? button('clear-ethics', 'Reset', '', 'link') : ''}
        </div>
      </div>
      <div class="wheel-canvas">
        <svg class="wheel-svg" viewBox="0 0 348 348" aria-hidden="true">
          <circle cx="${cx}" cy="${cy}" r="${rOuter + 14}" fill="none" stroke-width="1" stroke-dasharray="3 5"/>
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke-width="1"/>
          <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke-width="1"/>
          <circle cx="${cx}" cy="${cy}" r="36" stroke-width="1"/>
          <g stroke-width=".8" opacity=".68">
            ${Array.from({length:120},(_,i)=>`<path transform="rotate(${i*3} 174 174)" d="M174 14v-${i%10===0?8:i%5===0?5:2}"/>`).join('')}
          </g>
          ${spokeLines.join('')}
          ${activeRays.join('')}
        </svg>
        ${nodes.join('')}
      </div>
    </div>

    <div class="authority-section ethics-authority">
      <div class="row">
        <h3>Authority</h3>
      </div>
      <div class="authority-grid">${authTiles}</div>
    </div>`;
}

export function head() { return stageTitle('Ethics &amp; authority', 'Pick your ethics, then an authority.'); }
export function body() { return wheelHTML(); }
