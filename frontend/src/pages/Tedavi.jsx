import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import api from '@/lib/axios'
import { Plus, X, Loader2, CheckCircle, Circle, ChevronDown, ChevronUp } from 'lucide-react'
import dayjs from 'dayjs'

export default function Tedavi() {
  const [formAcik, setFormAcik] = useState(false)
  const [acikPlan, setAcikPlan] = useState(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['tedavi-planlari'],
    queryFn: () => api.get('/tedavi/planlar/').then(r => r.data),
  })

  const adimToggle = useMutation({
    mutationFn: ({ id, tamamlandi }) => api.patch(`/tedavi/adimlar/${id}/`, {
      tamamlandi,
      tamamlanma_tarihi: tamamlandi ? dayjs().format('YYYY-MM-DD') : null,
    }),
    onSuccess: () => qc.invalidateQueries(['tedavi-planlari']),
  })

  const planlar = data?.results || []

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Tedavi Planları</h1>
        <button
          onClick={() => setFormAcik(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Yeni Plan
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
      ) : planlar.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
          Tedavi planı bulunamadı.
        </div>
      ) : (
        <div className="space-y-4">
          {planlar.map(plan => {
            const tamamlananlar = (plan.adimlar || []).filter(a => a.tamamlandi).length
            const toplam = (plan.adimlar || []).length
            const yuzde = toplam > 0 ? Math.round((tamamlananlar / toplam) * 100) : 0

            return (
              <div key={plan.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Plan başlığı */}
                <button
                  onClick={() => setAcikPlan(acikPlan === plan.id ? null : plan.id)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 text-left"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">{plan.baslik}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {plan.hasta_adi || '—'} • Dr. {plan.doktor_adi}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium
                      ${plan.durum === 'aktif' ? 'bg-blue-100 text-blue-700' : ''}
                      ${plan.durum === 'tamamlandi' ? 'bg-green-100 text-green-700' : ''}
                      ${plan.durum === 'iptal' ? 'bg-gray-100 text-gray-500' : ''}
                    `}>{plan.durum}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {/* İlerleme */}
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${yuzde}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">{tamamlananlar}/{toplam}</span>
                    </div>
                    <span className="font-medium text-gray-700 text-sm">
                      {Number(plan.toplam_fiyat).toLocaleString('tr-TR')} ₺
                    </span>
                    {acikPlan === plan.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>

                {/* Adımlar */}
                {acikPlan === plan.id && (
                  <div className="border-t border-gray-100 px-5 py-4 space-y-2">
                    {(plan.adimlar || []).map(adim => (
                      <div key={adim.id} className="flex items-center gap-3">
                        <button
                          onClick={() => adimToggle.mutate({ id: adim.id, tamamlandi: !adim.tamamlandi })}
                          className="shrink-0 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          {adim.tamamlandi
                            ? <CheckCircle size={20} className="text-green-500" />
                            : <Circle size={20} />
                          }
                        </button>
                        <span className={`flex-1 text-sm ${adim.tamamlandi ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                          {adim.islem_adi}
                          {adim.dis_no && <span className="ml-1 text-xs text-gray-400">(Diş {adim.dis_no})</span>}
                        </span>
                        <span className="text-sm text-gray-500 shrink-0">
                          {Number(adim.tahmini_fiyat).toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                    ))}
                    {(plan.adimlar || []).length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-2">Adım eklenmemiş.</p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Yeni Plan Modal */}
      {formAcik && (
        <YeniPlanModal
          onKapat={() => setFormAcik(false)}
          onBasarili={() => { setFormAcik(false); qc.invalidateQueries(['tedavi-planlari']) }}
        />
      )}
    </div>
  )
}

function YeniPlanModal({ onKapat, onBasarili }) {
  const [adimlar, setAdimlar] = useState([{ islem_adi: '', dis_no: '', tahmini_fiyat: 0 }])
  const [hastaArama, setHastaArama] = useState('')
  const [seciliHasta, setSeciliHasta] = useState(null)

  const { register, handleSubmit } = useForm({ defaultValues: { baslik: '' } })

  const { data: hastaData } = useQuery({
    queryKey: ['hasta-ara-tedavi', hastaArama],
    queryFn: () => hastaArama.length >= 2
      ? api.get(`/hastalar/?search=${hastaArama}`).then(r => r.data)
      : Promise.resolve({ results: [] }),
    enabled: hastaArama.length >= 2,
  })

  const mutation = useMutation({
    mutationFn: async (data) => {
      const plan = await api.post('/tedavi/planlar/', {
        hasta: seciliHasta?.id,
        baslik: data.baslik,
        toplam_fiyat: adimlar.reduce((s, a) => s + Number(a.tahmini_fiyat || 0), 0),
      })
      for (const [i, adim] of adimlar.entries()) {
        if (adim.islem_adi) {
          await api.post(`/tedavi/planlar/${plan.data.id}/adimlar/`, {
            ...adim, sira: i, dis_no: adim.dis_no || null
          })
        }
      }
      return plan
    },
    onSuccess: onBasarili,
  })

  const adimEkle = () => setAdimlar(a => [...a, { islem_adi: '', dis_no: '', tahmini_fiyat: 0 }])
  const adimKaldir = (i) => setAdimlar(a => a.filter((_, idx) => idx !== i))
  const adimGuncelle = (i, alan, val) => setAdimlar(a =>
    a.map((item, idx) => idx === i ? { ...item, [alan]: val } : item)
  )

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-lg text-gray-900">Yeni Tedavi Planı</h3>
          <button onClick={onKapat}><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-5 space-y-4">
          {/* Hasta */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Hasta *</label>
            <input type="text" placeholder="Hasta ara..."
              value={hastaArama} onChange={e => setHastaArama(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {seciliHasta && (
              <div className="mt-1 flex items-center gap-2 text-sm text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
                <CheckCircle size={14} />
                {seciliHasta.tam_ad}
                <button type="button" onClick={() => setSeciliHasta(null)} className="ml-auto text-blue-400 hover:text-blue-600">
                  <X size={13} />
                </button>
              </div>
            )}
            {!seciliHasta && hastaData?.results?.length > 0 && (
              <div className="border border-gray-200 rounded-lg mt-1 overflow-hidden">
                {hastaData.results.map(h => (
                  <button key={h.id} type="button"
                    onClick={() => { setSeciliHasta(h); setHastaArama('') }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-blue-50 border-b border-gray-100 last:border-0">
                    {h.tam_ad} <span className="text-gray-400 text-xs">{h.telefon}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Başlık */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Plan Başlığı *</label>
            <input {...register('baslik', { required: true })}
              placeholder="örn: İmplant Tedavisi"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* Adımlar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-600">Tedavi Adımları</label>
              <button type="button" onClick={adimEkle}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1">
                <Plus size={12} /> Adım Ekle
              </button>
            </div>
            <div className="space-y-2">
              {adimlar.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <input value={a.islem_adi} onChange={e => adimGuncelle(i, 'islem_adi', e.target.value)}
                    placeholder="İşlem adı"
                    className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={a.dis_no} onChange={e => adimGuncelle(i, 'dis_no', e.target.value)}
                    placeholder="Diş#" type="number"
                    className="w-16 px-2 py-1.5 border border-gray-300 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={a.tahmini_fiyat} onChange={e => adimGuncelle(i, 'tahmini_fiyat', e.target.value)}
                    placeholder="₺" type="number" step="0.01"
                    className="w-24 px-2 py-1.5 border border-gray-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  {adimlar.length > 1 && (
                    <button type="button" onClick={() => adimKaldir(i)} className="text-red-400 hover:text-red-600">
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="text-right mt-2 text-sm font-medium text-gray-700">
              Toplam: {adimlar.reduce((s, a) => s + Number(a.tahmini_fiyat || 0), 0).toLocaleString('tr-TR')} ₺
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onKapat}
              className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">İptal</button>
            <button type="submit" disabled={mutation.isPending || !seciliHasta}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:bg-blue-400">
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
