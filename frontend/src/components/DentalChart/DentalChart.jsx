import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import Tooth from './Tooth'
import DurumPopup from './DurumPopup'
import { DURUM_RENK, UST_SIRA, ALT_SIRA } from './toothData'
import { History } from 'lucide-react'

export default function DentalChart({ hastaId }) {
  const [seciliDis, setSeciliDis] = useState(null)
  const [popupAcik, setPopupAcik] = useState(false)
  const [gecmisGorunum, setGecmisGorunum] = useState(false)
  const qc = useQueryClient()

  const { data: kayitlar = [], isLoading } = useQuery({
    queryKey: ['dental-chart', hastaId],
    queryFn: () => api.get(`/dental-chart/hasta/${hastaId}/`).then(r => r.data?.results ?? r.data),
  })

  const kayitMap = Object.fromEntries(kayitlar.map(k => [k.dis_no, k]))

  const kaydetMutation = useMutation({
    mutationFn: (data) => {
      const mevcutKayit = kayitMap[data.dis_no]
      if (mevcutKayit) {
        return api.patch(`/dental-chart/${mevcutKayit.id}/`, data)
      }
      return api.post(`/dental-chart/hasta/${hastaId}/`, data)
    },
    onSuccess: () => {
      qc.invalidateQueries(['dental-chart', hastaId])
      setPopupAcik(false)
      setSeciliDis(null)
    },
  })

  const diseTikla = (disNo) => {
    setSeciliDis(disNo)
    setPopupAcik(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Dental Harita (FDI)</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setGecmisGorunum(!gecmisGorunum)}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border transition-colors
              ${gecmisGorunum ? 'bg-blue-50 text-blue-700 border-blue-200' : 'text-gray-600 border-gray-200 hover:bg-gray-50'}`}
          >
            <History size={14} />
            Geçmiş
          </button>
        </div>
      </div>

      {/* Renk gösterge */}
      <div className="flex flex-wrap gap-3 mb-5">
        {Object.entries(DURUM_RENK).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
            <span
              className="w-3.5 h-3.5 rounded border"
              style={{ backgroundColor: val.fill, borderColor: val.stroke }}
            />
            {val.label}
          </div>
        ))}
      </div>

      {/* Üst Çene */}
      <div className="mb-1">
        <p className="text-xs text-center text-gray-400 mb-1 font-medium tracking-wide uppercase">Üst Çene</p>
        <div className="flex justify-center gap-0.5">
          {UST_SIRA.map((disNo, i) => (
            <>
              {i === 8 && (
                <div key="ayirici-ust" className="w-px bg-gray-300 mx-1 self-stretch" />
              )}
              <Tooth
                key={disNo}
                disNo={disNo}
                kayit={kayitMap[disNo]}
                onClick={diseTikla}
                secili={seciliDis === disNo}
              />
            </>
          ))}
        </div>
      </div>

      {/* Orta çizgi */}
      <div className="border-t-2 border-dashed border-gray-200 my-3 mx-4" />

      {/* Alt Çene */}
      <div>
        <div className="flex justify-center gap-0.5">
          {ALT_SIRA.map((disNo, i) => (
            <>
              {i === 8 && (
                <div key="ayirici-alt" className="w-px bg-gray-300 mx-1 self-stretch" />
              )}
              <Tooth
                key={disNo}
                disNo={disNo}
                kayit={kayitMap[disNo]}
                onClick={diseTikla}
                secili={seciliDis === disNo}
              />
            </>
          ))}
        </div>
        <p className="text-xs text-center text-gray-400 mt-1 font-medium tracking-wide uppercase">Alt Çene</p>
      </div>

      {/* Çene yön etiketleri */}
      <div className="flex justify-between mt-2 px-2">
        <span className="text-xs text-gray-400">← Sağ</span>
        <span className="text-xs text-gray-400">Sol →</span>
      </div>

      {/* Popup */}
      {popupAcik && seciliDis && (
        <DurumPopup
          disNo={seciliDis}
          mevcutKayit={kayitMap[seciliDis]}
          onKaydet={(data) => kaydetMutation.mutate(data)}
          onKapat={() => { setPopupAcik(false); setSeciliDis(null) }}
        />
      )}

      {/* Geçmiş görünümü */}
      {gecmisGorunum && (
        <DentalChartGecmis kayitlar={kayitlar} />
      )}
    </div>
  )
}

function DentalChartGecmis({ kayitlar }) {
  const tumGecmis = kayitlar
    .flatMap(k => (k.gecmis || []).map(g => ({ ...g, dis_no: k.dis_no })))
    .sort((a, b) => new Date(b.tarih) - new Date(a.tarih))

  if (!tumGecmis.length) {
    return (
      <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500 text-center">
        Henüz değişiklik geçmişi yok.
      </div>
    )
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Değişiklik Geçmişi</h4>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {tumGecmis.map((g, i) => (
          <div key={i} className="flex items-center gap-3 text-xs text-gray-600">
            <span className="text-gray-400 shrink-0">
              {new Date(g.tarih).toLocaleDateString('tr-TR')}
            </span>
            <span className="font-medium">Diş {g.dis_no}</span>
            <span className="text-gray-400">
              {DURUM_RENK[g.eski_durum]?.label} → {DURUM_RENK[g.yeni_durum]?.label}
            </span>
            {g.not_alani && <span className="text-gray-500 truncate">{g.not_alani}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
