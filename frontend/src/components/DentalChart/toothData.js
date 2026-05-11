/**
 * FDI (ISO 3950) notasyonu ile 32 diş haritası verisi.
 * Üst çene: 11-18 (sağ) + 21-28 (sol)
 * Alt çene: 41-48 (sağ) + 31-38 (sol)
 */

export const DURUM_RENK = {
  saglikli: { fill: '#ffffff', stroke: '#9ca3af', label: 'Sağlıklı' },
  dolgulu:  { fill: '#3b82f6', stroke: '#1d4ed8', label: 'Dolgulu' },
  cekilmis: { fill: '#fee2e2', stroke: '#ef4444', label: 'Çekilmiş' },
  kopru:    { fill: '#fef08a', stroke: '#ca8a04', label: 'Köprü' },
  kanal:    { fill: '#fed7aa', stroke: '#ea580c', label: 'Kanal' },
  implant:  { fill: '#e9d5ff', stroke: '#7c3aed', label: 'İmplant' },
  kirik:    { fill: '#fecaca', stroke: '#dc2626', label: 'Kırık' },
  curus:    { fill: '#d1fae5', stroke: '#059669', label: 'Çürük' },
  eksik:    { fill: '#f3f4f6', stroke: '#d1d5db', label: 'Eksik' },
}

// Üst çene sağ: 18→11, üst çene sol: 21→28
export const UST_SIRA = [18,17,16,15,14,13,12,11, 21,22,23,24,25,26,27,28]
// Alt çene sağ: 48→41, alt çene sol: 31→38
export const ALT_SIRA = [48,47,46,45,44,43,42,41, 31,32,33,34,35,36,37,38]

export const DIS_TIPI = {
  // Kesici
  11:'kesici',12:'kesici',21:'kesici',22:'kesici',
  31:'kesici',32:'kesici',41:'kesici',42:'kesici',
  // Köpek
  13:'kopek',23:'kopek',33:'kopek',43:'kopek',
  // Küçük azı
  14:'kucuk_azi',15:'kucuk_azi',24:'kucuk_azi',25:'kucuk_azi',
  34:'kucuk_azi',35:'kucuk_azi',44:'kucuk_azi',45:'kucuk_azi',
  // Büyük azı
  16:'buyuk_azi',17:'buyuk_azi',18:'buyuk_azi',
  26:'buyuk_azi',27:'buyuk_azi',28:'buyuk_azi',
  36:'buyuk_azi',37:'buyuk_azi',38:'buyuk_azi',
  46:'buyuk_azi',47:'buyuk_azi',48:'buyuk_azi',
}
