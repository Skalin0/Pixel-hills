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

// Anterior view. The person's right is the viewer's left.
const ESOPHAGUS = 'M160 138 C160 176 158 230 160 286 C166 318 176 338 188 356'
const SPINE_SIGNAL = 'M160 112 L160 156 L160 448'

const ARTERIES = [
  'M174 222 C168 200 164 178 160 160',
  'M160 160 C144 150 120 160 100 184 L82 250 L68 330 L58 410',
  'M166 158 C186 146 208 156 222 180 L238 250 L252 330 L262 410',
  'M180 248 L184 340 L176 420',
  'M176 420 C156 450 132 500 118 580 L108 680 L102 708',
  'M184 420 C198 460 206 530 204 610 L200 708',
  'M156 156 L148 126',
  'M168 154 L176 124',
]

const VEINS = [
  'M104 708 C120 620 136 530 148 450 L154 280 L156 246',
  'M198 708 C192 620 180 520 168 440 L158 280',
  'M60 410 C86 340 116 286 146 254',
  'M260 410 C230 340 198 286 166 250',
  'M148 128 C150 160 152 196 154 232',
]

const RIGHT_LUNG =
  'M150 172 C128 162 104 174 96 200 C86 232 84 276 94 312 C104 344 126 360 148 354 C160 348 164 326 162 300 C160 266 162 228 156 200 C154 186 152 176 150 172 Z'
const LEFT_LUNG =
  'M178 172 C198 162 224 174 232 204 C242 238 238 280 226 314 C214 340 196 350 182 338 C172 328 176 304 184 282 C174 266 174 240 182 220 C174 202 172 184 178 172 Z'
const HEART =
  'M168 206 C150 204 136 218 134 240 C132 266 146 292 164 312 C178 328 196 336 210 322 C222 308 222 278 210 254 C200 234 192 218 178 210 C174 214 170 206 168 206 Z'
const STOMACH =
  'M198 334 C222 324 242 344 238 370 C234 398 214 422 192 424 C174 426 162 406 166 384 C170 362 178 348 192 342 C180 336 184 322 198 334 Z'
const COLON =
  'M126 448 C116 412 114 376 128 360 L198 354 C216 352 224 370 220 390 L214 432 C210 450 192 458 174 454 C160 450 152 436 154 420 C156 404 168 398 180 404 C192 410 196 422 194 434 C192 444 180 440 170 432 C154 418 146 400 142 380 C136 360 150 356 168 358 C150 362 134 374 132 396 C130 418 134 436 126 448 Z'

export default function BodySvg({ sex, activeSystem, activeOrgan, coMode, onSelectOrgan }: BodySvgProps) {
  const { lang, t } = useI18n()
  const uid = sex
  const female = sex === 'female'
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
      aria-label={female ? t('bio.female') : t('bio.male')}
      style={motionStyle}
    >
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d7c2" />
          <stop offset="45%" stopColor="#e2b494" />
          <stop offset="100%" stopColor="#c48968" />
        </linearGradient>
        <radialGradient id={`${uid}-face`} cx="40%" cy="36%" r="68%">
          <stop offset="0%" stopColor="#f8dcc8" />
          <stop offset="72%" stopColor="#e4b696" />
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

      <ellipse className="ground-shadow" cx="160" cy="728" rx="70" ry="9" />

      <g className="body-outline" filter={`url(#${uid}-shadow)`}>
        <path className="limb" d={female ? FEMALE_LEFT_LEG : LEFT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_RIGHT_LEG : RIGHT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_LEFT_ARM : LEFT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_RIGHT_ARM : RIGHT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="torso" d={female ? FEMALE_TORSO : TORSO} fill={`url(#${uid}-skin)`} />
        <path d={female ? FEMALE_HAIR : MALE_HAIR} fill={`url(#${uid}-hair)`} />
        <path d={female ? 'M146 128 C144 142 144 156 146 168 L174 168 C176 156 176 142 174 128 Z' : 'M144 126 C142 142 142 158 144 170 L176 170 C178 158 178 142 176 126 Z'} fill={`url(#${uid}-skin)`} />
        <path d={HEAD} fill={`url(#${uid}-face)`} />
        <ellipse cx="118" cy="96" rx="6" ry="11" fill="#d7a484" />
        <ellipse cx="202" cy="96" rx="6" ry="11" fill="#d7a484" />
        <path d="M128 78 Q142 74 152 80" fill="none" stroke="#6b4a38" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M168 80 Q178 74 192 78" fill="none" stroke="#6b4a38" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="140" cy="90" rx="5.2" ry="3.1" fill="#f7f1ea" />
        <ellipse cx="180" cy="90" rx="5.2" ry="3.1" fill="#f7f1ea" />
        <circle cx="141" cy="90.4" r="1.8" fill="#3f2a22" />
        <circle cx="181" cy="90.4" r="1.8" fill="#3f2a22" />
        <path d="M160 94 C157 104 156 110 159 114" fill="none" stroke="#b57d64" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M155 114 Q160 117 165 114" fill="none" stroke="#c48b74" strokeWidth="1" strokeLinecap="round" />
        <path d="M148 124 Q160 129 172 124" fill="none" stroke="#a86b62" strokeWidth="1.3" strokeLinecap="round" />
        <path d={female ? 'M96 176 Q160 188 224 176' : 'M78 174 Q160 190 242 174'} fill="none" stroke="#c48968" strokeWidth="1.3" opacity="0.65" />
        <path d={female ? 'M118 300 Q160 308 202 300' : 'M112 312 Q160 320 208 312'} fill="none" stroke="#c48968" strokeWidth="1.1" opacity="0.4" />
        <ellipse cx="160" cy={female ? 368 : 352} rx="2.6" ry="3.4" fill="#b57d64" opacity="0.5" />
      </g>

      <g className={`sys-skeletal system-group${groupActive('skeletal') ? ' active-system' : ''}`} data-system="skeletal">
        <g className={organClass('skeletal', 'skull')} {...organProps('skeletal', 'skull')}>
          <title>{organTitle(lang, 'skeletal', 'skull')}</title>
          <path d="M160 34 C132 36 114 58 118 84 C122 106 136 122 150 130 L154 146 L166 146 L170 130 C184 122 198 106 202 84 C206 58 188 34 160 34 Z" />
          <path d="M136 92 H124 M184 92 H196" fill="none" stroke="#2c241c" strokeWidth="1.6" opacity="0.45" />
          <path d="M152 108 L160 120 L168 108" fill="none" stroke="#2c241c" strokeWidth="1.3" opacity="0.45" />
          <path d="M146 136 Q160 144 174 136" fill="none" stroke="#2c241c" strokeWidth="1.2" opacity="0.4" />
        </g>
        <g className={organClass('skeletal', 'ribcage')} {...organProps('skeletal', 'ribcage')}>
          <title>{organTitle(lang, 'skeletal', 'ribcage')}</title>
          <path d="M154 178 H166 L164 198 H156 Z" />
          <path d="M156 200 H164 L162 286 H158 Z" />
          <path d="M158 288 L160 300 L162 288 Z" />
          <g className="rib-line">
          <path d="M156 188 C132 184 108 198 98 220" />
          <path d="M164 188 C188 184 212 198 222 220" />
          <path d="M156 210 C128 208 104 226 96 252" />
          <path d="M164 210 C192 208 216 226 224 252" />
          <path d="M156 234 C130 236 108 256 102 284" />
          <path d="M164 234 C190 236 212 256 218 284" />
          <path d="M156 258 C136 264 118 286 116 312" />
          <path d="M164 258 C184 264 202 286 204 312" />
          <path d="M158 282 C144 292 132 314 130 336" />
          <path d="M162 282 C176 292 188 314 190 336" />
          <path d="M98 214 Q160 204 222 214" />
          </g>
        </g>
        <g className={organClass('skeletal', 'spine')} {...organProps('skeletal', 'spine')}>
          <title>{organTitle(lang, 'skeletal', 'spine')}</title>
          {SPINE_TICKS.map((y) => (
            <ellipse key={y} className="bone-joint" cx="160" cy={y} rx={y > 360 ? 8 : 6.2} ry="3.6" />
          ))}
        </g>
        <g className={organClass('skeletal', 'pelvis')} {...organProps('skeletal', 'pelvis')}>
          <title>{organTitle(lang, 'skeletal', 'pelvis')}</title>
          <path d={female ? FEMALE_PELVIS : MALE_PELVIS} />
        </g>
        <g className={organClass('skeletal', 'longBones', 'bone-path')} {...organProps('skeletal', 'longBones')}>
          <title>{organTitle(lang, 'skeletal', 'longBones')}</title>
          <path d={female ? 'M104 186 L70 292' : 'M96 184 L58 296'} />
          <path d={female ? 'M66 304 L56 408' : 'M54 308 L44 412'} />
          <path d={female ? 'M216 186 L250 292' : 'M224 184 L262 296'} />
          <path d={female ? 'M254 304 L264 408' : 'M266 308 L276 412'} />
          <path d={female ? 'M132 508 L112 620' : 'M140 478 L116 604'} />
          <path d={female ? 'M110 632 L100 704' : 'M114 616 L104 706'} />
          <path d={female ? 'M188 508 L208 620' : 'M180 478 L204 604'} />
          <path d={female ? 'M210 632 L220 704' : 'M206 616 L216 706'} />
          <circle cx={female ? 70 : 58} cy="296" r="5" className="bone-joint" />
          <circle cx={female ? 250 : 262} cy="296" r="5" className="bone-joint" />
          <circle cx={female ? 112 : 116} cy={female ? 626 : 610} r="5.5" className="bone-joint" />
          <circle cx={female ? 208 : 204} cy={female ? 626 : 610} r="5.5" className="bone-joint" />
        </g>
      </g>

      <g className={`sys-nervous system-group${groupActive('nervous') ? ' active-system' : ''}`} data-system="nervous">
        <g className={organClass('nervous', 'brain')} {...organProps('nervous', 'brain')}>
          <title>{organTitle(lang, 'nervous', 'brain')}</title>
          <path d="M160 48 C140 46 124 62 128 82 C120 94 128 112 146 116 C154 106 160 96 160 86 C160 96 166 106 174 116 C192 112 200 94 192 82 C196 62 180 46 160 48 Z" />
          <path d="M160 56 L160 112" fill="none" stroke="#ddd6fe" strokeWidth="1.2" />
          <path d="M138 74 C148 80 144 94 134 102" fill="none" stroke="#ddd6fe" strokeWidth="1" />
          <path d="M182 74 C172 80 176 94 186 102" fill="none" stroke="#ddd6fe" strokeWidth="1" />
        </g>
        <path
          className={organClass('nervous', 'spinalCord', 'nerve-path')}
          d="M160 124 L160 448"
          fill="none"
          {...organProps('nervous', 'spinalCord')}
        >
          <title>{organTitle(lang, 'nervous', 'spinalCord')}</title>
        </path>
        <path
          className={organClass('nervous', 'peripheralNerves', 'nerve-path')}
          d="M160 196 C132 206 104 236 78 292 L66 400 M160 200 C190 210 220 240 246 292 L256 400 M160 420 C142 470 128 540 118 660 M160 420 C178 470 194 540 204 660"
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
        <g className={organClass('respiratory', 'trachea', 'airway-path')} {...organProps('respiratory', 'trachea')}>
          <title>{organTitle(lang, 'respiratory', 'trachea')}</title>
          <path d="M160 146 L160 214 M160 214 C146 228 128 240 114 262 M160 214 C174 228 192 240 206 260" fill="none" />
          {[158, 172, 186, 200].map((y) => (
            <path key={y} d={`M154 ${y} H166`} fill="none" stroke="#67e8f9" strokeWidth="1.2" />
          ))}
        </g>
        <g className={organClass('respiratory', 'lungRight')} {...organProps('respiratory', 'lungRight')}>
          <title>{organTitle(lang, 'respiratory', 'lungRight')}</title>
          <path d={RIGHT_LUNG} />
          <path d="M108 250 C124 258 140 270 152 292" fill="none" stroke="#0e7490" strokeWidth="1.1" opacity="0.55" />
          <path d="M100 214 C120 228 138 236 154 236" fill="none" stroke="#0e7490" strokeWidth="1.1" opacity="0.55" />
        </g>
        <g className={organClass('respiratory', 'lungLeft')} {...organProps('respiratory', 'lungLeft')}>
          <title>{organTitle(lang, 'respiratory', 'lungLeft')}</title>
          <path d={LEFT_LUNG} />
          <path d="M214 246 C198 258 186 276 176 300" fill="none" stroke="#0e7490" strokeWidth="1.1" opacity="0.55" />
        </g>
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
          <path d={HEART} />
          <path d="M150 252 C166 264 184 286 202 308" fill="none" stroke="#7f1d1d" strokeWidth="1.5" opacity="0.55" />
          <path d="M158 236 C172 244 186 242 196 230" fill="none" stroke="#7f1d1d" strokeWidth="1.2" opacity="0.4" />
        </g>
        {showBlood ? ARTERIES.map((d) => <path key={d} className="flow-artery" d={d} />) : null}
        {showBlood ? VEINS.map((d) => <path key={d} className="flow-vein" d={d} />) : null}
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
        <g className={organClass('digestive', 'stomach')} {...organProps('digestive', 'stomach')}>
          <title>{organTitle(lang, 'digestive', 'stomach')}</title>
          <path d={STOMACH} />
          <path d="M188 356 C196 372 194 392 184 404" fill="none" stroke="#b45309" strokeWidth="1.2" opacity="0.45" />
        </g>
        <path className={organClass('digestive', 'intestines')} d={COLON} {...organProps('digestive', 'intestines')}>
          <title>{organTitle(lang, 'digestive', 'intestines')}</title>
        </path>
        {showFood
          ? [0, 1.35].map((delay) => (
              <circle key={delay} className="food-bolus" r="5.2" style={{ animationDelay: `-${delay}s` }} />
            ))
          : null}
      </g>

      <g className={`sys-reproductive system-group${groupActive('reproductive') ? ' active-system' : ''}`} data-system="reproductive">
        {female ? (
          <>
            <g className={organClass('reproductive', 'ovaries')} {...organProps('reproductive', 'ovaries')}>
              <title>{organTitle(lang, 'reproductive', 'ovaries')}</title>
              <ellipse cx="126" cy="430" rx="7" ry="11" transform="rotate(-18 126 430)" />
              <ellipse cx="194" cy="430" rx="7" ry="11" transform="rotate(18 194 430)" />
            </g>
            <path
              className={organClass('reproductive', 'fallopianTubes', 'repro-path')}
              d="M134 426 C146 410 154 418 160 436 M186 426 C174 410 166 418 160 436"
              fill="none"
              {...organProps('reproductive', 'fallopianTubes')}
            >
              <title>{organTitle(lang, 'reproductive', 'fallopianTubes')}</title>
            </path>
            <path
              className={organClass('reproductive', 'uterus')}
              d="M160 432 C148 434 140 448 142 466 C146 488 174 488 178 466 C180 448 172 434 160 432 Z"
              {...organProps('reproductive', 'uterus')}
            >
              <title>{organTitle(lang, 'reproductive', 'uterus')}</title>
            </path>
            <path
              className={organClass('reproductive', 'vagina')}
              d="M152 484 C154 500 154 516 152 528 H168 C166 516 166 500 168 484 Z"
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
              cy="424"
              rx="11"
              ry="7"
              {...organProps('reproductive', 'prostate')}
            >
              <title>{organTitle(lang, 'reproductive', 'prostate')}</title>
            </ellipse>
            <path
              className={organClass('reproductive', 'vasDeferens', 'repro-path')}
              d="M144 492 C136 464 142 440 152 426 M176 492 C184 464 178 440 168 426"
              fill="none"
              {...organProps('reproductive', 'vasDeferens')}
            >
              <title>{organTitle(lang, 'reproductive', 'vasDeferens')}</title>
            </path>
            <path
              className={organClass('reproductive', 'penis')}
              d="M152 436 H168 C170 458 168 478 166 488 C162 498 158 498 154 488 C152 478 150 458 152 436 Z"
              {...organProps('reproductive', 'penis')}
            >
              <title>{organTitle(lang, 'reproductive', 'penis')}</title>
            </path>
            <g className={organClass('reproductive', 'testes')} {...organProps('reproductive', 'testes')}>
              <title>{organTitle(lang, 'reproductive', 'testes')}</title>
              <path d="M140 478 C138 504 150 522 160 524 C170 522 182 504 180 478 C168 486 152 486 140 478 Z" />
              <ellipse cx="150" cy="498" rx="6.5" ry="9" />
              <ellipse cx="170" cy="498" rx="6.5" ry="9" />
            </g>
          </>
        )}
      </g>
    </svg>
  )
}

const SPINE_TICKS = [158, 176, 194, 214, 234, 254, 274, 294, 314, 334, 354, 374, 394, 414, 436]

const HEAD =
  'M160 36 C134 38 116 56 116 80 C116 100 126 116 140 126 C146 132 150 138 154 142 C158 146 162 146 166 142 C170 138 174 132 180 126 C194 116 204 100 204 80 C204 56 186 36 160 36 Z'

const MALE_HAIR =
  'M118 72 C112 38 140 22 170 24 C202 26 214 48 208 76 C198 50 176 40 154 46 C136 50 124 60 118 72 Z'

const FEMALE_HAIR =
  'M118 70 C100 28 136 12 162 16 C190 12 220 34 204 74 C220 46 208 120 188 188 C176 150 168 148 160 168 C152 148 144 150 132 188 C112 120 98 48 118 70 Z'

const TORSO =
  'M140 150 C118 156 86 162 68 178 C58 190 68 210 84 224 C96 238 104 276 108 316 C112 356 116 396 126 428 C136 456 148 472 160 476 C172 472 184 456 194 428 C204 396 208 356 212 316 C216 276 224 238 236 224 C252 210 262 190 252 178 C234 162 202 156 180 150 C166 144 154 144 140 150 Z'

const FEMALE_TORSO =
  'M146 150 C128 158 102 166 88 180 C78 192 88 212 100 228 C108 246 104 274 102 300 C98 332 104 372 116 410 C126 442 136 468 146 488 C152 500 156 506 160 508 C164 506 168 500 174 488 C184 468 194 442 204 410 C216 372 222 332 218 300 C216 274 212 246 220 228 C232 212 242 192 232 180 C218 166 192 158 174 150 C164 144 156 144 146 150 Z'

const MALE_PELVIS =
  'M116 418 C126 392 146 382 160 388 C174 382 194 392 204 418 C196 446 178 464 160 458 C142 464 124 446 116 418 Z'

const FEMALE_PELVIS =
  'M98 428 C110 396 136 382 160 388 C184 382 210 396 222 428 C212 464 186 488 160 482 C134 488 108 464 98 428 Z'

const LEFT_ARM =
  'M92 168 C60 176 40 210 36 258 C32 308 34 352 40 386 C44 406 32 418 26 430 C22 442 34 454 50 452 C66 450 74 436 76 418 C78 398 70 382 68 352 C66 310 70 260 82 220 C90 196 108 176 124 166 C112 156 100 158 92 168 Z'

const RIGHT_ARM =
  'M228 168 C260 176 280 210 284 258 C288 308 286 352 280 386 C276 406 288 418 294 430 C298 442 286 454 270 452 C254 450 246 436 244 418 C242 398 250 382 252 352 C254 310 250 260 238 220 C230 196 212 176 196 166 C208 156 220 158 228 168 Z'

const FEMALE_LEFT_ARM =
  'M92 180 C70 194 58 226 56 264 C54 302 54 338 60 370 C64 388 54 400 50 412 C46 424 56 434 70 432 C84 430 90 418 92 402 C94 386 88 372 86 348 C84 314 88 274 96 242 C102 216 112 194 124 178 C112 168 100 170 92 180 Z'

const FEMALE_RIGHT_ARM =
  'M228 180 C250 194 262 226 264 264 C266 302 266 338 260 370 C256 388 266 400 270 412 C274 424 264 434 250 432 C236 430 230 418 228 402 C226 386 232 372 234 348 C236 314 232 274 224 242 C218 216 208 194 196 178 C208 168 220 170 228 180 Z'

const LEFT_LEG =
  'M128 460 C112 500 100 544 98 582 C96 616 100 648 106 674 C108 690 98 702 88 710 L70 718 L146 722 L152 694 C156 670 154 640 150 608 C146 572 150 532 156 496 L160 468 Z'

const RIGHT_LEG =
  'M192 460 C208 500 220 544 222 582 C224 616 220 648 214 674 C212 690 222 702 232 710 L250 718 L174 722 L168 694 C164 670 166 640 170 608 C174 572 170 532 164 496 L160 468 Z'

const FEMALE_LEFT_LEG =
  'M136 500 C116 536 104 578 108 616 C110 646 104 672 96 696 L78 712 L150 716 L154 688 C158 660 156 628 152 596 C148 560 152 528 158 508 Z'

const FEMALE_RIGHT_LEG =
  'M184 500 C204 536 216 578 212 616 C210 646 216 672 224 696 L242 712 L170 716 L166 688 C162 660 164 628 168 596 C172 560 168 528 162 508 Z'
