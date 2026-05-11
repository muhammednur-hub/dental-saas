import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import dayjs from 'dayjs'
import { Plus, ChevronLeft, ChevronRight, Clock } from 'lucide-react'

const DURUM_BADGE = {
  bekliyor: 'bg-yellow-100 text-yellow-700',
  tamamlandi: 'bg-green-100 text-green-700',
  iptal: 'bg-red-100 text-red-700',
  gelmedi: 'bg-gray-100 text-gray-600',
}

export default function Randevular() {
  const [seciliTarih, setSeciliTarih] = useState(dayjs().format('YYYY-MM-DD'))
  const [gorununum, setGorunum] = useState('gun')
  const qc = useQueryClient()

  const tarihBaslangic = gorununum === 'gun'
    ? seciliTarih
    : dayjs(seciliTarih).startOf('week').format('YYYY-MM-DD')
  const tarihBitis = gorununum === 'gun'
    ? seciliTarih
    : dayjs(seciliTarih).endOf('week').format('YYYY-MM-DD')

  const { data, isLoading } = useQuery({
    queryKey: ['randevular', tarihBaslangic, tarihBitis],
    queryFn: () => api.get(`/randevular/?tarih_baslangic=${tarihBaslangic}&tarih_bitis=${tarihBitis}`).then(r => r.data),
  })

  const durumGuncelle = useMutation({
    mutationFn: ({ id, durum }) => api.patch(`/randevular/${id}/`, { durum }),
    onSuccess: () => qc.invalidateQueries(['randevular']),
  })

  const oncekiGun = () => setSeciliTarih(dayjs(seciliTarih).subtract(1, 'day').format('YYYY-MM-DD'))
  const sonrakiGun = () => setSeciliTarih(dayjs(seciliTarih).add(1, 'day').format('YYYY-MM-DD'))

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Randevular</h1>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} />
          Yeni Randevu
        </button>
      </div>

      {/* Tarih navigasyonu */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1">
          {['gun', 'hafta'].map(g => (
            <button
              key={g}
              onClick={() => setGorunum(g)}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors
                ${gorununum === g ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {g === 'gun' ? 'Günlük' : 'Haftalık'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={oncekiGun} className="p-1.5 rounded-lg hover:bg-gray-100 border border-gray-200">
            <ChevronLeft size={16} />
          </button>
          <span className="font-medium text-gray-700 min-w-[140px] text-center">
            {dayjs(seciliTarih).format('DD MMMM YYYY')}
          </span>
          <button onClick={sonrakiGun} className="p-1.5 rounded-lg hover:bg-gray-100 border border-gray-200">
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setSeciliTarih(dayjs().format('YYYY-MM-DD'))}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Bugün
          </button>
        </div>
      </div>

      {/* Randevu listesi */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Saat</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Hasta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Doktor</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Süre</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data?.results || []).map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 font-medium text-gray-800">
                      <Clock size={13} className="text-gray-400" />
                      {dayjs(r.tarih_saat).format('HH:mm')}
                    </div>
                    {gorununum === 'hafta' && (
                      <p className="text-xs text-gray-500">{dayjs(r.tarih_saat).format('DD.MM')}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.hasta_adi}</td>
                  <td className="px-4 py-3 text-gray-600">{r.doktor_adi}</td>
                  <td className="px-4 py-3 text-gray-600">{r.sure} dk</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${DURUM_BADGE[r.durum]}`}>
                      {r.durum}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={r.durum}
                      onChange={(e) => durumGuncelle.mutate({ id: r.id, durum: e.target.value })}
                      className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none"
                    >
                      <option value="bekliyor">Bekliyor</option>
                      <option value="tamamlandi">Tamamlandı</option>
                      <option value="iptal">İptal</option>
                      <option value="gelmedi">Gelmedi</option>
                    </select>
                  </td>
                </tr>
              ))}
              {!data?.results?.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                    Bu tarihte randevu bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
