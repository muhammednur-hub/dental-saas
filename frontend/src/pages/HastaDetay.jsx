import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import dayjs from 'dayjs'
import DentalChart from '@/components/DentalChart/DentalChart'

const SEKMELER = ['Genel', 'Anamnez', 'Randevular', 'Diş Haritası', 'Tedavi', 'Dosyalar', 'Fatura']

export default function HastaDetay() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [aktifSekme, setAktifSekme] = useState('Genel')

  const { data: hasta, isLoading } = useQuery({
    queryKey: ['hasta', id],
    queryFn: () => api.get(`/hastalar/${id}/`).then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Başlık */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/hastalar')} className="text-gray-500 hover:text-gray-700">
          ← Geri
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{hasta?.tam_ad}</h1>
          <p className="text-sm text-gray-500">
            {hasta?.telefon} {hasta?.tc_kimlik && `• TC: ${hasta.tc_kimlik}`}
          </p>
        </div>
        <span className={`ml-auto text-xs px-2 py-1 rounded-full font-medium
          ${hasta?.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {hasta?.aktif ? 'Aktif' : 'Pasif'}
        </span>
      </div>

      {/* Sekmeler */}
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {SEKMELER.map(s => (
          <button
            key={s}
            onClick={() => setAktifSekme(s)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px
              ${aktifSekme === s
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Sekme içerikleri */}
      {aktifSekme === 'Genel' && <HastaGenelBilgi hasta={hasta} />}
      {aktifSekme === 'Anamnez' && <HastaAnamnez hastaId={id} />}
      {aktifSekme === 'Randevular' && <HastaRandevular hastaId={id} />}
      {aktifSekme === 'Diş Haritası' && <DentalChart hastaId={id} />}
      {aktifSekme === 'Tedavi' && <HastaTedavi hastaId={id} />}
      {aktifSekme === 'Dosyalar' && <HastaDosyalar hastaId={id} />}
      {aktifSekme === 'Fatura' && <HastaFatura hastaId={id} />}
    </div>
  )
}

function HastaGenelBilgi({ hasta }) {
  const fields = [
    { label: 'Ad Soyad', value: hasta?.tam_ad },
    { label: 'TC Kimlik', value: hasta?.tc_kimlik || '—' },
    { label: 'Doğum Tarihi', value: hasta?.dogum_tarihi ? dayjs(hasta.dogum_tarihi).format('DD.MM.YYYY') : '—' },
    { label: 'Cinsiyet', value: hasta?.cinsiyet === 'E' ? 'Erkek' : hasta?.cinsiyet === 'K' ? 'Kadın' : 'Belirtilmemiş' },
    { label: 'Telefon', value: hasta?.telefon },
    { label: 'Email', value: hasta?.email || '—' },
    { label: 'Kan Grubu', value: hasta?.kan_grubu || '—' },
    { label: 'Adres', value: hasta?.adres || '—' },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="grid grid-cols-2 gap-4">
        {fields.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</dt>
            <dd className="mt-1 text-sm text-gray-900">{value}</dd>
          </div>
        ))}
      </div>
      {hasta?.notlar && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Notlar</dt>
          <dd className="mt-1 text-sm text-gray-900">{hasta.notlar}</dd>
        </div>
      )}
    </div>
  )
}

function HastaAnamnez({ hastaId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['anamnez', hastaId],
    queryFn: () => api.get(`/hastalar/${hastaId}/anamnez/`).then(r => r.data),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>

  const fields = [
    { label: 'Alerjiler', value: data?.alerjiler },
    { label: 'Kullandığı İlaçlar', value: data?.kullanulan_ilaclar },
    { label: 'Kronik Hastalıklar', value: data?.kronik_hastaliklar },
    { label: 'Geçirilen Ameliyatlar', value: data?.gecirmis_ameliyatlar },
    { label: 'Diğer Notlar', value: data?.diger_notlar },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      {fields.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</dt>
          <dd className="mt-1 text-sm text-gray-900">{value || '—'}</dd>
        </div>
      ))}
    </div>
  )
}

function HastaRandevular({ hastaId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['hasta-randevular', hastaId],
    queryFn: () => api.get(`/randevular/?hasta=${hastaId}`).then(r => r.data),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Tarih/Saat</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Doktor</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {(data?.results || []).map(r => (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">{dayjs(r.tarih_saat).format('DD.MM.YYYY HH:mm')}</td>
              <td className="px-4 py-3 text-gray-600">{r.doktor_adi}</td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium
                  ${r.durum === 'bekliyor' ? 'bg-yellow-100 text-yellow-700' : ''}
                  ${r.durum === 'tamamlandi' ? 'bg-green-100 text-green-700' : ''}
                  ${r.durum === 'iptal' ? 'bg-red-100 text-red-700' : ''}
                  ${r.durum === 'gelmedi' ? 'bg-gray-100 text-gray-600' : ''}
                `}>
                  {r.durum}
                </span>
              </td>
            </tr>
          ))}
          {!data?.results?.length && (
            <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">Randevu kaydı yok.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function HastaTedavi({ hastaId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['tedavi-planlari', hastaId],
    queryFn: () => api.get(`/tedavi/planlar/?hasta=${hastaId}`).then(r => r.data),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mt-8" />

  const planlar = data?.results || []

  return (
    <div className="space-y-4">
      {planlar.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
          Tedavi planı yok.
        </div>
      )}
      {planlar.map(plan => (
        <div key={plan.id} className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-800">{plan.baslik}</h4>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Dr. {plan.doktor_adi}</span>
              <span className={`text-xs px-2 py-1 rounded-full font-medium
                ${plan.durum === 'aktif' ? 'bg-blue-100 text-blue-700' : ''}
                ${plan.durum === 'tamamlandi' ? 'bg-green-100 text-green-700' : ''}
                ${plan.durum === 'iptal' ? 'bg-gray-100 text-gray-500' : ''}
              `}>{plan.durum}</span>
            </div>
          </div>
          <div className="space-y-2">
            {(plan.adimlar || []).map(adim => (
              <div key={adim.id} className="flex items-center gap-3 text-sm">
                <span className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0
                  ${adim.tamamlandi ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                  {adim.tamamlandi && <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-white" fill="none"><path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5"/></svg>}
                </span>
                <span className={adim.tamamlandi ? 'line-through text-gray-400' : 'text-gray-700'}>
                  {adim.islem_adi}
                  {adim.dis_no && <span className="ml-1 text-gray-400">(Diş {adim.dis_no})</span>}
                </span>
                <span className="ml-auto text-gray-500">{Number(adim.tahmini_fiyat).toLocaleString('tr-TR')} ₺</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 text-right text-sm font-medium text-gray-700">
            Toplam: {Number(plan.toplam_fiyat).toLocaleString('tr-TR')} ₺
          </div>
        </div>
      ))}
    </div>
  )
}

function HastaDosyalar({ hastaId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['hasta-dosyalar', hastaId],
    queryFn: () => api.get(`/dosyalar/hasta/${hastaId}/`).then(r => r.data),
  })
  const [buyukResim, setBuyukResim] = useState(null)

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mt-8" />

  const dosyalar = data?.results || []
  const gorselTipler = ['.jpg', '.jpeg', '.png']

  return (
    <div>
      {dosyalar.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
          Dosya yok.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {dosyalar.map(d => {
            const uzanti = d.dosya_adi?.split('.').pop()?.toLowerCase()
            const gorsel = gorselTipler.includes('.' + uzanti)
            return (
              <div key={d.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div
                  className="aspect-square bg-gray-100 flex items-center justify-center cursor-pointer"
                  onClick={() => gorsel && setBuyukResim(d.dosya_url)}
                >
                  {gorsel ? (
                    <img src={d.dosya_url} alt={d.dosya_adi} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-4xl">📄</div>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-xs font-medium text-gray-700 truncate">{d.dosya_adi}</p>
                  <p className="text-xs text-gray-400">{d.dosya_tipi_display}</p>
                  <a
                    href={d.dosya_url}
                    download
                    className="mt-2 block text-center text-xs text-blue-600 hover:underline"
                  >
                    İndir
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Lightbox */}
      {buyukResim && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setBuyukResim(null)}
        >
          <img src={buyukResim} alt="Büyük görünüm" className="max-h-full max-w-full rounded-lg" />
        </div>
      )}
    </div>
  )
}

function HastaFatura({ hastaId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['hasta-fatura', hastaId],
    queryFn: () => api.get(`/fatura/?hasta=${hastaId}`).then(r => r.data),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mt-8" />

  const faturalar = data?.results || []

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Tarih</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Toplam</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Ödenen</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {faturalar.map(f => (
            <tr key={f.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-600">{dayjs(f.olusturulma).format('DD.MM.YYYY')}</td>
              <td className="px-4 py-3 font-medium">{Number(f.toplam).toLocaleString('tr-TR')} ₺</td>
              <td className="px-4 py-3 text-green-600">{Number(f.odenen).toLocaleString('tr-TR')} ₺</td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium
                  ${f.durum === 'odendi' ? 'bg-green-100 text-green-700' : ''}
                  ${f.durum === 'bekliyor' ? 'bg-yellow-100 text-yellow-700' : ''}
                  ${f.durum === 'kismi' ? 'bg-orange-100 text-orange-700' : ''}
                `}>{f.durum}</span>
              </td>
              <td className="px-4 py-3">
                <a
                  href={`/api/fatura/${f.id}/pdf/`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  PDF
                </a>
              </td>
            </tr>
          ))}
          {!faturalar.length && (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Fatura yok.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
