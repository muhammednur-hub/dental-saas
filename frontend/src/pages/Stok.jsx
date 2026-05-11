import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import api from '@/lib/axios'
import { Plus, AlertTriangle, X, Loader2, Package } from 'lucide-react'

export default function Stok() {
  const [formAcik, setFormAcik] = useState(false)
  const [hareketFormAcik, setHareketFormAcik] = useState(null) // malzeme id
  const [kritikFiltre, setKritikFiltre] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['malzemeler', kritikFiltre],
    queryFn: () => api.get(`/stok/?${kritikFiltre ? 'kritik=true' : ''}`).then(r => r.data),
  })

  const malzemeler = data?.results || []
  const kritikSayisi = malzemeler.filter(m => m.stok_kritik).length

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Stok Takibi</h1>
          {kritikSayisi > 0 && (
            <div className="flex items-center gap-1.5 text-sm text-orange-600 mt-1">
              <AlertTriangle size={14} />
              {kritikSayisi} malzeme kritik stok seviyesinde
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setKritikFiltre(!kritikFiltre)}
            className={`px-3 py-2 text-sm rounded-lg border transition-colors
              ${kritikFiltre ? 'bg-orange-50 text-orange-600 border-orange-200' : 'text-gray-600 border-gray-300 hover:bg-gray-50'}`}
          >
            <AlertTriangle size={14} className="inline mr-1" />
            Kritik
          </button>
          <button
            onClick={() => setFormAcik(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Yeni Malzeme
          </button>
        </div>
      </div>

      {/* Tablo */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Malzeme</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Kategori</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Mevcut</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Min. Stok</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Birim Fiyat</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {malzemeler.map(m => (
                <tr key={m.id} className={`hover:bg-gray-50 ${m.stok_kritik ? 'bg-orange-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Package size={14} className="text-gray-400" />
                      <span className="font-medium text-gray-900">{m.ad}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{m.kategori || '—'}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {Number(m.mevcut_miktar)} {m.birim}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {Number(m.minimum_stok)} {m.birim}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {Number(m.birim_fiyat).toLocaleString('tr-TR')} ₺
                  </td>
                  <td className="px-4 py-3">
                    {m.stok_kritik ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
                        <AlertTriangle size={11} />
                        Kritik
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                        Normal
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setHareketFormAcik(m.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Hareket Ekle
                    </button>
                  </td>
                </tr>
              ))}
              {!malzemeler.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                    {kritikFiltre ? 'Kritik stok bulunamadı.' : 'Malzeme kaydı yok.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Yeni Malzeme Modal */}
      {formAcik && (
        <YeniMalzemeModal
          onKapat={() => setFormAcik(false)}
          onBasarili={() => { setFormAcik(false); qc.invalidateQueries(['malzemeler']) }}
        />
      )}

      {/* Stok Hareketi Modal */}
      {hareketFormAcik && (
        <StokHareketiModal
          malzemeId={hareketFormAcik}
          malzemeAdi={malzemeler.find(m => m.id === hareketFormAcik)?.ad}
          onKapat={() => setHareketFormAcik(null)}
          onBasarili={() => { setHareketFormAcik(null); qc.invalidateQueries(['malzemeler']) }}
        />
      )}
    </div>
  )
}

function YeniMalzemeModal({ onKapat, onBasarili }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { birim: 'adet', minimum_stok: 0, birim_fiyat: 0 }
  })
  const mutation = useMutation({
    mutationFn: (data) => api.post('/stok/', data),
    onSuccess: onBasarili,
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Yeni Malzeme</h3>
          <button onClick={onKapat}><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Malzeme Adı *</label>
              <input {...register('ad', { required: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.ad && <p className="text-red-500 text-xs mt-1">Zorunlu alan.</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kategori</label>
              <input {...register('kategori')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Birim</label>
              <input {...register('birim')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Min. Stok</label>
              <input type="number" step="0.01" {...register('minimum_stok')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Birim Fiyat</label>
              <input type="number" step="0.01" {...register('birim_fiyat')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onKapat}
              className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">İptal</button>
            <button type="submit" disabled={mutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function StokHareketiModal({ malzemeId, malzemeAdi, onKapat, onBasarili }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { hareket_tipi: 'giris', miktar: 1 }
  })
  const mutation = useMutation({
    mutationFn: (data) => api.post('/stok/hareketler/', { ...data, malzeme: malzemeId }),
    onSuccess: onBasarili,
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Stok Hareketi — {malzemeAdi}</h3>
          <button onClick={onKapat}><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Hareket Tipi</label>
            <select {...register('hareket_tipi')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="giris">Giriş</option>
              <option value="cikis">Çıkış</option>
              <option value="duzeltme">Düzeltme (Sayım)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Miktar *</label>
            <input type="number" step="0.01" min="0" {...register('miktar', { required: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tedarikçi</label>
            <input {...register('tedarikci')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onKapat}
              className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">İptal</button>
            <button type="submit" disabled={mutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
