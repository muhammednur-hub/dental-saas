import { DURUM_RENK, DIS_TIPI } from './toothData'

/**
 * Her diş 5 yüzeyli küçük SVG komponenti.
 *
 * Yüzey şeması (üst bakış):
 *       ┌───────────┐
 *       │  OKLÜZAL  │   ← merkez kare
 *  MEZ  │           │  DİS
 *  İYAL │           │  TAL
 *       │           │
 *       └───────────┘
 *     BUKKAL (alt/dış)   LINGUAL/PALATAL (üst/iç)
 */

const W = 48  // toplam genişlik
const H = 54  // toplam yükseklik
const INNER = 20 // merkez kare boyutu
const CX = W / 2
const CY = H / 2
const HALF = INNER / 2

// 5 yüzey polygon noktaları (svg koordinatları)
const SURFACES = {
  okluzal: [
    [CX - HALF, CY - HALF],
    [CX + HALF, CY - HALF],
    [CX + HALF, CY + HALF],
    [CX - HALF, CY + HALF],
  ],
  bukkal: [
    [2, H - 2],
    [W - 2, H - 2],
    [CX + HALF, CY + HALF],
    [CX - HALF, CY + HALF],
  ],
  lingual: [
    [2, 2],
    [W - 2, 2],
    [CX + HALF, CY - HALF],
    [CX - HALF, CY - HALF],
  ],
  meziyal: [
    [2, 2],
    [CX - HALF, CY - HALF],
    [CX - HALF, CY + HALF],
    [2, H - 2],
  ],
  distal: [
    [W - 2, 2],
    [CX + HALF, CY - HALF],
    [CX + HALF, CY + HALF],
    [W - 2, H - 2],
  ],
}

function pts(arr) {
  return arr.map(([x, y]) => `${x},${y}`).join(' ')
}

export default function Tooth({ disNo, kayit, onClick, secili }) {
  const durum = kayit?.durum || 'saglikli'
  const renkler = DURUM_RENK[durum] || DURUM_RENK.saglikli
  const yuzeyler = kayit?.etkilenen_yuzeyler || []
  const cekilmis = durum === 'cekilmis'

  return (
    <div
      onClick={() => onClick(disNo)}
      title={`Diş ${disNo} — ${renkler.label}`}
      className={`cursor-pointer select-none transition-transform hover:scale-110
        ${secili ? 'scale-110' : ''}`}
    >
      <svg width={W} height={H + 16} viewBox={`0 0 ${W} ${H + 16}`}>
        {/* Diş numarası */}
        <text
          x={CX} y={H + 13}
          textAnchor="middle"
          fontSize="9"
          fill={secili ? '#2563eb' : '#6b7280'}
          fontWeight={secili ? '700' : '400'}
        >
          {disNo}
        </text>

        {/* Dış çerçeve */}
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={4}
          fill={renkler.fill}
          stroke={secili ? '#2563eb' : renkler.stroke}
          strokeWidth={secili ? 2 : 1}
        />

        {/* Çekilmiş dişe X işareti */}
        {cekilmis && (
          <>
            <line x1={8} y1={8} x2={W - 8} y2={H - 8} stroke="#ef4444" strokeWidth={2} />
            <line x1={W - 8} y1={8} x2={8} y2={H - 8} stroke="#ef4444" strokeWidth={2} />
          </>
        )}

        {!cekilmis && (
          <>
            {/* 5 yüzey */}
            {Object.entries(SURFACES).map(([ad, noktalar]) => {
              const aktif = yuzeyler.includes(ad)
              return (
                <polygon
                  key={ad}
                  points={pts(noktalar)}
                  fill={aktif ? renkler.fill : 'transparent'}
                  stroke={renkler.stroke}
                  strokeWidth={0.5}
                  opacity={aktif ? 1 : 0.3}
                />
              )
            })}

            {/* Merkez renk noktası (genel durum göstergesi) */}
            {durum !== 'saglikli' && (
              <circle cx={CX} cy={CY} r={5}
                fill={renkler.stroke}
                opacity={0.8}
              />
            )}
          </>
        )}
      </svg>
    </div>
  )
}
