import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '@/lib/axios'
import { Search, Plus, ChevronRight, Phone, User } from 'lucide-react'
import dayjs from 'dayjs'

export default function Hastalar() {
  const [arama, setArama] = useState('')
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['hastalar', arama],
    queryFn: () => api.get(`/hastalar/?search=${arama}`).then(r => r.data),
    keepPreviousData: true,
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Hastalar</h1>
        <Link
          to="/hastalar/yeni"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Yeni Hasta
        </Link>
      </div>

      {/* Arama */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="İsim, telefon veya TC kimlik ile ara..."
          value={arama}
          onChange={(e) => setArama(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Hasta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Telefon</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">TC Kimlik</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data?.results || []).map((hasta) => (
                <tr key={hasta.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User size={14} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{hasta.tam_ad}</p>
                        {hasta.dogum_tarihi && (
                          <p className="text-xs text-gray-500">
                            {dayjs(hasta.dogum_tarihi).format('DD.MM.YYYY')}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <div className="flex items-center gap-1">
                      <Phone size={13} className="text-gray-400" />
                      {hasta.telefon}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{hasta.tc_kimlik || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium
                      ${hasta.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {hasta.aktif ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/hastalar/${hasta.id}`} className="text-blue-600 hover:text-blue-800">
                      <ChevronRight size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
              {!data?.results?.length && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                    {arama ? 'Arama sonucu bulunamadı.' : 'Henüz hasta kaydı yok.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Sayfalama */}
      {data?.count > 20 && (
        <div className="mt-4 text-sm text-gray-500 text-center">
          Toplam {data.count} hasta
        </div>
      )}
    </div>
  )
}
