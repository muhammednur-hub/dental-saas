import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { DURUM_RENK } from './toothData'
import { X, Save } from 'lucide-react'

const YUZEYLER = ['okluzal', 'bukkal', 'lingual', 'meziyal', 'distal']

export default function DurumPopup({ disNo, mevcutKayit, onKaydet, onKapat }) {
  const [seciliYuzeyler, setSeciliYuzeyler] = useState(mevcutKayit?.etkilenen_yuzeyler || [])
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      durum: mevcutKayit?.durum || 'saglikli',
      not_alani: mevcutKayit?.not_alani || '',
    }
  })

  useEffect(() => {
    reset({
      durum: mevcutKayit?.durum || 'saglikli',
      not_alani: mevcutKayit?.not_alani || '',
    })
    setSeciliYuzeyler(mevcutKayit?.etkilenen_yuzeyler || [])
  }, [disNo, mevcutKayit])

  const toggleYuzey = (y) => {
    setSeciliYuzeyler(prev =>
      prev.includes(y) ? prev.filter(p => p !== y) : [...prev, y]
    )
  }

  const onSubmit = (data) => {
    onKaydet({ ...data, dis_no: disNo, etkilenen_yuzeyler: seciliYuzeyler })
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        {/* Başlık */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Diş {disNo} — Kayıt</h3>
          <button onClick={onKapat} className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          {/* Durum seçimi */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Durum
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(DURUM_RENK).map(([key, val]) => (
                <label key={key} className="relative cursor-pointer">
                  <input type="radio" value={key} {...register('durum')} className="sr-only peer" />
                  <div className={`
                    flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs font-medium transition-all
                    peer-checked:border-blue-500 peer-checked:bg-blue-50 peer-checked:text-blue-700
                    border-gray-200 text-gray-600 hover:border-gray-300
                  `}>
                    <span
                      className="w-3 h-3 rounded-full border shrink-0"
                      style={{ backgroundColor: val.fill, borderColor: val.stroke }}
                    />
                    {val.label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Etkilenen yüzeyler */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Etkilenen Yüzeyler
            </label>
            <div className="flex flex-wrap gap-2">
              {YUZEYLER.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => toggleYuzey(y)}
                  className={`px-3 py-1 text-xs rounded-full border font-medium transition-colors
                    ${seciliYuzeyler.includes(y)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                    }`}
                >
                  {y.charAt(0).toUpperCase() + y.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Not */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Not
            </label>
            <textarea
              {...register('not_alani')}
              rows={2}
              placeholder="İsteğe bağlı not..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Butonlar */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onKapat}
              className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              İptal
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              <Save size={14} />
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
