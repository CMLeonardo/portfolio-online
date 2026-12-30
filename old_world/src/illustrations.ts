/**
 * Ilustrações vetoriais originais (SVG inline) do Mundo do Cesar, estilo aconchegante:
 * formas arredondadas, contorno marrom-escuro e cores quentes.
 */

const O = '#4A2E1F'; // contorno
const SW = 'stroke="#4A2E1F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

/** Cena principal (café espacial): janela com pôr dos dois sóis, robozinho barista, placa pendurada, balcão, xícara de café fumegando, croissant, planta e os dois gatinhos dormindo. */
export const heroScene = `
<svg class="hero-scene" viewBox="0 0 480 420" role="img" aria-labelledby="hero-scene-title">
  <title id="hero-scene-title">Balcão de café com uma xícara fumegando, uma planta e dois gatinhos dormindo numa almofada</title>
  <defs>
    <clipPath id="calico-clip"><ellipse cx="338" cy="300" rx="44" ry="26"/></clipPath>
    <clipPath id="win-clip"><path d="M150 250 V150 a90 90 0 0 1 180 0 V250 Z"/></clipPath>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3B3F7A"/><stop offset=".55" stop-color="#B86A8C"/><stop offset="1" stop-color="#F3B26B"/>
    </linearGradient>
  </defs>

  <!-- fundo: janela em arco com pôr dos dois sóis num planeta desértico -->
  <circle cx="240" cy="210" r="196" fill="#F3E2C4"/>
  <g clip-path="url(#win-clip)">
    <rect x="150" y="60" width="180" height="190" fill="url(#dusk)"/>
    ${[[172, 82], [206, 96], [262, 78], [300, 100], [228, 120], [312, 132], [184, 128], [286, 70]]
      .map(([x, y], i) => `<circle class="star" style="--d:${i * 0.4}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.4}" fill="#FFF6DC"/>`)
      .join('')}
    <circle cx="214" cy="196" r="16" fill="#FFD27A"/>
    <circle cx="252" cy="188" r="10" fill="#FFF1C2"/>
    <path d="M150 214 q40 -18 80 -4 q40 12 100 -10 V250 H150 Z" fill="#E7B98A"/>
    <path d="M150 232 q50 -14 100 0 q40 10 80 -6 V250 H150 Z" fill="#D49A6A"/>
    <path d="M286 152 q8 -6 16 0 q-8 4 -16 0 z M290 152 h8" fill="#2E2A4A" stroke="#2E2A4A" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M150 250 V150 a90 90 0 0 1 180 0 V250 Z" fill="none" ${SW}/>
  <path d="M240 62 V250 M150 160 H330" stroke="${O}" stroke-width="3"/>

  <!-- robozinho barista atrás do balcão -->
  <g class="droid">
    <path d="M340 316 v-76 a24 24 0 0 1 48 0 v76 z" fill="#F4F1EA" ${SW}/>
    <rect x="348" y="252" width="32" height="12" rx="5" fill="#4F7FD8"/>
    <rect x="348" y="270" width="12" height="20" rx="4" fill="#4F7FD8"/>
    <circle cx="372" cy="280" r="5" fill="#E2485C"/>
    <path d="M338 214 a26 26 0 0 1 52 0 z" fill="#B9C9EE" ${SW}/>
    <path d="M338 214 h52" ${SW}/>
    <circle cx="364" cy="200" r="8" fill="#2E2A4A" ${SW}/>
    <circle cx="361" cy="197" r="2.5" fill="#fff"/>
    <path d="M364 188 v-12" ${SW}/>
    <circle class="antenna" cx="364" cy="174" r="4" fill="#4FB7FF" ${SW}/>
    <ellipse cx="350" cy="230" rx="4" ry="2.5" fill="#F4A9B5"/>
    <ellipse cx="378" cy="230" rx="4" ry="2.5" fill="#F4A9B5"/>
    <path d="M358 230 q6 5 12 0" fill="none" ${SW}/>
    <path class="wave" d="M390 250 q16 -6 18 -24" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
    <path class="wave" d="M390 250 q16 -6 18 -24" fill="none" stroke="#F4F1EA" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- varal de luzinhas -->
  <path d="M40 70 Q240 150 440 70" fill="none" stroke="${O}" stroke-width="2"/>
  ${[70, 120, 170, 220, 270, 320, 370, 410]
    .map((x, i) => {
      const y = 70 + 80 * (1 - ((x - 240) / 200) ** 2) * 0.5 + 4;
      return `<circle class="bulb" style="--d:${i * 0.35}s" cx="${x}" cy="${y.toFixed(1)}" r="7" fill="${i % 2 ? '#E9A23B' : '#F6C96B'}" ${SW}/>`;
    })
    .join('')}

  <!-- placa pendurada -->
  <g transform="translate(-122 -8)"><g class="sign">
    <path d="M196 92 L210 128 M284 92 L270 128" stroke="${O}" stroke-width="3"/>
    <rect x="176" y="126" width="128" height="54" rx="14" fill="#B57A4E" ${SW}/>
    <rect x="184" y="133" width="112" height="40" rx="10" fill="#8B5A3C"/>
    <g transform="translate(206 140)">
      <path d="M2 8 h22 l-2 12 a5 5 0 0 1 -5 4 h-8 a5 5 0 0 1 -5 -4 z" fill="#FFF9EE" ${SW}/>
      <path d="M24 11 h3 a4 4 0 0 1 0 8 h-4" fill="none" ${SW}/>
      <path d="M-2 26 h30" ${SW}/>
      <path d="M9 4 q-3 -3 0 -6 M16 4 q-3 -3 0 -6" fill="none" stroke="#F6C96B" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path d="M246 154 l6 -6 6 6 6 -6 6 6" fill="none" stroke="#F6C96B" stroke-width="3" stroke-linecap="round"/>
  </g></g>

  <!-- balcão -->
  <rect x="34" y="318" width="412" height="30" rx="12" fill="#C98B5B" ${SW}/>
  <rect x="54" y="346" width="372" height="62" rx="10" fill="#8B5A3C" ${SW}/>
  <path d="M120 352 V402 M200 352 V402 M280 352 V402 M360 352 V402" stroke="#6E4630" stroke-width="3"/>
  <path d="M50 326 H200" stroke="#E3AE80" stroke-width="3" stroke-linecap="round"/>

  <!-- planta -->
  <g>
    <path d="M86 246 q-30 -30 -18 -62 q22 18 22 58" fill="#7FAF73" ${SW}/>
    <path d="M96 246 q-6 -50 22 -74 q12 34 -12 74" fill="#5E8C61" ${SW}/>
    <path d="M104 250 q28 -26 52 -22 q-14 30 -48 30" fill="#7FAF73" ${SW}/>
    <path d="M70 252 h58 l-8 66 h-42 z" fill="#E7C9A0" ${SW}/>
    <path d="M72 266 h54" stroke="${O}" stroke-width="3"/>
  </g>

  <!-- xícara de café com pires e vapor -->
  <g class="mug">
    <path class="steam" style="--d:0s" d="M200 222 q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#FFF9EE" stroke-width="5" stroke-linecap="round"/>
    <path class="steam" style="--d:.8s" d="M224 218 q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#FFF9EE" stroke-width="5" stroke-linecap="round"/>
    <path class="steam" style="--d:1.6s" d="M248 222 q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#FFF9EE" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="224" cy="316" rx="66" ry="10" fill="#FFF9EE" ${SW}/>
    <path d="M262 258 h10 a17 17 0 0 1 0 34 h-16" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/>
    <path d="M262 258 h10 a17 17 0 0 1 0 34 h-16" fill="none" stroke="#FFF9EE" stroke-width="6" stroke-linecap="round"/>
    <path d="M178 244 h92 l-8 56 a16 16 0 0 1 -16 14 h-44 a16 16 0 0 1 -16 -14 z" fill="#FFF9EE" ${SW}/>
    <path d="M181 266 h86 l-1.6 11 h-82.8 z" fill="#F4A9B5"/>
    <path d="M190 252 v40" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="224" cy="244" rx="46" ry="11" fill="#8B5A3C" ${SW}/>
    <path d="M224 252 c-10 -6 -14 -12 -7 -14 c4 -1 7 2 7 4 c0 -2 3 -5 7 -4 c7 2 3 8 -7 14 z" fill="#F3E2C4"/>
    <g class="saber">
      <path d="M252 228 L276 186" stroke="#4FB7FF" stroke-width="12" stroke-linecap="round" opacity=".3"/>
      <path d="M252 228 L276 186" stroke="#7FD0FF" stroke-width="6" stroke-linecap="round"/>
      <path d="M252 228 L276 186" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path d="M244 244 L253 228" stroke="${O}" stroke-width="8" stroke-linecap="round"/>
    <path d="M244 244 L253 228" stroke="#9AA4B8" stroke-width="4" stroke-linecap="round"/>
    <path d="M206 294 q4 4 8 0 M234 294 q4 4 8 0" fill="none" ${SW}/>
    <ellipse cx="203" cy="302" rx="5" ry="3" fill="#F4A9B5"/>
    <ellipse cx="245" cy="302" rx="5" ry="3" fill="#F4A9B5"/>
  </g>

  <!-- croissant no pratinho -->
  <g>
    <ellipse cx="150" cy="316" rx="26" ry="6" fill="#FFF9EE" ${SW}/>
    <path d="M128 310 q4 -20 22 -20 q18 0 22 20 q-22 6 -44 0 z" fill="#E9A23B" ${SW}/>
    <path d="M142 292 q-2 8 0 16 M158 292 q2 8 0 16" fill="none" stroke="#B06A2C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M140 296 q10 -4 20 0" fill="none" stroke="#F6C96B" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- almofada e gatinhos -->
  <g class="cats">
    <ellipse cx="350" cy="316" rx="82" ry="16" fill="#9E3B4B" ${SW}/>
    <path d="M276 312 q74 -16 148 0" fill="none" stroke="#C25A6A" stroke-width="3" stroke-linecap="round"/>

    <!-- gata tricolor -->
    <g class="cat calico">
      <ellipse cx="338" cy="300" rx="44" ry="26" fill="#FFF9EE"/>
      <g clip-path="url(#calico-clip)">
        <circle cx="312" cy="284" r="20" fill="#E0873A"/>
        <circle cx="368" cy="312" r="16" fill="#2F2A33"/>
        <circle cx="356" cy="282" r="11" fill="#E0873A"/>
      </g>
      <ellipse cx="338" cy="300" rx="44" ry="26" fill="none" ${SW}/>
      <path d="M380 304 q22 4 14 -16" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
      <path d="M380 304 q22 4 14 -16" fill="none" stroke="#2F2A33" stroke-width="4" stroke-linecap="round"/>
      <path d="M298 292 l6 -22 14 14" fill="#E0873A" ${SW}/>
      <path d="M326 286 l12 -18 6 20" fill="#FFF9EE" ${SW}/>
      <circle cx="318" cy="298" r="22" fill="#FFF9EE" ${SW}/>
      <path d="M298 288 a22 22 0 0 1 20 -12 v12 z" fill="#E0873A"/>
      <path d="M306 300 q4 4 8 0 M322 300 q4 4 8 0" fill="none" ${SW}/>
      <path d="M316 306 l2 2 2 -2" fill="none" stroke="#C25A6A" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="304" cy="308" rx="4" ry="2.5" fill="#F4A9B5"/>
      <ellipse cx="332" cy="308" rx="4" ry="2.5" fill="#F4A9B5"/>
    </g>

    <!-- gato preto -->
    <g class="cat black">
      <ellipse cx="408" cy="298" rx="30" ry="22" fill="#2F2A33" ${SW}/>
      <path d="M384 296 q-18 18 6 18 h28" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
      <path d="M384 296 q-18 18 6 18 h28" fill="none" stroke="#2F2A33" stroke-width="4" stroke-linecap="round"/>
      <path d="M402 270 l4 -20 14 14 M428 266 l12 -12 2 20" fill="#2F2A33" ${SW}/>
      <circle cx="422" cy="282" r="19" fill="#2F2A33" ${SW}/>
      <path d="M410 284 q4 4 8 0 M426 284 q4 4 8 0" fill="none" stroke="#F6C96B" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M420 290 l2 2 2 -2" fill="none" stroke="#F4A9B5" stroke-width="2.5" stroke-linecap="round"/>
    </g>

    <text class="zzz" x="426" y="244" fill="${O}">z</text>
    <text class="zzz zzz2" x="440" y="228" fill="${O}">z</text>
    <path class="heart" d="M352 254 c-6 -8 -16 -2 -10 6 l10 9 10 -9 c6 -8 -4 -14 -10 -6 z" fill="#E26D7E" ${SW}/>
  </g>
</svg>`;

const icon = (body: string) => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;

/** Ícones das seções. */
export const sectionIcons = {
  experience: icon(
    `<path d="M4 42 L18 20 L24 28 L32 12 L44 42 Z" fill="#C98B5B" ${SW}/>
     <path d="M28 20 L32 12 L36 20 q-2 2 -4 0 q-2 2 -4 0 z" fill="#FFF9EE"/>
     <path d="M32 12 V3" ${SW}/>
     <path d="M32 3 h9 l-2 3 2 3 h-9" fill="#9E3B4B" ${SW}/>
     <circle cx="14" cy="38" r="2.2" fill="#F6C96B"/><circle cx="22" cy="33" r="2.2" fill="#F6C96B"/>
     <circle cx="28" cy="27" r="2.2" fill="#F6C96B"/><circle cx="31" cy="20" r="2.2" fill="#F6C96B"/>`,
  ),
  projects: icon(
    `<path d="M8 44 V20 h8 v6 h4 v-6 h8 v6 h4 v-6 h8 V44 Z" fill="#F4F1EA" ${SW}/>
     <path d="M6 20 L12 8 L18 20 M30 20 L36 8 L42 20" fill="#9E3B4B" ${SW}/>
     <path d="M20 44 v-9 a4 4 0 0 1 8 0 v9" fill="#2E3460" ${SW}/>
     <path d="M24 4 l3 5 -3 5 -3 -5 z" fill="#4FB7FF" ${SW}/>`,
  ),
  education: icon(
    `<path d="M6 42 V26 a18 14 0 0 1 36 0 V42 Z" fill="#FFF9EE" ${SW}/>
     <path d="M6 26 a18 14 0 0 1 36 0" fill="#5E8C61" ${SW}/>
     <rect x="19" y="32" width="10" height="10" rx="2" fill="#F6C96B" ${SW}/>
     <path d="M24 4 l3 5 h5 l-4 4 2 5 -6 -3 -6 3 2 -5 -4 -4 h5 z" fill="#E9A23B" ${SW}/>`,
  ),
  certifications: icon(
    `<path d="M10 40 L36 8" stroke="#4FB7FF" stroke-width="9" stroke-linecap="round" opacity=".35"/>
     <path d="M10 40 L36 8" stroke="#BFE8FF" stroke-width="4" stroke-linecap="round"/>
     <path d="M38 40 L12 8" stroke="#6FE08A" stroke-width="9" stroke-linecap="round" opacity=".35"/>
     <path d="M38 40 L12 8" stroke="#D2FFDC" stroke-width="4" stroke-linecap="round"/>
     <path d="M6 45 L12 37" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
     <path d="M6 45 L12 37" stroke="#9AA4B8" stroke-width="3" stroke-linecap="round"/>
     <path d="M42 45 L36 37" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
     <path d="M42 45 L36 37" stroke="#9AA4B8" stroke-width="3" stroke-linecap="round"/>`,
  ),
  curiosities: icon(
    `<rect x="9" y="8" width="30" height="22" rx="3" fill="#2E3460" ${SW}/>
     <path d="M14 14 h10 M14 19 h16 M14 24 h8" stroke="#7FD0FF" stroke-width="2.5" stroke-linecap="round"/>
     <path d="M4 34 h40 l-3 6 h-34 z" fill="#D9D4CC" ${SW}/>
     <path d="M20 34 h8" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>`,
  ),
  contact: icon(
    `<path d="M8 18 h26 l-2.5 16 a6 6 0 0 1 -6 5 h-9 a6 6 0 0 1 -6 -5 z" fill="#FFF9EE" ${SW}/>
     <path d="M34 21 h3 a5 5 0 0 1 0 10 h-5" fill="none" ${SW}/>
     <ellipse cx="21" cy="18" rx="13" ry="3.5" fill="#8B5A3C" ${SW}/>
     <path d="M4 43 h34" ${SW}/>
     <path d="M16 12 q-3 -3 0 -6 M24 12 q-3 -3 0 -6" fill="none" stroke="#E9A23B" stroke-width="3" stroke-linecap="round"/>`,
  ),
};

/** Planetinha com anel para o logo. */
const ringBack = `<g transform="rotate(-20 24 24)"><path d="M3 24 a21 6 0 0 1 42 0" fill="none" stroke="#4A2E1F" stroke-width="7" stroke-linecap="round"/><path d="M3 24 a21 6 0 0 1 42 0" fill="none" stroke="#9E3B4B" stroke-width="3" stroke-linecap="round"/></g>`;
const ringFront = `<g transform="rotate(-20 24 24)"><path d="M3 24 a21 6 0 0 0 42 0" fill="none" stroke="#4A2E1F" stroke-width="7" stroke-linecap="round"/><path d="M3 24 a21 6 0 0 0 42 0" fill="none" stroke="#9E3B4B" stroke-width="3" stroke-linecap="round"/></g>`;
export const worldBody = `${ringBack}
  <circle cx="24" cy="24" r="14" fill="#E9C48A" ${SW}/>
  <path d="M14 18 q5 -2 10 0 q5 2 10 -1 M13 29 q6 -2 11 0 q5 2 10 -1" fill="none" stroke="#C98B5B" stroke-width="2.5" stroke-linecap="round"/>
  ${ringFront}
  <circle cx="41" cy="7" r="2" fill="#F6C96B"/><circle cx="7" cy="9" r="1.5" fill="#F6C96B"/>`;
export const worldLogo = `<svg class="logo-mug" viewBox="0 0 48 48" aria-hidden="true">${worldBody}</svg>`;

/** Ícones de links (traço simples). */
export const linkIcons = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2.5 7v8H9v-8zm-.1-3.2a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 0 0-2.8 0zM11 10v8h2.5v-4.2c0-1.1.7-1.8 1.6-1.8s1.4.6 1.4 1.8V18H19v-4.8c0-2.4-1.3-3.4-3-3.4-1.2 0-2 .5-2.5 1.2V10z"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
  globe:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12h6M9 16h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
