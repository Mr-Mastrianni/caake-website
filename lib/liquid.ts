// SVG tiles used as the "liquid" that fills headline text.
// Each tile is 400x200: the top half is empty, the bottom half is liquid with a wavy
// surface and nuts & bolts floating in it. CSS slides the tile up (fill) and sideways
// (slosh); the tile repeats seamlessly every 400 units horizontally.

type Palette = { top: string; bottom: string; parts: string; shine: string }

const PALETTES: Record<'gold' | 'chrome', Palette> = {
  gold: { top: '#F7DC6F', bottom: '#B8860B', parts: '#6B4E06', shine: '#FFF6CC' },
  chrome: { top: '#FFFFFF', bottom: '#9AA3B2', parts: '#4B5563', shine: '#FFFFFF' },
}

// Hex nut centred at (x, y), radius r, rotated by a degrees.
function nut(x: number, y: number, r: number, a: number, color: string) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const t = ((60 * i + a) * Math.PI) / 180
    return `${(x + r * Math.cos(t)).toFixed(1)},${(y + r * Math.sin(t)).toFixed(1)}`
  }).join(' ')
  return `<g opacity='.55'><polygon points='${pts}' fill='${color}'/><circle cx='${x}' cy='${y}' r='${(r * 0.42).toFixed(1)}' fill='black' fill-opacity='.35'/></g>`
}

// Bolt: hex head plus threaded shank, rotated around its head.
function bolt(x: number, y: number, s: number, a: number, color: string) {
  const threads = [0.55, 0.85, 1.15, 1.45, 1.75]
    .map((k) => `<line x1='${x - s * 0.35}' y1='${y + s * k}' x2='${x + s * 0.35}' y2='${y + s * (k + 0.12)}' stroke='black' stroke-opacity='.35' stroke-width='${s * 0.12}'/>`)
    .join('')
  return `<g opacity='.55' transform='rotate(${a} ${x} ${y})'>${nut(x, y, s * 0.7, 0, color).replace("opacity='.55'", '')}<rect x='${x - s * 0.32}' y='${y + s * 0.35}' width='${s * 0.64}' height='${s * 1.7}' rx='${s * 0.12}' fill='${color}'/>${threads}</g>`
}

function tile(p: Palette) {
  // Two wave periods across 400 so the tile repeats seamlessly.
  const wave =
    'M0 100 C 50 88, 50 88, 100 100 S 150 112, 200 100 S 250 88, 300 100 S 350 112, 400 100 L 400 200 L 0 200 Z'
  const parts = [
    nut(48, 140, 13, 10, p.parts),
    bolt(120, 122, 16, 35, p.parts),
    nut(196, 176, 10, 25, p.parts),
    bolt(262, 128, 14, -40, p.parts),
    nut(338, 160, 14, 0, p.parts),
    nut(388, 124, 7, 15, p.parts),
    nut(10, 186, 7, 30, p.parts),
  ].join('')
  const bubbles = [
    [80, 175, 3],
    [230, 120, 2.5],
    [300, 185, 3.5],
    [160, 150, 2],
  ]
    .map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${p.shine}' fill-opacity='.6'/>`)
    .join('')
  return `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='.5' stop-color='${p.top}'/><stop offset='1' stop-color='${p.bottom}'/></linearGradient><clipPath id='c'><path d='${wave}'/></clipPath></defs><path d='${wave}' fill='url(#g)'/><g clip-path='url(#c)'>${parts}${bubbles}</g><path d='M0 100 C 50 88, 50 88, 100 100 S 150 112, 200 100 S 250 88, 300 100 S 350 112, 400 100' fill='none' stroke='${p.shine}' stroke-opacity='.8' stroke-width='3'/></svg>`
}

export const LIQUID_BG = {
  gold: `url("data:image/svg+xml,${encodeURIComponent(tile(PALETTES.gold))}")`,
  chrome: `url("data:image/svg+xml,${encodeURIComponent(tile(PALETTES.chrome))}")`,
}
