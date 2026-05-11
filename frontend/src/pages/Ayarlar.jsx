import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import api from '@/lib/axios'
import { Loader2, Save, Plus, Trash2 } from 'lucide-react'

const SEKMELER = ['Klinik Bilgileri', 'Çalışma Saatleri', 'Tatil Günleri', 'WhatsApp', 'Kullanıcılar']

const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

export default function Ayarlar() {
  const [aktifSekme, setAktifSekme] = useState('Klinik Bilgileri')

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Ayarlar</h1>

      {/* Sekmeler */}
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {SEKMELER.map(s => (
          <button key={s} onClick={() => setAktifSekme(s)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px
              ${aktifSekme === s
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>

      {aktifSekme === 'Klinik Bilgileri' && <KlinikBilgileri />}
      {aktifSekme === 'Çalışma Saatleri' && <CalismaSaatleri />}
      {aktifSekme === 'Tatil Günleri' && <TatilGunleri />}
      {aktifSekme === 'WhatsApp' && <WhatsAppAyarlari />}
      {aktifSekme === 'Kullanıcılar' && <KullaniciYonetimi />}
    </div>
  )
}

function KlinikBilgileri() {
  const qc = useQueryClient()
  const { data: klinik, isLoading } = useQuery({
    queryKey: ['klinik'],
    queryFn: () => api.get('/klinik/').then(r => r.data),
  })

  const { register, handleSubmit, reset } = useForm()

  useEffect(() => { if (klinik) reset(klinik) }, [klinik])

  const mutation = useMutation({
    mutationFn: (data) => api.patch('/klinik/', data),
    onSuccess: () => qc.invalidateQueries(['klinik']),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />

  return (
    <form onSubmit={handleSubmit(d => mutation.mutate(d))}
      className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Klinik Adı *</label>
          <input {...register('ad')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
          <input {...register('telefon')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" {...register('email')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Adres</label>
          <textarea {...register('adres')} rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Varsayılan Randevu Süresi (dk)</label>
          <select {...register('randevu_suresi_varsayilan')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {[15, 20, 30, 45, 60].map(s => <option key={s} value={s}>{s} dakika</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Google Review Linki</label>
          <input {...register('google_review_link')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      {mutation.isSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">
          ✓ Kaydedildi.
        </div>
      )}

      <button type="submit" disabled={mutation.isPending}
        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
        {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        Kaydet
      </button>
    </form>
  )
}

function CalismaSaatleri() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['calisma-gunleri'],
    queryFn: () => api.get('/klinik/calisma-gunleri/').then(r => r.data?.results ?? r.data),
  })

  const mutation = useMutation({
    mutationFn: ({ id, ...data }) => api.patch(`/klinik/calisma-gunleri/${id}/`, data),
    onSuccess: () => qc.invalidateQueries(['calisma-gunleri']),
  })

  if (isLoading) return <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />

  const gunler = (data || []).sort((a, b) => a.gun - b.gun)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg">
      <h3 className="font-semibold text-gray-800 mb-4">Haftalık Çalışma Saatleri</h3>
      <div className="space-y-3">
        {gunler.map(g => (
          <div key={g.id} className="flex items-center gap-4">
            <span className="w-24 text-sm text-gray-700 font-medium">{GUNLER[g.gun]}</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={g.acik} className="sr-only peer"
                onChange={e => mutation.mutate({ id: g.id, acik: e.target.checked })} />
              <div className="w-10 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer peer-checked:after:translate-x-5 after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
            </label>
            {g.acik && (
              <>
                <input type="time" value={g.acilis}
                  onChange={e => mutation.mutate({ id: g.id, acilis: e.target.value })}
                  className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <span className="text-gray-400 text-sm">—</span>
                <input type="time" value={g.kapanis}
                  onChange={e => mutation.mutate({ id: g.id, kapanis: e.target.value })}
                  className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function TatilGunleri() {
  const qc = useQueryClient()
  const [yeniTarih, setYeniTarih] = useState('')
  const [yeniAciklama, setYeniAciklama] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['tatil-gunleri'],
    queryFn: () => api.get('/klinik/tatil-gunleri/').then(r => r.data?.results ?? r.data),
  })

  const ekle = useMutation({
    mutationFn: () => api.post('/klinik/tatil-gunleri/', { tarih: yeniTarih, aciklama: yeniAciklama }),
    onSuccess: () => { qc.invalidateQueries(['tatil-gunleri']); setYeniTarih(''); setYeniAciklama('') },
  })

  const sil = useMutation({
    mutationFn: (id) => api.delete(`/klinik/tatil-gunleri/${id}/`),
    onSuccess: () => qc.invalidateQueries(['tatil-gunleri']),
  })

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg">
      <h3 className="font-semibold text-gray-800 mb-4">Tatil / Kapalı Günler</h3>

      {/* Ekle */}
      <div className="flex gap-2 mb-4">
        <input type="date" value={yeniTarih} onChange={e => setYeniTarih(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input value={yeniAciklama} onChange={e => setYeniAciklama(e.target.value)}
          placeholder="Açıklama (isteğe bağlı)"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={() => yeniTarih && ekle.mutate()}
          disabled={!yeniTarih || ekle.isPending}
          className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:bg-blue-400">
          {ekle.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
          Ekle
        </button>
      </div>

      {/* Liste */}
      {isLoading ? (
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
      ) : (
        <div className="divide-y divide-gray-100">
          {(data || []).map(t => (
            <div key={t.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="text-sm font-medium text-gray-800">{t.tarih}</span>
                {t.aciklama && <span className="ml-2 text-xs text-gray-500">{t.aciklama}</span>}
              </div>
              <button onClick={() => sil.mutate(t.id)}
                className="text-red-400 hover:text-red-600 p-1">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          {!(data || []).length && (
            <p className="text-sm text-gray-400 text-center py-4">Tatil günü tanımlanmamış.</p>
          )}
        </div>
      )}
    </div>
  )
}

function WhatsAppAyarlari() {
  const qc = useQueryClient()
  const { data: klinik } = useQuery({ queryKey: ['klinik'], queryFn: () => api.get('/klinik/').then(r => r.data) })
  const { register, handleSubmit, reset } = useForm()
  useEffect(() => { if (klinik) reset(klinik) }, [klinik])

  const mutation = useMutation({
    mutationFn: (data) => api.patch('/klinik/', data),
    onSuccess: () => qc.invalidateQueries(['klinik']),
  })

  const toggleler = [
    { key: 'wp_hatirlatma_aktif', label: 'WhatsApp Hatırlatmalar (Genel)' },
    { key: 'wp_24saat_aktif', label: '24 Saat Öncesi Hatırlatma' },
    { key: 'wp_2saat_aktif', label: '2 Saat Öncesi Hatırlatma' },
    { key: 'wp_dogumgunu_aktif', label: 'Doğum Günü Mesajı' },
    { key: 'wp_6ay_kontrol_aktif', label: '6 Aylık Kontrol Mesajı' },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg">
      <h3 className="font-semibold text-gray-800 mb-4">WhatsApp Hatırlatma Ayarları</h3>
      <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
        {toggleler.map(({ key, label }) => (
          <label key={key} className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-gray-700">{label}</span>
            <input type="checkbox" {...register(key)} className="w-4 h-4 accent-blue-600 cursor-pointer" />
          </label>
        ))}
        {mutation.isSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm">
            ✓ Kaydedildi.
          </div>
        )}
        <button type="submit" disabled={mutation.isPending}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Kaydet
        </button>
      </form>
    </div>
  )
}

function KullaniciYonetimi() {
  const qc = useQueryClient()
  const [formAcik, setFormAcik] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['kullanicilar'],
    queryFn: () => api.get('/auth/kullanicilar/').then(r => r.data),
  })

  const pasifYap = useMutation({
    mutationFn: (id) => api.patch(`/auth/kullanicilar/${id}/`, { is_active: false }),
    onSuccess: () => qc.invalidateQueries(['kullanicilar']),
  })

  const ROL_BADGE = {
    admin: 'bg-purple-100 text-purple-700',
    doktor: 'bg-blue-100 text-blue-700',
    resepsiyonist: 'bg-green-100 text-green-700',
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Kullanıcılar</h3>
        <button onClick={() => setFormAcik(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium">
          <Plus size={14} /> Kullanıcı Ekle
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (data?.results || []).map(u => (
          <div key={u.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{u.tam_ad}</p>
              <p className="text-xs text-gray-500">{u.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${ROL_BADGE[u.rol]}`}>
                {u.rol}
              </span>
              {u.is_active ? (
                <button onClick={() => pasifYap.mutate(u.id)}
                  className="text-xs text-red-500 hover:underline">Pasife Al</button>
              ) : (
                <span className="text-xs text-gray-400">Pasif</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {formAcik && (
        <YeniKullaniciModal
          onKapat={() => setFormAcik(false)}
          onBasarili={() => { setFormAcik(false); qc.invalidateQueries(['kullanicilar']) }}
        />
      )}
    </div>
  )
}

function YeniKullaniciModal({ onKapat, onBasarili }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  const mutation = useMutation({
    mutationFn: (data) => api.post('/auth/register/', data),
    onSuccess: onBasarili,
  })

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Yeni Kullanıcı</h3>
          <button onClick={onKapat}><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ad *</label>
              <input {...register('ad', { required: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Soyad *</label>
              <input {...register('soyad', { required: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
            <input type="email" {...register('email', { required: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Rol</label>
            <select {...register('rol')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="resepsiyonist">Resepsiyonist</option>
              <option value="doktor">Doktor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Şifre *</label>
            <input type="password" {...register('password', { required: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Şifre Tekrar *</label>
            <input type="password" {...register('password2', { required: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {mutation.isError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">
              Hata oluştu. Email zaten kullanılıyor olabilir.
            </div>
          )}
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
