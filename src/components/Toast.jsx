import React from 'react'
import { CheckCircle, AlertCircle, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function ToastContainer() {
  const { toasts, removeToast } = useApp()
  if (!toasts.length) return null

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-[400px] pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className="bg-slate-800 text-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-white/10 pointer-events-auto toast-enter">
          {t.type === 'error'
            ? <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
            : <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />}
          <p className="flex-1 text-sm font-semibold leading-snug">{t.msg}</p>
          <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
