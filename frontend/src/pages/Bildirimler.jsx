import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/tr'
dayjs.extend(relativeTime)
dayjs.locale('tr')

const TIP_RENK = {
  yeni_randevu: 'bg-blue-100 text-blue-700',
  randevu_iptal: 'bg-red-100 text-red-700',
  dusuk_stok: 'bg-orange-100 text-orange-700',
  gecikmi_taksit: 'bg-red-100 text-red-700',
  chatbot_mesaj: 'bg-green-100 text-green-700',
  genel: 'bg-gray-100 text-gray-600',
}

export default function Bildirimler() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['bildirimler'],
    queryFn: () => api.get('/bildirim/').then(r => r.data),
  })

  const tumuOku = useMutation({
    mutationFn: () => api.post('/bildirim/tumu-oku/'),
    onSuccess: () => qc.invalidateQueries(['bildirimler']),
  })

  const tekOku = useMutation({
    mutationFn: (id) => api.post(`/bildirim/${id}/oku/`),
    onSuccess: () => qc.invalidateQueries(['bildirimler']),
  })

  const okunmamislar = (data?.results || []).filter(b => !b.okundu)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bildirimler</h1>
          {okunmamislar.length > 0 && (
            <p className="text-sm text-gray-500">{okunmamislar.length} okunmamış bildirim</p>
          )}
        </div>
        {okunmamislar.length > 0 && (
          <button
            onClick={() => tumuOku.mutate()}
            className="text-sm text-blue-600 hover:underline"
          >
            Tümünü okundu işaretle
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (data?.results || []).length === 0 ? (
          <div className="py-12 text-center text-gray-500">Bildirim yok.</div>
        ) : (
          (data?.results || []).map((b) => (
            <div
              key={b.id}
              onClick={() => !b.okundu && tekOku.mutate(b.id)}
              className={`flex items-start gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors
                ${!b.okundu ? 'bg-blue-50' : ''}`}
            >
              <div className={`mt-0.5 text-xs px-2 py-1 rounded-full font-medium shrink-0 ${TIP_RENK[b.tip]}`}>
                {b.tip_display}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!b.okundu ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                  {b.mesaj}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {dayjs(b.olusturulma).fromNow()}
                </p>
              </div>
              {!b.okundu && (
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0"></div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
