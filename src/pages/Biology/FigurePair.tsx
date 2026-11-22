import { useI18n } from '../../i18n/LanguageContext'

function ClothedBody({ cx, female }: { cx: number; female: boolean }) {
  const skin = '#e4b898'
  const shirt = female ? '#6d5ca8' : '#2f6f93'
  const pants = female ? '#3a3358' : '#243044'
  const hair = '#2a1c14'
  const shirtPath = female
    ? `M${cx - 28} 156 C${cx - 46} 166 ${cx - 36} 196 ${cx - 30} 230 C${cx - 34} 280 ${cx - 22} 330 ${cx - 40} 390 C${cx - 48} 430 ${cx - 36} 468 ${cx - 18} 478 L${cx + 18} 478 C${cx + 36} 468 ${cx + 48} 430 ${cx + 40} 390 C${cx + 22} 330 ${cx + 34} 280 ${cx + 30} 230 C${cx + 36} 196 ${cx + 46} 166 ${cx + 28} 156 C${cx + 12} 146 ${cx - 12} 146 ${cx - 28} 156 Z`
    : `M${cx - 40} 152 C${cx - 58} 164 ${cx - 46} 198 ${cx - 36} 240 C${cx - 32} 300 ${cx - 28} 360 ${cx - 24} 430 L${cx + 24} 430 C${cx + 28} 360 ${cx + 32} 300 ${cx + 36} 240 C${cx + 46} 198 ${cx + 58} 164 ${cx + 40} 152 C${cx + 16} 140 ${cx - 16} 140 ${cx - 40} 152 Z`
  const leftLeg = female
    ? `M${cx - 16} 470 C${cx - 28} 520 ${cx - 24} 590 ${cx - 20} 640 L${cx - 28} 688 L${cx - 2} 692 L${cx} 640 L${cx - 2} 500 Z`
    : `M${cx - 22} 424 C${cx - 30} 500 ${cx - 26} 590 ${cx - 22} 650 L${cx - 30} 692 L${cx - 4} 696 L${cx - 2} 648 L${cx} 460 Z`
  const rightLeg = female
    ? `M${cx + 16} 470 C${cx + 28} 520 ${cx + 24} 590 ${cx + 20} 640 L${cx + 28} 688 L${cx + 2} 692 L${cx} 640 L${cx + 2} 500 Z`
    : `M${cx + 22} 424 C${cx + 30} 500 ${cx + 26} 590 ${cx + 22} 650 L${cx + 30} 692 L${cx + 4} 696 L${cx + 2} 648 L${cx} 460 Z`
  return (
    <g>
      <ellipse cx={cx} cy={708} rx={42} ry={7} fill="rgba(0,0,0,0.28)" />
      <path d={leftLeg} fill={pants} />
      <path d={rightLeg} fill={pants} />
      <path d={`M${cx - 30} 668 H${cx - 8} L${cx - 4} 694 H${cx - 36} Z`} fill="#1c1917" />
      <path d={`M${cx + 8} 668 H${cx + 30} L${cx + 36} 694 H${cx + 4} Z`} fill="#1c1917" />
      <path d={shirtPath} fill={shirt} />
      <path
        d={`M${cx - 34} 164 C${cx - 62} 180 ${cx - 70} 240 ${cx - 58} 320 C${cx - 54} 350 ${cx - 64} 368 ${cx - 70} 378 C${cx - 78} 390 ${cx - 64} 398 ${cx - 54} 388 C${cx - 48} 360 ${cx - 46} 250 ${cx - 24} 190`}
        fill={shirt}
      />
      <path
        d={`M${cx + 34} 164 C${cx + 62} 180 ${cx + 70} 240 ${cx + 58} 320 C${cx + 54} 350 ${cx + 64} 368 ${cx + 70} 378 C${cx + 78} 390 ${cx + 64} 398 ${cx + 54} 388 C${cx + 48} 360 ${cx + 46} 250 ${cx + 24} 190`}
        fill={shirt}
      />
      {female ? (
        <path
          d={`M${cx - 20} 74 C${cx - 32} 28 ${cx + 32} 26 ${cx + 20} 76 C${cx + 34} 42 ${cx + 22} 140 ${cx + 14} 186 C${cx + 4} 128 ${cx - 4} 128 ${cx - 14} 186 C${cx - 22} 140 ${cx - 34} 42 ${cx - 20} 74 Z`}
          fill={hair}
        />
      ) : (
        <path
          d={`M${cx - 24} 68 C${cx - 18} 32 ${cx + 20} 30 ${cx + 26} 70 C${cx + 14} 46 ${cx - 12} 46 ${cx - 24} 68 Z`}
          fill={hair}
        />
      )}
      <path d={`M${cx - 10} 148 H${cx + 10} L${cx + 8} 172 H${cx - 8} Z`} fill={skin} />
      <path
        d={`M${cx} 42 C${cx - 22} 44 ${cx - 26} 68 ${cx - 24} 90 C${cx - 22} 110 ${cx - 12} 124 ${cx} 128 C${cx + 12} 124 ${cx + 22} 110 ${cx + 24} 90 C${cx + 26} 68 ${cx + 22} 44 ${cx} 42 Z`}
        fill={skin}
      />
      <ellipse cx={cx - 16} cy={92} rx={4} ry={8} fill="#d7a484" />
      <ellipse cx={cx + 16} cy={92} rx={4} ry={8} fill="#d7a484" />
      <ellipse cx={cx - 8} cy={96} rx={1.6} ry={1.7} fill="#3b271c" />
      <ellipse cx={cx + 8} cy={96} rx={1.6} ry={1.7} fill="#3b271c" />
      <path d={`M${cx} 102 C${cx - 1.4} 110 ${cx - 0.6} 114 ${cx + 0.8} 116`} fill="none" stroke="#b57d64" strokeWidth={1.2} />
      <path d={`M${cx - 6} 122 Q${cx} 126 ${cx + 6} 122`} fill="none" stroke="#a86d52" strokeWidth={1.2} strokeLinecap="round" />
      <path
        d={`M${cx - 22} 86 C${cx - 18} 46 ${cx + 18} 44 ${cx + 22} 86 C${cx + 8} 64 ${cx - 8} 64 ${cx - 22} 86 Z`}
        fill={hair}
      />
    </g>
  )
}

export function ClothedFigures() {
  const { t } = useI18n()
  return (
    <svg className="figure-pair" viewBox="0 0 680 740" role="img" aria-label={t('bio.clothedLabel')}>
      <ClothedBody cx={170} female={false} />
      <ClothedBody cx={510} female />
      <text x={170} y={724} textAnchor="middle" className="figure-label">
        {t('bio.male')}
      </text>
      <text x={510} y={724} textAnchor="middle" className="figure-label">
        {t('bio.female')}
      </text>
    </svg>
  )
}
