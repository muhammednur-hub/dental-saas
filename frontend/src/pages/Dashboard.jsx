import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Calendar, Users, TrendingUp, AlertCircle, Clock } from 'lucide-react'
import dayjs from 'dayjs'
import 'dayjs/locale/tr'
dayjs.locale('tr')

const DURUM_RENK = {
  bekliyor: '#f59e0b',
  tamamlandi: '#10b981',
  iptal: '#ef4444',
  gelmedi: '#6b7280',
}

function StatCard({ icon: Icon, label, value, color = 'blue', sub }) {
  const renkler = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${renkler[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard/').then(r => r.data),
    refetchInterval: 60000,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const durumData = (data?.durum_dagilimi || []).map(d => ({
    name: d.durum.charAt(0).toUpperCase() + d.durum.slice(1),
    value: d.sayi,
    fill: DURUM_RENK[d.durum] || '#94a3b8',
  }))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">{dayjs().format('DD MMMM YYYY, dddd')}</p>
      </div>

      {/* Stat kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar} label="Bugünkü Randevular" value={data?.bugun_randevu_sayisi ?? 0} color="blue" />
        <StatCard icon={Users} label="Bu Hafta Randevu" value={data?.bu_hafta_randevu_sayisi ?? 0} color="green" />
        <StatCard icon={TrendingUp} label="Bu Ay Gelir" value={`${(data?.bu_ay_gelir ?? 0).toLocaleString('tr-TR')} ₺`} color="yellow" />
        <StatCard icon={AlertCircle} label="Bekleyen Fatura" value={`${(data?.bekleyen_fatura_tutari ?? 0).toLocaleString('tr-TR')} ₺`} color="red"
          sub={`${data?.bugun_gelmedi_sayisi ?? 0} kişi bugün gelmedi`} />
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Aylık randevu */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Aylık Randevu Sayısı</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.aylik_veriler}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="ay" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="randevu_sayisi" name="Randevu" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Aylık gelir */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Aylık Gelir (₺)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data?.aylik_veriler}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="ay" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v.toLocaleString('tr-TR')} ₺`} />
              <Line type="monotone" dataKey="gelir" name="Gelir" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Durum dağılımı */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Randevu Durum Dağılımı</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={durumData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {durumData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Son randevular */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Son Randevular</h2>
          <div className="space-y-3">
            {(data?.son_randevular || []).map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800">{r.hasta_adi}</p>
                  <p className="text-xs text-gray-500">{r.doktor_adi} • {dayjs(r.tarih_saat).format('DD.MM.YYYY HH:mm')}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium
                  ${r.durum === 'bekliyor' ? 'bg-yellow-100 text-yellow-700' : ''}
                  ${r.durum === 'tamamlandi' ? 'bg-green-100 text-green-700' : ''}
                  ${r.durum === 'iptal' ? 'bg-red-100 text-red-700' : ''}
                  ${r.durum === 'gelmedi' ? 'bg-gray-100 text-gray-600' : ''}
                `}>
                  {r.durum}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
