import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '@/lib/axios'
import dayjs from 'dayjs'
import { Plus, FileText, Search, Filter } from 'lucide-react'
import FaturaForm from './FaturaForm'

const DURUM_BADGE = {
  odendi: 'bg-green-100 text-green-700',
  bekliyor: 'bg-yellow-100 text-yellow-700',
  kismi: 'bg-orange-100 text-orange-700',
}

export default function Fatura() {
  const [formAcik, setFormAcik] = useState(false)
  const [filtre, setFiltre] = useState({ durum: '', tarih_baslangic: '', tarih_bitis: '' })
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['faturalar', filtre],
    queryFn: () => {
      const p = new URLSearchParams()
      Object.entries(filtre).forEach(([k, v]) => v && p.append(k, v))
      return api.get(`/fatura/?${p}`).then(r => r.data)
    },
  })

  const faturalar = data?.results || []
  const toplamGelir = faturalar.reduce((s, f) => s + Number(f.odenen), 0)
  const bekleyenTutar = faturalar.filter(f => f.durum !== 'odendi').reduce((s, f) => s + Number(f.kalan ?? (f.toplam - f.odenen)), 0)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Fatura & Ödeme</h1>
        <button
          onClick={() => setFormAcik(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Yeni Fatura
        </button>
      </div>

      {/* Özet kartlar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Toplam Fatura</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{faturalar.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Toplam Tahsilat</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{toplamGelir.toLocaleString('tr-TR')} ₺</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Bekleyen Alacak</p>
          <p className="text-2xl font-bold text-orange-500 mt-1">{bekleyenTutar.toLocaleString('tr-TR')} ₺</p>
        </div>
      </div>

      {/* Filtreler */}
      <div className="flex gap-3 mb-4">
        <select
          value={filtre.durum}
          onChange={e => setFiltre(f => ({...f, durum: e.target.value}))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tüm Durumlar</option>
          <option value="bekliyor">Bekliyor</option>
          <option value="kismi">Kısmi</option>
          <option value="odendi">Ödendi</option>
        </select>
        <input type="date" value={filtre.tarih_baslangic}
          onChange={e => setFiltre(f => ({...f, tarih_baslangic: e.target.value}))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input type="date" value={filtre.tarih_bitis}
          onChange={e => setFiltre(f => ({...f, tarih_bitis: e.target.value}))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {(filtre.durum || filtre.tarih_baslangic || filtre.tarih_bitis) && (
          <button onClick={() => setFiltre({ durum: '', tarih_baslangic: '', tarih_bitis: '' })}
            className="px-3 py-2 text-sm text-gray-500 border border-gray-300 rounded-lg hover:bg-gray-50">
            Temizle
          </button>
        )}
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Fatura #</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Hasta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tarih</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Toplam</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Ödenen</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Kalan</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {faturalar.map(f => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-gray-500">#{f.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{f.hasta_adi}</td>
                  <td className="px-4 py-3 text-gray-500">{dayjs(f.olusturulma).format('DD.MM.YYYY')}</td>
                  <td className="px-4 py-3 text-right">{Number(f.toplam).toLocaleString('tr-TR')} ₺</td>
                  <td className="px-4 py-3 text-right text-green-600">{Number(f.odenen).toLocaleString('tr-TR')} ₺</td>
                  <td className="px-4 py-3 text-right text-orange-500 font-medium">
                    {(Number(f.toplam) - Number(f.odenen)).toLocaleString('tr-TR')} ₺
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${DURUM_BADGE[f.durum]}`}>
                      {f.durum}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`/api/fatura/${f.id}/pdf/`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                    >
                      <FileText size={13} />
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
              {!faturalar.length && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500">
                    Fatura bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Yeni Fatura Modal */}
      {formAcik && (
        <FaturaForm
          onKapat={() => setFormAcik(false)}
          onBasarili={() => { setFormAcik(false); qc.invalidateQueries(['faturalar']) }}
        />
      )}
    </div>
  )
}
