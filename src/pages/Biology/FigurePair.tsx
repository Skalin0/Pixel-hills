import { KeyboardEvent, type ReactNode } from 'react'
import { BIOLOGY_RW } from '../../data/biologyRw'
import { SYSTEMS } from '../../data/bodySystems'
import { useI18n } from '../../i18n/LanguageContext'

function onKey(event: KeyboardEvent<SVGGElement>, action: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  action()
}

function ClothedBody({ cx, female }: { cx: number; female: boolean }) {
  const shirt = female ? '#7c6bb5' : '#3d7ea6'
  const legs = '#243044'
  return (
    <g>
      <ellipse cx={cx} cy={690} rx={52} ry={8} fill="rgba(0,0,0,0.28)" />
      <path d={`M${cx - 16} 640 H${cx - 4} L${cx - 2} 688 H${cx - 22} Z`} fill="#1c1917" />
      <path d={`M${cx + 4} 640 H${cx + 16} L${cx + 22} 688 H${cx + 2} Z`} fill="#1c1917" />
      {female ? (
        <>
          <path d={`M${cx - 14} 430 L${cx - 22} 640 L${cx - 6} 640 L${cx - 4} 450 Z`} fill="#e0b08c" />
          <path d={`M${cx + 14} 430 L${cx + 22} 640 L${cx + 6} 640 L${cx + 4} 450 Z`} fill="#e0b08c" />
          <path d={`M${cx - 46} 292 Q${cx} 276 ${cx + 46} 292 L${cx + 58} 448 Q${cx} 470 ${cx - 58} 448 Z`} fill="#c45c7a" />
        </>
      ) : (
        <path d={`M${cx - 40} 300 Q${cx} 286 ${cx + 40} 300 L${cx + 28} 640 H${cx + 8} L${cx + 4} 390 H${cx - 4} L${cx - 8} 640 H${cx - 28} Z`} fill={legs} />
      )}
      <path d={`M${cx - 18} 150 C${cx - 70} 170 ${cx - 78} 250 ${cx - 62} 310`} fill="none" stroke={shirt} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${cx + 18} 150 C${cx + 70} 170 ${cx + 78} 250 ${cx + 62} 310`} fill="none" stroke={shirt} strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={cx - 62} cy={318} rx={11} ry={13} fill="#e0b08c" />
      <ellipse cx={cx + 62} cy={318} rx={11} ry={13} fill="#e0b08c" />
      <path d={`M${cx - 48} 128 Q${cx} 112 ${cx + 48} 128 L${cx + 42} 300 Q${cx} 318 ${cx - 42} 300 Z`} fill={shirt} />
      <path d={`M${cx - 12} 118 H${cx + 12} L${cx + 10} 142 H${cx - 10} Z`} fill="#e0b08c" />
      <ellipse cx={cx} cy={78} rx={30} ry={36} fill="#e8c3a4" />
      {female ? (
        <path d={`M${cx - 28} 70 C${cx - 40} 20 ${cx + 40} 18 ${cx + 32} 72 C${cx + 48} 40 ${cx + 36} 120 ${cx + 24} 168 C${cx + 8} 120 ${cx - 8} 120 ${cx - 22} 168 C${cx - 36} 120 ${cx - 48} 40 ${cx - 28} 70 Z`} fill="#3b271c" />
      ) : (
        <path d={`M${cx - 28} 58 C${cx - 20} 28 ${cx + 24} 26 ${cx + 30} 60 C${cx + 18} 40 ${cx - 16} 40 ${cx - 28} 58 Z`} fill="#3b271c" />
      )}
      <circle cx={cx - 10} cy={76} r={2.2} fill="#3b271c" />
      <circle cx={cx + 10} cy={76} r={2.2} fill="#3b271c" />
      <path d={`M${cx - 8} 96 Q${cx} 102 ${cx + 8} 96`} fill="none" stroke="#a86d52" strokeWidth={1.4} strokeLinecap="round" />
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

function Organ({
  id,
  label,
  selected,
  onSelect,
  children,
}: {
  id: string
  label: string
  selected: boolean
  onSelect: (organ: string) => void
  children: ReactNode
}) {
  return (
    <g
      className={`organ-shape${selected ? ' organ-selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => onKey(event, () => onSelect(id))}
    >
      <title>{label}</title>
      {children}
    </g>
  )
}

function Outline({ cx }: { cx: number }) {
  return (
    <g className="body-outline" fill="none" stroke="currentColor" strokeWidth={2}>
      <ellipse cx={cx} cy={78} rx={28} ry={34} />
      <path d={`M${cx - 46} 140 Q${cx} 124 ${cx + 46} 140 L${cx + 36} 430 Q${cx} 448 ${cx - 36} 430 Z`} />
      <path d={`M${cx - 18} 150 C${cx - 70} 180 ${cx - 64} 280 ${cx - 50} 330`} />
      <path d={`M${cx + 18} 150 C${cx + 70} 180 ${cx + 64} 280 ${cx + 50} 330`} />
      <path d={`M${cx - 16} 430 L${cx - 22} 660`} />
      <path d={`M${cx + 16} 430 L${cx + 22} 660`} />
    </g>
  )
}

export function ReproductiveFigures({
  activeOrgan,
  onSelect,
}: {
  activeOrgan: string | null
  onSelect: (organ: string) => void
}) {
  const { t, lang } = useI18n()
  const organName = (id: string) =>
    (lang === 'rw' ? BIOLOGY_RW.reproductive.organs[id]?.name : SYSTEMS.reproductive.organs[id]?.name) ?? id
  return (
    <svg className="figure-pair" viewBox="0 0 680 740" role="img" aria-label={t('bio.reproductive')}>
      <Outline cx={170} />
      <Outline cx={510} />
      <g className="repro-organs">
        <Organ id="testes" label={organName('testes')} selected={activeOrgan === 'testes'} onSelect={onSelect}>
          <path d="M140 560 Q138 620 170 630 Q202 620 200 560 Q170 578 140 560 Z" />
          <ellipse cx={152} cy={592} rx={10} ry={14} style={{ fill: '#be185d' }} />
          <ellipse cx={188} cy={592} rx={10} ry={14} style={{ fill: '#be185d' }} />
        </Organ>
        <Organ id="vasDeferens" label={organName('vasDeferens')} selected={activeOrgan === 'vasDeferens'} onSelect={onSelect}>
          <path d="M152 575 C138 520 134 470 152 438 M188 575 C202 520 206 470 188 438" fill="none" />
        </Organ>
        <Organ id="prostate" label={organName('prostate')} selected={activeOrgan === 'prostate'} onSelect={onSelect}>
          <ellipse cx={170} cy={430} rx={18} ry={12} />
        </Organ>
        <Organ id="penis" label={organName('penis')} selected={activeOrgan === 'penis'} onSelect={onSelect}>
          <path d="M163 446 H177 V575 Q170 586 163 575 Z" />
        </Organ>
        <Organ id="ovaries" label={organName('ovaries')} selected={activeOrgan === 'ovaries'} onSelect={onSelect}>
          <ellipse cx={458} cy={430} rx={14} ry={18} />
          <ellipse cx={562} cy={430} rx={14} ry={18} />
        </Organ>
        <Organ id="fallopianTubes" label={organName('fallopianTubes')} selected={activeOrgan === 'fallopianTubes'} onSelect={onSelect}>
          <path d="M472 430 C490 400 500 418 510 455 M548 430 C530 400 520 418 510 455" fill="none" />
        </Organ>
        <Organ id="uterus" label={organName('uterus')} selected={activeOrgan === 'uterus'} onSelect={onSelect}>
          <path d="M510 448 C478 448 470 490 478 520 C488 548 532 548 542 520 C550 490 542 448 510 448 Z" />
        </Organ>
        <Organ id="vagina" label={organName('vagina')} selected={activeOrgan === 'vagina'} onSelect={onSelect}>
          <path d="M496 540 H524 L518 600 H502 Z" />
        </Organ>
      </g>
      <text x={170} y={724} textAnchor="middle" className="figure-label">{t('bio.male')}</text>
      <text x={510} y={724} textAnchor="middle" className="figure-label">{t('bio.female')}</text>
    </svg>
  )
}
