import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import dayjs from 'dayjs'
import { MessageCircle, CheckCircle, XCircle, Clock } from 'lucide-react'

const DURUM_ICON = {
  gonderildi: <CheckCircle size={14} className="text-green-500" />,
  hata: <XCircle size={14} className="text-red-500" />,
  bekliyor: <Clock size={14} className="text-yellow-500" />,
}

export default function WhatsApp() {
  const [filtre, setFiltre] = useState({ tip: '', durum: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['wp-mesajlar', filtre],
    queryFn: () => {
      const params = new URLSearchParams()
      if (filtre.tip) params.append('tip', filtre.tip)
      if (filtre.durum) params.append('durum', filtre.durum)
      return api.get(`/whatsapp/mesajlar/?${params}`).then(r => r.data)
    },
  })

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <MessageCircle className="text-green-500" />
        <h1 className="text-xl font-bold text-gray-900">WhatsApp Mesaj Logu</h1>
      </div>

      {/* Filtreler */}
      <div className="flex gap-3 mb-4">
        <select
          value={filtre.tip}
          onChange={e => setFiltre(f => ({...f, tip: e.target.value}))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tüm Tipler</option>
          <option value="24saat_hatirlatma">24 Saat Hatırlatma</option>
          <option value="2saat_hatirlatma">2 Saat Hatırlatma</option>
          <option value="randevu_sonrasi">Randevu Sonrası</option>
          <option value="6ay_kontrol">6 Ay Kontrol</option>
          <option value="dogum_gunu">Doğum Günü</option>
          <option value="toplu">Toplu</option>
          <option value="gelen">Gelen</option>
          <option value="giden">Giden</option>
        </select>
        <select
          value={filtre.durum}
          onChange={e => setFiltre(f => ({...f, durum: e.target.value}))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tüm Durumlar</option>
          <option value="gonderildi">Gönderildi</option>
          <option value="hata">Hata</option>
          <option value="bekliyor">Bekliyor</option>
        </select>
      </div>

      {/* Liste */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tarih</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Telefon</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tip</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Mesaj</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data?.results || []).map(m => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {dayjs(m.gonderim_zamani).format('DD.MM.YY HH:mm')}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{m.telefon}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {m.tip_display}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700 max-w-xs truncate">{m.mesaj}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {DURUM_ICON[m.durum]}
                      <span className="text-xs">{m.durum_display}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {!data?.results?.length && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-500">Mesaj kaydı yok.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
