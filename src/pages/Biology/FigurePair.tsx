import { useI18n } from '../../i18n/LanguageContext'

function ClothedBody({ cx, female }: { cx: number; female: boolean }) {
  const skin = '#e4b898'
  const shirt = female ? '#6d5ca8' : '#2f6f93'
  const legs = female ? '#3a3358' : '#243044'
  const hair = '#2a1c14'
  return (
    <g>
      <ellipse cx={cx} cy={700} rx={46} ry={8} fill="rgba(0,0,0,0.28)" />
      <path d={`M${cx - 18} 430 C${cx - 28} 520 ${cx - 24} 600 ${cx - 20} 660 L${cx - 28} 692 L${cx - 4} 696 L${cx - 2} 650 L${cx} 470 Z`} fill={legs} />
      <path d={`M${cx + 18} 430 C${cx + 28} 520 ${cx + 24} 600 ${cx + 20} 660 L${cx + 28} 692 L${cx + 4} 696 L${cx + 2} 650 L${cx} 470 Z`} fill={legs} />
      <path d={`M${cx - 22} 655 H${cx - 6} L${cx - 4} 694 H${cx - 30} Z`} fill="#1c1917" />
      <path d={`M${cx + 6} 655 H${cx + 22} L${cx + 30} 694 H${cx + 4} Z`} fill="#1c1917" />
      <path
        d={
          female
            ? `M${cx - 34} 168 C${cx - 48} 190 ${cx - 40} 250 ${cx - 46} 330 C${cx - 50} 390 ${cx - 58} 450 ${cx - 36} 470 L${cx + 36} 470 C${cx + 58} 450 ${cx + 50} 390 ${cx + 46} 330 C${cx + 40} 250 ${cx + 48} 190 ${cx + 34} 168 C${cx + 16} 150 ${cx - 16} 150 ${cx - 34} 168 Z`
            : `M${cx - 46} 164 C${cx - 54} 190 ${cx - 42} 250 ${cx - 36} 330 C${cx - 32} 390 ${cx - 28} 440 ${cx - 22} 468 L${cx + 22} 468 C${cx + 28} 440 ${cx + 32} 390 ${cx + 36} 330 C${cx + 42} 250 ${cx + 54} 190 ${cx + 46} 164 C${cx + 20} 146 ${cx - 20} 146 ${cx - 46} 164 Z`
        }
        fill={shirt}
      />
      <path d={`M${cx - 20} 168 C${cx - 62} 188 ${cx - 70} 250 ${cx - 58} 330`} fill="none" stroke={shirt} strokeWidth={18} strokeLinecap="round" />
      <path d={`M${cx + 20} 168 C${cx + 62} 188 ${cx + 70} 250 ${cx + 58} 330`} fill="none" stroke={shirt} strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={cx - 58} cy={338} rx={10} ry={12} fill={skin} />
      <ellipse cx={cx + 58} cy={338} rx={10} ry={12} fill={skin} />
      <path d={`M${cx - 11} 132 H${cx + 11} L${cx + 9} 164 H${cx - 9} Z`} fill={skin} />
      <path d={`M${cx} 48 C${cx - 26} 50 ${cx - 30} 78 ${cx - 28} 100 C${cx - 26} 122 ${cx - 14} 132 ${cx} 134 C${cx + 14} 132 ${cx + 26} 122 ${cx + 28} 100 C${cx + 30} 78 ${cx + 26} 50 ${cx} 48 Z`} fill={skin} />
      {female ? (
        <path d={`M${cx - 24} 78 C${cx - 36} 20 ${cx + 36} 18 ${cx + 26} 80 C${cx + 40} 36 ${cx + 28} 140 ${cx + 16} 168 C${cx + 4} 120 ${cx - 4} 120 ${cx - 16} 168 C${cx - 30} 140 ${cx - 42} 36 ${cx - 24} 78 Z`} fill={hair} />
      ) : (
        <path d={`M${cx - 26} 62 C${cx - 18} 28 ${cx + 22} 26 ${cx + 28} 64 C${cx + 16} 42 ${cx - 14} 42 ${cx - 26} 62 Z`} fill={hair} />
      )}
      <ellipse cx={cx - 9} cy={92} rx={2.2} ry={2.4} fill="#3b271c" />
      <ellipse cx={cx + 9} cy={92} rx={2.2} ry={2.4} fill="#3b271c" />
      <path d={`M${cx} 100 C${cx - 2} 108 ${cx - 1} 112 ${cx + 1} 114`} fill="none" stroke="#b57d64" strokeWidth={1.3} />
      <path d={`M${cx - 7} 122 Q${cx} 128 ${cx + 7} 122`} fill="none" stroke="#a86d52" strokeWidth={1.4} strokeLinecap="round" />
    </g>
  )
}

export function ClothedFigures() {
  const { t } = useI18n()
  return (
    <svg className="figure-pair" viewBox="0 0 680 740" role="img" aria-label={t('bio.clothedLabel')}>
      <ClothedBody cx={170} female={false} />
      <ClothedBody cx={510} female />
      <text x={170} y={724} textAnchor="middle" className="figure-label">{t('bio.male')}</text>
      <text x={510} y={724} textAnchor="middle" className="figure-label">{t('bio.female')}</text>
    </svg>
  )
}
