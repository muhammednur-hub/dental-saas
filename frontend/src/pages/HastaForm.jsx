import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '@/lib/axios'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'

const schema = z.object({
  ad: z.string().min(1, 'Ad zorunludur'),
  soyad: z.string().min(1, 'Soyad zorunludur'),
  telefon: z.string().min(10, 'Geçerli bir telefon girin'),
  email: z.string().email('Geçerli email girin').or(z.literal('')).optional(),
  tc_kimlik: z.string().max(11).optional(),
  dogum_tarihi: z.string().optional(),
  cinsiyet: z.enum(['E', 'K', 'B']).optional(),
  kan_grubu: z.string().optional(),
  adres: z.string().optional(),
  notlar: z.string().optional(),
})

function FormField({ label, name, register, errors, type = 'text', ...rest }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        {...register(name)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        {...rest}
      />
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
    </div>
  )
}

export default function HastaForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const isEdit = Boolean(id)

  const { data: hasta } = useQuery({
    queryKey: ['hasta', id],
    queryFn: () => api.get(`/hastalar/${id}/`).then(r => r.data),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (hasta) reset(hasta)
  }, [hasta])

  const mutation = useMutation({
    mutationFn: (data) => isEdit
      ? api.patch(`/hastalar/${id}/`, data)
      : api.post('/hastalar/', data),
    onSuccess: (res) => {
      qc.invalidateQueries(['hastalar'])
      navigate(`/hastalar/${res.data.id}`)
    },
  })

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">← Geri</button>
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? 'Hasta Düzenle' : 'Yeni Hasta'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Ad *" name="ad" register={register} errors={errors} />
          <FormField label="Soyad *" name="soyad" register={register} errors={errors} />
          <FormField label="Telefon *" name="telefon" register={register} errors={errors} />
          <FormField label="Email" name="email" register={register} errors={errors} type="email" />
          <FormField label="TC Kimlik" name="tc_kimlik" register={register} errors={errors} />
          <FormField label="Doğum Tarihi" name="dogum_tarihi" register={register} errors={errors} type="date" />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cinsiyet</label>
            <select {...register('cinsiyet')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
              <option value="B">Belirtilmemiş</option>
              <option value="E">Erkek</option>
              <option value="K">Kadın</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kan Grubu</label>
            <select {...register('kan_grubu')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
              <option value="">Bilinmiyor</option>
              {['A+','A-','B+','B-','AB+','AB-','0+','0-'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Adres</label>
          <textarea {...register('adres')} rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
          <textarea {...register('notlar')} rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
        </div>

        {mutation.isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            Bir hata oluştu. Lütfen tekrar deneyin.
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || mutation.isPending}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {mutation.isPending && <Loader2 size={16} className="animate-spin" />}
            {isEdit ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </form>
    </div>
  )
}
