import { CSSProperties, KeyboardEvent } from 'react'
import { BIOLOGY_RW } from '../../data/biologyRw'
import { SYSTEMS, SystemKey } from '../../data/bodySystems'
import { useI18n } from '../../i18n/LanguageContext'

function organTitle(lang: string, system: SystemKey, id: string): string {
  const english = SYSTEMS[system].organs[id]?.name ?? id
  if (lang !== 'rw') return english
  return BIOLOGY_RW[system].organs[id]?.name ?? english
}

interface BodySvgProps {
  sex: 'male' | 'female'
  activeSystem: SystemKey | null
  activeOrgan: string | null
  coMode: boolean
  onSelectOrgan: (system: SystemKey, organ: string) => void
}

// Paths shared by the drawn organ and the moving marker.
const ESOPHAGUS = 'M160 122 C158 156 156 198 158 240 C164 292 178 334 190 368'
const SPINE_SIGNAL = 'M160 58 C160 96 160 132 160 168 L160 188 L160 470'

const ARTERIES = [
  'M198 286 C184 262 166 240 154 218 C146 200 156 184 172 188 L176 248 L178 428',
  'M178 428 C162 468 146 530 136 610 L132 660',
  'M178 428 C196 470 198 540 196 610 L192 660',
  'M156 210 C124 200 96 228 78 286 L70 412',
  'M172 194 C206 184 236 220 252 286 L258 412',
  'M152 206 L146 146',
  'M164 198 L174 144',
]

const VEINS = [
  'M128 660 C140 560 150 470 158 400 L166 324',
  'M198 660 C186 560 176 470 168 404 L162 328',
  'M74 412 C100 346 128 308 158 292',
  'M254 412 C228 346 198 308 176 294',
  'M148 148 C150 178 154 206 158 236',
]

export default function BodySvg({ sex, activeSystem, activeOrgan, coMode, onSelectOrgan }: BodySvgProps) {
  const { lang, t } = useI18n()
  const uid = sex
  const groupActive = (key: SystemKey): boolean =>
    coMode ? key === 'cardiovascular' || key === 'respiratory' : activeSystem === key

  const isSel = (sys: SystemKey, organ: string): boolean =>
    !coMode && activeSystem === sys && activeOrgan === organ

  const organClass = (sys: SystemKey, organ: string, extra = ''): string =>
    `organ-shape${extra ? ` ${extra}` : ''}${isSel(sys, organ) ? ' organ-selected' : ''}`

  const organProps = (sys: SystemKey, organ: string) => ({
    onClick: () => onSelectOrgan(sys, organ),
    onKeyDown: (event: KeyboardEvent<SVGElement>) => {
      if (!groupActive(sys)) return
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      onSelectOrgan(sys, organ)
    },
    tabIndex: groupActive(sys) ? 0 : -1,
    role: 'button' as const,
    'aria-pressed': isSel(sys, organ),
  })

  const svgClass = `${activeSystem || coMode ? 'system-focus' : ''}${coMode ? ' co-highlight' : ''}`
  const showBlood = groupActive('cardiovascular')
  const showNerves = activeSystem === 'nervous'
  const showFood = activeSystem === 'digestive'

  const motionStyle = {
    '--signal-path': `"${SPINE_SIGNAL}"`,
    '--food-path': `"${ESOPHAGUS}"`,
  } as CSSProperties

  return (
    <svg
      className={`anatomy-figure ${svgClass}`}
      viewBox="0 0 320 760"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={sex === 'female' ? t('bio.female') : t('bio.male')}
      style={motionStyle}
    >
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3d2b8" />
          <stop offset="42%" stopColor="#e0b08c" />
          <stop offset="100%" stopColor="#c48968" />
        </linearGradient>
        <radialGradient id={`${uid}-face`} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#f6d7c0" />
          <stop offset="70%" stopColor="#e2b292" />
          <stop offset="100%" stopColor="#c48968" />
        </radialGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b271c" />
          <stop offset="100%" stopColor="#1c120e" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.28" />
        </filter>
      </defs>

      <ellipse className="ground-shadow" cx="160" cy="724" rx="78" ry="10" />

      <g className="body-outline" filter={`url(#${uid}-shadow)`}>
        <path className="limb" d={LEFT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={RIGHT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={sex === 'female' ? FEMALE_LEFT_LEG : LEFT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={sex === 'female' ? FEMALE_RIGHT_LEG : RIGHT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="torso" d={sex === 'female' ? FEMALE_TORSO : TORSO} fill={`url(#${uid}-skin)`} />
        <path className="neck" d="M144 118 C142 132 140 146 142 162 L178 162 C180 146 178 132 176 118 Z" fill={`url(#${uid}-skin)`} />
        <ellipse cx="122" cy="78" rx="8" ry="13" fill="#d7a484" />
        <ellipse cx="198" cy="78" rx="8" ry="13" fill="#d7a484" />
        {sex === 'female' ? (
          <path
            d="M124 78 C108 28 132 8 164 12 C198 8 214 36 202 78 C214 48 196 132 180 176 C164 128 150 128 134 176 C118 132 106 52 124 78 Z"
            fill={`url(#${uid}-hair)`}
          />
        ) : null}
        <ellipse cx="160" cy="74" rx="38" ry="46" fill={`url(#${uid}-face)`} />
        {sex === 'male' ? (
          <path
            d="M126 70 C124 36 142 22 168 24 C196 26 206 48 200 74 C192 48 174 40 154 44 C140 48 132 58 126 70 Z"
            fill={`url(#${uid}-hair)`}
          />
        ) : null}
        <path d="M136 62 Q146 58 154 64" fill="none" stroke="#6b4a38" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M166 64 Q176 58 186 64" fill="none" stroke="#6b4a38" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="146" cy="74" rx="7.5" ry="4.6" fill="#f8f1ea" />
        <ellipse cx="174" cy="74" rx="7.5" ry="4.6" fill="#f8f1ea" />
        <circle cx="147" cy="74.5" r="2.7" fill="#4a3428" />
        <circle cx="175" cy="74.5" r="2.7" fill="#4a3428" />
        <circle cx="147.8" cy="73.6" r="0.9" fill="#fff" />
        <circle cx="175.8" cy="73.6" r="0.9" fill="#fff" />
        <path d="M160 80 C156 90 155 96 158 100" fill="none" stroke="#b57d64" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M154 101 Q160 105 166 101" fill="none" stroke="#b57d64" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M150 112 Q160 118 170 112 Q160 120 150 112 Z" fill="#c47470" />
        <path d="M118 168 Q160 182 202 168" fill="none" stroke="#c48968" strokeWidth="1.4" opacity="0.7" />
        <path d="M148 250 Q160 258 172 250" fill="none" stroke="#c48968" strokeWidth="1.2" opacity="0.55" />
        <ellipse cx="160" cy="392" rx="3.2" ry="4" fill="#b57d64" opacity="0.55" />
        <path d="M68 414 L62 430 M78 418 L74 434 M88 416 L88 430" fill="none" stroke="#a86d52" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M252 414 L258 430 M242 418 L246 434 M232 416 L232 430" fill="none" stroke="#a86d52" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      <g className={`sys-skeletal system-group${groupActive('skeletal') ? ' active-system' : ''}`} data-system="skeletal">
        <g className={organClass('skeletal', 'skull')} {...organProps('skeletal', 'skull')}>
          <title>{organTitle(lang, 'skeletal', 'skull')}</title>
          <path d="M160 34 C132 34 116 56 118 82 C120 104 132 118 144 122 L148 136 L172 136 L176 122 C188 118 202 104 202 82 C204 56 188 34 160 34 Z" />
          <path d="M154 92 L160 106 L166 92 Z" fill="#2c241c" opacity="0.45" />
          <path d="M146 122 H174" fill="none" stroke="#2c241c" strokeWidth="1.2" opacity="0.45" />
          <ellipse cx="146" cy="78" rx="8" ry="6" fill="#2a241c" opacity="0.4" />
          <ellipse cx="174" cy="78" rx="8" ry="6" fill="#2a241c" opacity="0.4" />
        </g>
        <g className={organClass('skeletal', 'ribcage', 'rib-line')} {...organProps('skeletal', 'ribcage')}>
          <title>{organTitle(lang, 'skeletal', 'ribcage')}</title>
          <path d="M160 196 L160 330" />
          <path d="M160 208 C140 204 122 214 114 230" />
          <path d="M160 208 C180 204 198 214 206 230" />
          <path d="M160 230 C136 226 118 238 110 256" />
          <path d="M160 230 C184 226 202 238 210 256" />
          <path d="M160 254 C138 252 120 266 114 286" />
          <path d="M160 254 C182 252 200 266 206 286" />
          <path d="M160 278 C142 278 126 292 122 310" />
          <path d="M160 278 C178 278 194 292 198 310" />
          <path d="M160 302 C146 306 134 318 132 332" />
          <path d="M160 302 C174 306 186 318 188 332" />
        </g>
        <g className={organClass('skeletal', 'spine')} {...organProps('skeletal', 'spine')}>
          <title>{organTitle(lang, 'skeletal', 'spine')}</title>
          {SPINE_TICKS.map((y) => (
            <ellipse key={y} className="bone-joint" cx="160" cy={y} rx="7" ry="4.2" />
          ))}
        </g>
        <path
          className={organClass('skeletal', 'pelvis')}
          d={sex === 'female' ? FEMALE_PELVIS : MALE_PELVIS}
          {...organProps('skeletal', 'pelvis')}
        >
          <title>{organTitle(lang, 'skeletal', 'pelvis')}</title>
        </path>
        <g className={organClass('skeletal', 'longBones', 'bone-path')} {...organProps('skeletal', 'longBones')}>
          <title>{organTitle(lang, 'skeletal', 'longBones')}</title>
          <path d="M86 188 L74 300" />
          <path d="M74 308 L70 404" />
          <path d="M234 188 L246 300" />
          <path d="M246 308 L250 404" />
          <path d={sex === 'female' ? 'M124 478 L102 620' : 'M128 470 L116 620'} />
          <path d={sex === 'female' ? 'M102 628 L96 690' : 'M116 628 L112 690'} />
          <path d={sex === 'female' ? 'M196 478 L218 620' : 'M192 470 L204 620'} />
          <path d={sex === 'female' ? 'M218 628 L224 690' : 'M204 628 L208 690'} />
          <circle cx="74" cy="304" r="5" className="bone-joint" />
          <circle cx="246" cy="304" r="5" className="bone-joint" />
          <circle cx={sex === 'female' ? '102' : '116'} cy="624" r="5.5" className="bone-joint" />
          <circle cx={sex === 'female' ? '218' : '204'} cy="624" r="5.5" className="bone-joint" />
        </g>
      </g>

      <g className={`sys-nervous system-group${groupActive('nervous') ? ' active-system' : ''}`} data-system="nervous">
        <path
          className={organClass('nervous', 'brain')}
          d="M160 44 C142 42 130 56 132 72 C122 76 120 92 132 100 C138 108 150 108 156 100 C160 108 172 108 178 100 C186 108 200 98 196 84 C206 74 200 58 184 52 C176 44 168 42 160 44 Z"
          {...organProps('nervous', 'brain')}
        >
          <title>{organTitle(lang, 'nervous', 'brain')}</title>
        </path>
        <path d="M160 70 L160 112" fill="none" stroke="#ddd6fe" strokeWidth="1.2" opacity="0.8" />
        <path
          className={organClass('nervous', 'spinalCord', 'nerve-path')}
          d="M160 124 L160 470"
          fill="none"
          {...organProps('nervous', 'spinalCord')}
        >
          <title>{organTitle(lang, 'nervous', 'spinalCord')}</title>
        </path>
        <path
          className={organClass('nervous', 'peripheralNerves', 'nerve-path')}
          d="M160 200 C130 210 100 240 78 300 L72 400 M160 210 C190 220 220 248 246 300 L250 400 M160 430 C144 470 136 540 132 650 M160 430 C178 470 188 540 192 650"
          fill="none"
          {...organProps('nervous', 'peripheralNerves')}
        >
          <title>{organTitle(lang, 'nervous', 'peripheralNerves')}</title>
        </path>
        {showNerves
          ? [0, 0.85, 1.7].map((delay) => (
              <circle key={delay} className="nerve-pulse" r="4.4" style={{ animationDelay: `-${delay}s` }} />
            ))
          : null}
      </g>

      <g className={`sys-respiratory system-group${groupActive('respiratory') ? ' active-system' : ''}`} data-system="respiratory">
        <path
          className={organClass('respiratory', 'trachea', 'airway-path')}
          d="M160 150 L160 228 M160 228 C148 240 132 248 124 268 M160 228 C172 240 186 246 196 262"
          fill="none"
          {...organProps('respiratory', 'trachea')}
        >
          <title>{organTitle(lang, 'respiratory', 'trachea')}</title>
        </path>
        <path
          className={organClass('respiratory', 'lungRight')}
          d="M156 214 C148 198 122 196 110 214 C98 234 96 286 106 328 C114 360 138 368 154 350 C164 334 166 270 156 214 Z"
          {...organProps('respiratory', 'lungRight')}
        >
          <title>{organTitle(lang, 'respiratory', 'lungRight')}</title>
        </path>
        <path
          className={organClass('respiratory', 'lungLeft')}
          d="M176 220 C188 204 212 206 220 226 C228 252 222 304 208 328 C196 346 178 336 174 312 C166 286 166 250 176 232 C180 224 176 220 176 220 Z"
          {...organProps('respiratory', 'lungLeft')}
        >
          <title>{organTitle(lang, 'respiratory', 'lungLeft')}</title>
        </path>
      </g>

      <g className={`sys-cardiovascular system-group${groupActive('cardiovascular') ? ' active-system' : ''}`} data-system="cardiovascular">
        <path
          className={organClass('cardiovascular', 'aorta', 'vessel-path')}
          d={ARTERIES.join(' ')}
          fill="none"
          {...organProps('cardiovascular', 'aorta')}
        >
          <title>{organTitle(lang, 'cardiovascular', 'aorta')}</title>
        </path>
        <path
          className={organClass('cardiovascular', 'venaCava', 'vessel-path')}
          d={VEINS.join(' ')}
          fill="none"
          {...organProps('cardiovascular', 'venaCava')}
        >
          <title>{organTitle(lang, 'cardiovascular', 'venaCava')}</title>
        </path>
        <g className={organClass('cardiovascular', 'heart', 'heart-pulse')} {...organProps('cardiovascular', 'heart')}>
          <title>{organTitle(lang, 'cardiovascular', 'heart')}</title>
          <path d="M196 286 C196 272 212 262 224 272 C238 282 236 304 222 318 C210 332 196 348 196 348 C196 348 182 332 170 318 C156 304 156 282 170 272 C182 262 196 272 196 286 Z" />
          <path d="M196 300 C188 312 184 324 196 334 C208 324 204 312 196 300 Z" fill="#7f1d1d" opacity="0.35" />
        </g>
        {showBlood
          ? ARTERIES.map((d) => <path key={d} className="flow-artery" d={d} />)
          : null}
        {showBlood
          ? VEINS.map((d) => <path key={d} className="flow-vein" d={d} />)
          : null}
      </g>

      <g className={`sys-digestive system-group${groupActive('digestive') ? ' active-system' : ''}`} data-system="digestive">
        <path
          className={organClass('digestive', 'esophagus', 'digest-path')}
          d={ESOPHAGUS}
          fill="none"
          {...organProps('digestive', 'esophagus')}
        >
          <title>{organTitle(lang, 'digestive', 'esophagus')}</title>
        </path>
        <path
          className={organClass('digestive', 'stomach')}
          d="M176 360 C194 346 222 354 226 378 C230 404 214 426 192 428 C174 430 164 410 168 392 C170 376 170 366 176 360 Z"
          {...organProps('digestive', 'stomach')}
        >
          <title>{organTitle(lang, 'digestive', 'stomach')}</title>
        </path>
        <path
          className={organClass('digestive', 'intestines', 'digest-path')}
          d="M136 398 C118 396 112 420 128 434 C146 450 170 442 176 424 C182 406 204 402 214 420 C224 440 204 462 176 460 C146 458 124 442 124 422 C124 406 140 400 154 412 C166 422 180 426 192 412"
          fill="none"
          {...organProps('digestive', 'intestines')}
        >
          <title>{organTitle(lang, 'digestive', 'intestines')}</title>
        </path>
        {showFood
          ? [0, 1.35].map((delay) => (
              <circle key={delay} className="food-bolus" r="5.2" style={{ animationDelay: `-${delay}s` }} />
            ))
          : null}
      </g>

      <g className={`sys-reproductive system-group${groupActive('reproductive') ? ' active-system' : ''}`} data-system="reproductive">
        {sex === 'female' ? (
          <>
            <g className={organClass('reproductive', 'ovaries')} {...organProps('reproductive', 'ovaries')}>
              <title>{organTitle(lang, 'reproductive', 'ovaries')}</title>
              <ellipse cx="138" cy="418" rx="7" ry="10" />
              <ellipse cx="182" cy="418" rx="7" ry="10" />
            </g>
            <path
              className={organClass('reproductive', 'fallopianTubes', 'repro-path')}
              d="M145 418 C152 404 156 410 160 428 M175 418 C168 404 164 410 160 428"
              fill="none"
              {...organProps('reproductive', 'fallopianTubes')}
            >
              <title>{organTitle(lang, 'reproductive', 'fallopianTubes')}</title>
            </path>
            <path
              className={organClass('reproductive', 'uterus')}
              d="M160 424 C148 424 144 436 146 448 C150 462 170 462 174 448 C176 436 172 424 160 424 Z"
              {...organProps('reproductive', 'uterus')}
            >
              <title>{organTitle(lang, 'reproductive', 'uterus')}</title>
            </path>
            <path
              className={organClass('reproductive', 'vagina')}
              d="M154 458 H166 L163 496 H157 Z"
              {...organProps('reproductive', 'vagina')}
            >
              <title>{organTitle(lang, 'reproductive', 'vagina')}</title>
            </path>
          </>
        ) : (
          <>
            <ellipse
              className={organClass('reproductive', 'prostate')}
              cx="160"
              cy="422"
              rx="11"
              ry="7"
              {...organProps('reproductive', 'prostate')}
            >
              <title>{organTitle(lang, 'reproductive', 'prostate')}</title>
            </ellipse>
            <path
              className={organClass('reproductive', 'vasDeferens', 'repro-path')}
              d="M151 476 C144 456 146 436 154 424 M169 476 C176 456 174 436 166 424"
              fill="none"
              {...organProps('reproductive', 'vasDeferens')}
            >
              <title>{organTitle(lang, 'reproductive', 'vasDeferens')}</title>
            </path>
            <path
              className={organClass('reproductive', 'penis')}
              d="M155 436 H165 V472 Q160 480 155 472 Z"
              {...organProps('reproductive', 'penis')}
            >
              <title>{organTitle(lang, 'reproductive', 'penis')}</title>
            </path>
            <g className={organClass('reproductive', 'testes')} {...organProps('reproductive', 'testes')}>
              <title>{organTitle(lang, 'reproductive', 'testes')}</title>
              <path d="M142 468 Q140 500 160 506 Q180 500 178 468 Q160 476 142 468 Z" />
              <ellipse cx="151" cy="484" rx="6" ry="8" style={{ fill: '#be185d' }} />
              <ellipse cx="169" cy="484" rx="6" ry="8" style={{ fill: '#be185d' }} />
            </g>
          </>
        )}
      </g>
    </svg>
  )
}

const SPINE_TICKS = [168, 186, 204, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 444]

const TORSO =
  'M112 156 C98 170 90 196 88 228 L92 300 C96 348 106 390 118 424 C126 446 140 462 160 466 C180 462 194 446 202 424 C214 390 224 348 228 300 L232 228 C230 196 222 170 208 156 C190 140 130 140 112 156 Z'

const FEMALE_TORSO =
  'M116 158 C104 172 98 198 100 230 L96 308 C98 362 104 404 108 440 C118 468 138 486 160 490 C182 486 202 468 212 440 C216 404 222 362 224 308 L220 230 C222 198 216 172 204 158 C188 140 132 140 116 158 Z'

const MALE_PELVIS =
  'M118 430 C124 408 144 400 160 404 C176 400 196 408 202 430 C196 452 176 464 160 458 C144 464 124 452 118 430 Z'

const FEMALE_PELVIS =
  'M104 434 C112 404 136 392 160 398 C184 392 208 404 216 434 C208 464 180 480 160 474 C140 480 112 464 104 434 Z'

const LEFT_ARM =
  'M114 166 C92 176 76 200 70 238 C64 280 58 328 62 368 C64 392 54 406 64 418 C78 432 102 424 108 406 C112 390 108 366 112 334 C116 294 120 252 126 214 C130 188 124 172 116 164 Z'

const RIGHT_ARM =
  'M206 166 C228 176 244 200 250 238 C256 280 262 328 258 368 C256 392 266 406 256 418 C242 432 218 424 212 406 C208 390 212 366 208 334 C204 294 200 252 194 214 C190 188 196 172 204 164 Z'

const LEFT_LEG =
  'M122 456 C114 508 106 558 110 602 C114 636 108 664 102 690 L78 706 L150 712 L154 674 C158 632 156 582 160 528 L164 466 Z'

const RIGHT_LEG =
  'M198 456 C206 508 214 558 210 602 C206 636 212 664 218 690 L242 706 L170 712 L166 674 C162 632 164 582 160 528 L156 466 Z'

const FEMALE_LEFT_LEG =
  'M118 468 C108 516 98 566 104 608 C108 642 100 668 94 694 L68 710 L146 716 L150 676 C154 634 152 582 156 532 L158 478 Z'

const FEMALE_RIGHT_LEG =
  'M202 468 C212 516 222 566 216 608 C212 642 220 668 226 694 L252 710 L174 716 L170 676 C166 634 168 582 164 532 L162 478 Z'
