type BrandProps = {
  light?: boolean
}

export function Brand({ light = false }: BrandProps) {
  return (
    <div className={`inline-flex items-center gap-3 font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-teal-700 shadow-sm" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" />
        </svg>
      </span>
      <span className="text-xl">ClinicalStudyPB</span>
    </div>
  )
}
