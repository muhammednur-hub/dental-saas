import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import api from '@/lib/axios'
import { X, Plus, Trash2, Loader2 } from 'lucide-react'

export default function FaturaForm({ onKapat, onBasarili }) {
  const [kalemler, setKalemler] = useState([
    { aciklama: '', miktar: 1, birim_fiyat: 0 }
  ])
  const [hastaArama, setHastaArama] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { odeme_yontemi: 'nakit', notlar: '', hasta: '' }
  })

  // Hasta arama
  const { data: hastaData } = useQuery({
    queryKey: ['hasta-ara', hastaArama],
    queryFn: () => hastaArama.length >= 2
      ? api.get(`/hastalar/?search=${hastaArama}`).then(r => r.data)
      : Promise.resolve({ results: [] }),
    enabled: hastaArama.length >= 2,
  })

  const kalemEkle = () => setKalemler(k => [...k, { aciklama: '', miktar: 1, birim_fiyat: 0 }])
  const kalemKaldir = (i) => setKalemler(k => k.filter((_, idx) => idx !== i))
  const kalemGuncelle = (i, alan, deger) => {
    setKalemler(k => k.map((item, idx) =>
      idx === i ? { ...item, [alan]: alan === 'aciklama' ? deger : Number(deger) } : item
    ))
  }

  const kalemlerHesapli = kalemler.map(k => ({
    ...k,
    toplam: k.miktar * k.birim_fiyat
  }))
  const genelToplam = kalemlerHesapli.reduce((s, k) => s + k.toplam, 0)

  const mutation = useMutation({
    mutationFn: (data) => api.post('/fatura/', {
      hasta: data.hasta,
      odeme_yontemi: data.odeme_yontemi,
      notlar: data.notlar,
      kalemler: kalemlerHesapli,
      toplam: genelToplam,
      odenen: Number(data.odenen) || 0,
    }),
    onSuccess: onBasarili,
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        {/* Başlık */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-lg text-gray-900">Yeni Fatura</h2>
          <button onClick={onKapat} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-5">
          {/* Hasta seçimi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hasta *</label>
            <input
              type="text"
              placeholder="İsim ile arayın..."
              value={hastaArama}
              onChange={e => setHastaArama(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {hastaData?.results?.length > 0 && (
              <div className="border border-gray-200 rounded-lg mt-1 overflow-hidden shadow-sm">
                {hastaData.results.map(h => (
                  <label key={h.id} className="flex items-center gap-3 px-3 py-2 hover:bg-blue-50 cursor-pointer">
                    <input type="radio" value={h.id} {...register('hasta', { required: true })} className="sr-only" />
                    <span className="text-sm font-medium text-gray-800">{h.tam_ad}</span>
                    <span className="text-xs text-gray-500">{h.telefon}</span>
                  </label>
                ))}
              </div>
            )}
            {errors.hasta && <p className="text-red-500 text-xs mt-1">Hasta seçimi zorunludur.</p>}
          </div>

          {/* Kalemler */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Hizmet Kalemleri</label>
              <button type="button" onClick={kalemEkle}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800">
                <Plus size={13} /> Kalem Ekle
              </button>
            </div>

            <div className="space-y-2">
              {kalemler.map((k, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <input
                    value={k.aciklama}
                    onChange={e => kalemGuncelle(i, 'aciklama', e.target.value)}
                    placeholder="Hizmet açıklaması"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number" min="1"
                    value={k.miktar}
                    onChange={e => kalemGuncelle(i, 'miktar', e.target.value)}
                    className="w-16 px-2 py-2 border border-gray-300 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number" min="0" step="0.01"
                    value={k.birim_fiyat}
                    onChange={e => kalemGuncelle(i, 'birim_fiyat', e.target.value)}
                    placeholder="Fiyat"
                    className="w-28 px-2 py-2 border border-gray-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="w-28 px-2 py-2 text-sm text-right text-gray-600 font-medium">
                    {(k.miktar * k.birim_fiyat).toLocaleString('tr-TR')} ₺
                  </span>
                  {kalemler.length > 1 && (
                    <button type="button" onClick={() => kalemKaldir(i)}
                      className="p-2 text-red-400 hover:text-red-600">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Toplam */}
            <div className="flex justify-end mt-3 pt-3 border-t border-gray-100">
              <span className="text-sm font-bold text-gray-900">
                Toplam: {genelToplam.toLocaleString('tr-TR')} ₺
              </span>
            </div>
          </div>

          {/* Ödeme bilgileri */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ödeme Yöntemi</label>
              <select {...register('odeme_yontemi')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="nakit">Nakit</option>
                <option value="kart">Kredi/Banka Kartı</option>
                <option value="havale">Havale/EFT</option>
                <option value="karma">Karma</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ödenen Tutar</label>
              <input
                type="number" min="0" step="0.01"
                {...register('odenen')}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
            <textarea {...register('notlar')} rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          {mutation.isError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              Fatura kaydedilemedi. Lütfen tekrar deneyin.
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onKapat}
              className="flex-1 py-2.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
              İptal
            </button>
            <button type="submit" disabled={mutation.isPending || genelToplam === 0}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors">
              {mutation.isPending && <Loader2 size={15} className="animate-spin" />}
              Fatura Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
