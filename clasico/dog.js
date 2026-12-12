// Bizcocho: un perrito color crema con una oreja marrón y una mancha en el ojo.
// Dibujado en SVG para poder vestirlo con capas.

const FUR = '#f6deb0';
const FUR_DARK = '#e7c48a';
const SPOT = '#8b5a2b';
const CREAM = '#fff4e0';

// Catálogo del armario: cada prenda es un grupo SVG.
const WARDROBE = {
  hat: {
    icon: '🎩',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'party', icon: '🥳', svg: `
        <g transform="rotate(-12 100 50)">
          <path d="M100 2 L78 54 L122 54 Z" fill="#ff5fa2"/>
          <path d="M92 20 L108 20 L111 28 L89 28 Z M85 37 L115 37 L118 45 L82 45 Z" fill="#ffe066"/>
          <circle cx="100" cy="4" r="7" fill="#7cc8ff"/>
        </g>` },
      { id: 'crown', icon: '👑', svg: `
        <path d="M70 54 L66 22 L84 38 L100 14 L116 38 L134 22 L130 54 Z" fill="#ffcc33" stroke="#e0a800" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="42" r="5" fill="#ff4f7b"/>
        <circle cx="82" cy="46" r="4" fill="#4fc3f7"/>
        <circle cx="118" cy="46" r="4" fill="#66d17a"/>` },
      { id: 'cap', icon: '🧢', svg: `
        <path d="M62 58 Q62 22 100 22 Q138 22 138 58 Z" fill="#3d8bfd"/>
        <path d="M120 54 Q150 50 166 60 Q150 66 120 62 Z" fill="#2563c9"/>
        <circle cx="100" cy="22" r="5" fill="#2563c9"/>
        <path d="M86 40 L100 30 L114 40" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` },
      { id: 'bow', icon: '🎀', svg: `
        <g transform="translate(76 48) rotate(-20)">
          <path d="M0 0 L-22 -14 Q-28 0 -22 14 Z" fill="#ff6fae"/>
          <path d="M0 0 L22 -14 Q28 0 22 14 Z" fill="#ff6fae"/>
          <circle r="7" fill="#ff3d8b"/>
        </g>` },
      { id: 'tophat', icon: '🎩', svg: `
        <rect x="76" y="6" width="48" height="44" rx="4" fill="#333"/>
        <rect x="64" y="46" width="72" height="10" rx="5" fill="#333"/>
        <rect x="76" y="36" width="48" height="8" fill="#e53950"/>` },
      { id: 'flower', icon: '🌼', svg: `
        <g transform="translate(124 52)">
          <circle cx="0" cy="-11" r="8" fill="#fff"/><circle cx="10" cy="-4" r="8" fill="#fff"/>
          <circle cx="7" cy="9" r="8" fill="#fff"/><circle cx="-7" cy="9" r="8" fill="#fff"/>
          <circle cx="-10" cy="-4" r="8" fill="#fff"/><circle r="7" fill="#ffc93c"/>
        </g>` },
    ],
  },
  glasses: {
    icon: '🕶️',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'sun', icon: '🕶️', svg: `
        <rect x="66" y="76" width="30" height="20" rx="8" fill="#222"/>
        <rect x="104" y="76" width="30" height="20" rx="8" fill="#222"/>
        <path d="M96 82 L104 82" stroke="#222" stroke-width="4"/>
        <path d="M71 80 L78 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M109 80 L116 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` },
      { id: 'heart', icon: '😍', svg: `
        <path d="M82 98 L68 84 Q62 72 74 70 Q80 70 82 76 Q84 70 90 70 Q102 72 96 84 Z" fill="#ff3d6e"/>
        <path d="M118 98 L104 84 Q98 72 110 70 Q116 70 118 76 Q120 70 126 70 Q138 72 132 84 Z" fill="#ff3d6e"/>
        <path d="M96 80 L104 80" stroke="#ff3d6e" stroke-width="4"/>` },
      { id: 'round', icon: '👓', svg: `
        <circle cx="82" cy="85" r="13" fill="#bfe6ff" fill-opacity=".35" stroke="#9b5de5" stroke-width="4"/>
        <circle cx="118" cy="85" r="13" fill="#bfe6ff" fill-opacity=".35" stroke="#9b5de5" stroke-width="4"/>
        <path d="M95 84 Q100 80 105 84" stroke="#9b5de5" stroke-width="4" fill="none"/>` },
      { id: 'star', icon: '⭐', svg: `
        <path d="M82 70 L86 80 L97 81 L89 88 L91 99 L82 93 L73 99 L75 88 L67 81 L78 80 Z" fill="#ffd23f" stroke="#f4a100" stroke-width="2"/>
        <path d="M118 70 L122 80 L133 81 L125 88 L127 99 L118 93 L109 99 L111 88 L103 81 L114 80 Z" fill="#ffd23f" stroke="#f4a100" stroke-width="2"/>` },
    ],
  },
  neck: {
    icon: '🎀',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'collar', icon: '🔴', svg: `
        <rect x="70" y="124" width="60" height="10" rx="5" fill="#e53950"/>
        <circle cx="100" cy="142" r="7" fill="#ffcc33" stroke="#e0a800" stroke-width="2"/>` },
      { id: 'bowtie', icon: '🦋', svg: `
        <path d="M100 132 L78 120 L78 144 Z" fill="#3d8bfd"/>
        <path d="M100 132 L122 120 L122 144 Z" fill="#3d8bfd"/>
        <circle cx="86" cy="128" r="2.5" fill="#fff"/><circle cx="84" cy="138" r="2.5" fill="#fff"/>
        <circle cx="114" cy="128" r="2.5" fill="#fff"/><circle cx="116" cy="138" r="2.5" fill="#fff"/>
        <circle cx="100" cy="132" r="6" fill="#2563c9"/>` },
      { id: 'scarf', icon: '🧣', svg: `
        <path d="M68 122 L132 122 L100 160 Z" fill="#29b6f6"/>
        <circle cx="88" cy="130" r="3" fill="#fff"/><circle cx="110" cy="132" r="3" fill="#fff"/>
        <circle cx="100" cy="146" r="3" fill="#fff"/>` },
      { id: 'flowers', icon: '🌸', svg: `
        <g fill="#ff8fc8"><circle cx="72" cy="126" r="7"/><circle cx="128" cy="126" r="7"/></g>
        <g fill="#ffd84a"><circle cx="86" cy="132" r="7"/><circle cx="114" cy="132" r="7"/></g>
        <g fill="#9be564"><circle cx="100" cy="135" r="7"/></g>
        <g fill="#fff"><circle cx="72" cy="126" r="2.5"/><circle cx="128" cy="126" r="2.5"/>
        <circle cx="86" cy="132" r="2.5"/><circle cx="114" cy="132" r="2.5"/><circle cx="100" cy="135" r="2.5"/></g>` },
    ],
  },
  body: {
    icon: '👕',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'stripes', icon: '👕', svg: (p) => `
        <g clip-path="url(#${p}-bodyclip)">
          <rect x="50" y="118" width="100" height="62" fill="#ff7a59"/>
          <rect x="50" y="132" width="100" height="8" fill="#fff"/>
          <rect x="50" y="150" width="100" height="8" fill="#fff"/>
          <rect x="50" y="168" width="100" height="8" fill="#fff"/>
        </g>` },
      { id: 'sweater', icon: '🧶', svg: (p) => `
        <g clip-path="url(#${p}-bodyclip)">
          <rect x="50" y="118" width="100" height="68" fill="#4caf50"/>
          <rect x="50" y="178" width="100" height="8" fill="#2e7d32"/>
        </g>
        <path d="M100 168 L88 156 Q82 146 91 144 Q97 144 100 150 Q103 144 109 144 Q118 146 112 156 Z" fill="#fff"/>` },
      { id: 'tutu', icon: '👗', svg: (p) => `
        <g clip-path="url(#${p}-bodyclip)">
          <rect x="50" y="118" width="100" height="56" fill="#ffb3d9"/>
        </g>
        <path d="M54 170 L64 192 L74 172 L84 194 L94 172 L104 194 L114 172 L124 194 L134 172 L146 190 L146 168 L54 168 Z" fill="#ff8fc8"/>
        <circle cx="100" cy="146" r="5" fill="#fff"/>` },
      { id: 'cape', icon: '🦸', back: true, svg: `
        <path d="M66 122 L134 122 L172 214 Q100 226 28 214 Z" fill="#e53950"/>
        <path d="M100 160 L106 176 L123 177 L110 188 L114 205 L100 196 L86 205 L90 188 L77 177 L94 176 Z" fill="#ffcc33"/>`,
        front: `<path d="M66 122 L134 122 L124 132 L76 132 Z" fill="#c62840"/>` },
    ],
  },
};

const SLOTS = ['hat', 'glasses', 'neck', 'body'];
let dogCounter = 0;

function accGroups(slot, prefix, layer) {
  return WARDROBE[slot].items.filter(it => it.svg).map(it => {
    let content;
    if (layer === 'back') { if (!it.back) return ''; content = it.svg; }
    else if (it.back) { content = it.front || ''; }
    else { content = typeof it.svg === 'function' ? it.svg(prefix) : it.svg; }
    return `<g class="acc" data-slot="${slot}" data-id="${it.id}" style="display:none">${content}</g>`;
  }).join('');
}

function dogSVG() {
  const p = 'dog' + (++dogCounter);
  return `
<svg class="dog-svg" viewBox="0 0 200 222" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="${p}-bodyclip"><ellipse cx="100" cy="162" rx="44" ry="42"/></clipPath></defs>
  ${accGroups('body', p, 'back')}
  <g class="tail"><path d="M134 180 Q172 178 168 138" stroke="${FUR}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="168" cy="138" r="7" fill="${SPOT}"/></g>
  <ellipse cx="100" cy="162" rx="44" ry="42" fill="${FUR}"/>
  <ellipse cx="100" cy="172" rx="26" ry="28" fill="${CREAM}"/>
  <ellipse cx="128" cy="146" rx="10" ry="8" fill="${SPOT}"/>
  ${accGroups('body', p)}
  <ellipse cx="80" cy="204" rx="15" ry="11" fill="${FUR}"/>
  <ellipse cx="120" cy="204" rx="15" ry="11" fill="${FUR}"/>
  <path d="M76 208 L76 214 M84 208 L84 214 M116 208 L116 214 M124 208 L124 214" stroke="${FUR_DARK}" stroke-width="2.5" stroke-linecap="round"/>
  ${accGroups('neck', p)}
  <g class="head">
    <circle cx="100" cy="90" r="42" fill="${FUR}"/>
    <ellipse cx="90" cy="58" rx="9" ry="6" fill="${SPOT}"/>
    <path d="M64 64 C40 56 30 100 42 126 C50 138 66 122 68 100 Z" fill="${SPOT}"/>
    <path d="M136 64 C160 56 170 100 158 126 C150 138 134 122 132 100 Z" fill="${FUR_DARK}"/>
    <ellipse cx="119" cy="84" rx="15" ry="13" fill="${SPOT}"/>
    <g class="eyes">
      <circle cx="82" cy="85" r="6.5" fill="#2b1d14"/><circle cx="84" cy="83" r="2.2" fill="#fff"/>
      <circle cx="118" cy="85" r="6.5" fill="#2b1d14"/><circle cx="120" cy="83" r="2.2" fill="#fff"/>
    </g>
    <circle cx="72" cy="102" r="6" fill="#ffa8a8" opacity=".7"/>
    <circle cx="128" cy="102" r="6" fill="#ffa8a8" opacity=".7"/>
    <ellipse cx="100" cy="107" rx="22" ry="15" fill="${CREAM}"/>
    <ellipse class="tongue" cx="100" cy="117" rx="6" ry="7" fill="#ff7b9c"/>
    <path d="M100 104 Q100 113 91 114 M100 104 Q100 113 109 114" stroke="#2b1d14" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="99" rx="8.5" ry="6" fill="#2b1d14"/>
    <ellipse cx="97" cy="97" rx="2.5" ry="1.5" fill="#fff" opacity=".6"/>
    ${accGroups('glasses', p)}
    ${accGroups('hat', p)}
  </g>
</svg>`;
}

function applyOutfit(root, outfit) {
  root.querySelectorAll('.acc').forEach(g => {
    g.style.display = outfit[g.dataset.slot] === g.dataset.id ? '' : 'none';
  });
}
