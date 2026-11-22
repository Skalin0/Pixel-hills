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
const ESOPHAGUS = 'M160 128 C160 176 160 230 160 290 C164 330 176 352 190 368'
const SPINE_SIGNAL = 'M160 108 L160 168 L160 470'

const ARTERIES = [
  'M186 248 C174 228 166 206 160 186',
  'M160 186 C128 176 98 206 78 270 L70 400',
  'M160 186 C196 174 230 206 250 270 L258 400',
  'M184 292 C172 360 154 450 138 560 L132 660',
  'M198 300 C212 370 208 500 198 600 L194 660',
  'M156 186 L148 142',
  'M166 184 L176 140',
]

const VEINS = [
  'M128 660 C146 540 162 450 176 330',
  'M198 660 C186 540 180 450 186 332',
  'M74 400 C104 340 132 300 168 278',
  'M254 400 C224 340 198 300 182 280',
  'M150 146 C152 176 156 206 162 240',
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
        <path className="neck" d="M146 116 C144 132 142 148 144 164 L176 164 C178 148 176 132 174 116 Z" fill={`url(#${uid}-skin)`} />
        <ellipse cx="124" cy="86" rx="7" ry="12" fill="#d7a484" />
        <ellipse cx="196" cy="86" rx="7" ry="12" fill="#d7a484" />
        {sex === 'female' ? (
          <path
            d="M126 72 C110 22 136 6 160 10 C190 6 214 28 198 74 C210 42 192 124 178 168 C162 122 146 122 132 168 C118 122 106 46 126 72 Z"
            fill={`url(#${uid}-hair)`}
          />
        ) : null}
        <path d="M160 36 C132 38 118 58 120 86 C122 108 134 122 148 128 C152 136 168 136 172 128 C186 122 200 108 200 86 C202 58 188 36 160 36 Z" fill={`url(#${uid}-face)`} />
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
        <ellipse cx="160" cy="360" rx="3.2" ry="4" fill="#b57d64" opacity="0.55" />
        <path d="M68 414 L62 430 M78 418 L74 434 M88 416 L88 430" fill="none" stroke="#a86d52" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M252 414 L258 430 M242 418 L246 434 M232 416 L232 430" fill="none" stroke="#a86d52" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      <g className={`sys-skeletal system-group${groupActive('skeletal') ? ' active-system' : ''}`} data-system="skeletal">
        <g className={organClass('skeletal', 'skull')} {...organProps('skeletal', 'skull')}>
          <title>{organTitle(lang, 'skeletal', 'skull')}</title>
          <path d="M160 32 C130 34 114 58 118 86 C122 110 136 124 150 130 L154 142 L166 142 L170 130 C184 124 198 110 202 86 C206 58 190 32 160 32 Z" />
          <path d="M148 78 H138 M172 78 H182" fill="none" stroke="#2c241c" strokeWidth="2" opacity="0.4" />
          <path d="M154 96 L160 108 L166 96" fill="none" stroke="#2c241c" strokeWidth="1.4" opacity="0.45" />
          <path d="M148 128 Q160 136 172 128" fill="none" stroke="#2c241c" strokeWidth="1.3" opacity="0.45" />
        </g>
        <g className={organClass('skeletal', 'ribcage', 'rib-line')} {...organProps('skeletal', 'ribcage')}>
          <title>{organTitle(lang, 'skeletal', 'ribcage')}</title>
          <path d="M160 188 L160 340" />
          <path d="M160 198 C136 194 116 206 108 226" />
          <path d="M160 198 C184 194 204 206 212 226" />
          <path d="M160 222 C132 220 112 236 104 258" />
          <path d="M160 222 C188 220 208 236 216 258" />
          <path d="M160 248 C134 248 114 266 108 292" />
          <path d="M160 248 C186 248 206 266 212 292" />
          <path d="M160 274 C138 276 120 294 116 318" />
          <path d="M160 274 C182 276 200 294 204 318" />
          <path d="M160 300 C144 306 132 322 130 342" />
          <path d="M160 300 C176 306 188 322 190 342" />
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
          <path d="M108 176 L72 292" />
          <path d="M72 300 L66 412" />
          <path d="M212 176 L248 292" />
          <path d="M248 300 L254 412" />
          <path d={sex === 'female' ? 'M128 500 L108 640' : 'M136 470 L116 630'} />
          <path d={sex === 'female' ? 'M108 648 L98 708' : 'M116 638 L106 708'} />
          <path d={sex === 'female' ? 'M192 500 L212 640' : 'M184 470 L204 630'} />
          <path d={sex === 'female' ? 'M212 648 L222 708' : 'M204 638 L214 708'} />
          <circle cx="72" cy="296" r="5" className="bone-joint" />
          <circle cx="248" cy="296" r="5" className="bone-joint" />
          <circle cx={sex === 'female' ? '108' : '116'} cy="644" r="5.5" className="bone-joint" />
          <circle cx={sex === 'female' ? '212' : '204'} cy="644" r="5.5" className="bone-joint" />
        </g>
      </g>

      <g className={`sys-nervous system-group${groupActive('nervous') ? ' active-system' : ''}`} data-system="nervous">
        <path
          className={organClass('nervous', 'brain')}
          d="M160 46 C138 44 124 60 128 80 C118 88 120 108 136 116 C148 124 156 112 160 104 C164 112 172 124 184 116 C200 108 202 88 192 80 C196 60 182 44 160 46 Z"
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
          d="M160 142 L160 214 M160 214 C146 228 128 236 116 258 M160 214 C174 228 190 236 204 256"
          fill="none"
          {...organProps('respiratory', 'trachea')}
        >
          <title>{organTitle(lang, 'respiratory', 'trachea')}</title>
        </path>
        <path
          className={organClass('respiratory', 'lungRight')}
          d="M152 206 C136 184 108 184 96 208 C82 236 80 292 90 332 C100 366 126 378 146 364 C158 354 162 322 158 286 C156 250 158 222 152 206 Z"
          {...organProps('respiratory', 'lungRight')}
        >
          <title>{organTitle(lang, 'respiratory', 'lungRight')}</title>
        </path>
        <path
          className={organClass('respiratory', 'lungLeft')}
          d="M176 210 C192 192 218 196 228 220 C238 248 234 304 220 332 C208 352 188 348 176 328 C166 310 164 270 172 246 C162 232 168 218 176 210 Z"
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
          <path d="M176 246 C164 236 148 242 146 258 C144 278 158 296 172 314 C182 326 190 338 198 348 C214 330 230 306 232 282 C234 260 220 244 204 246 C194 248 184 250 176 246 Z" />
          <path d="M188 268 C178 284 176 300 188 314 C200 300 198 284 188 268 Z" fill="#7f1d1d" opacity="0.35" />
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
          d="M186 352 C208 338 232 350 234 376 C236 404 218 424 196 428 C176 432 164 414 166 392 C168 370 174 358 186 352 Z"
          {...organProps('digestive', 'stomach')}
        >
          <title>{organTitle(lang, 'digestive', 'stomach')}</title>
        </path>
        <path
          className={organClass('digestive', 'intestines', 'digest-path')}
          d="M124 404 C112 404 108 430 116 456 C124 482 142 496 160 498 C184 500 206 486 212 458 C218 430 204 408 184 410 C168 412 156 428 150 446 C144 464 132 456 134 438 C136 420 146 408 160 412"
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
              <ellipse cx="128" cy="458" rx="8" ry="11" />
              <ellipse cx="192" cy="458" rx="8" ry="11" />
            </g>
            <path
              className={organClass('reproductive', 'fallopianTubes', 'repro-path')}
              d="M136 456 C146 440 154 448 160 468 M184 456 C174 440 166 448 160 468"
              fill="none"
              {...organProps('reproductive', 'fallopianTubes')}
            >
              <title>{organTitle(lang, 'reproductive', 'fallopianTubes')}</title>
            </path>
            <path
              className={organClass('reproductive', 'uterus')}
              d="M160 462 C146 464 140 478 142 494 C146 512 174 512 178 494 C180 478 174 464 160 462 Z"
              {...organProps('reproductive', 'uterus')}
            >
              <title>{organTitle(lang, 'reproductive', 'uterus')}</title>
            </path>
            <path
              className={organClass('reproductive', 'vagina')}
              d="M152 508 H168 L164 548 H156 Z"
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
              cy="468"
              rx="12"
              ry="8"
              {...organProps('reproductive', 'prostate')}
            >
              <title>{organTitle(lang, 'reproductive', 'prostate')}</title>
            </ellipse>
            <path
              className={organClass('reproductive', 'vasDeferens', 'repro-path')}
              d="M146 530 C138 500 142 478 152 468 M174 530 C182 500 178 478 168 468"
              fill="none"
              {...organProps('reproductive', 'vasDeferens')}
            >
              <title>{organTitle(lang, 'reproductive', 'vasDeferens')}</title>
            </path>
            <path
              className={organClass('reproductive', 'penis')}
              d="M152 478 H168 L166 528 Q160 538 154 528 Z"
              {...organProps('reproductive', 'penis')}
            >
              <title>{organTitle(lang, 'reproductive', 'penis')}</title>
            </path>
            <g className={organClass('reproductive', 'testes')} {...organProps('reproductive', 'testes')}>
              <title>{organTitle(lang, 'reproductive', 'testes')}</title>
              <path d="M140 512 Q138 548 160 554 Q182 548 180 512 Q160 522 140 512 Z" />
              <ellipse cx="150" cy="530" rx="7" ry="10" style={{ fill: '#be185d' }} />
              <ellipse cx="170" cy="530" rx="7" ry="10" style={{ fill: '#be185d' }} />
            </g>
          </>
        )}
      </g>
    </svg>
  )
}

const SPINE_TICKS = [172, 190, 208, 226, 246, 266, 286, 306, 326, 346, 366, 386, 406, 426, 448]

const TORSO =
  'M104 164 C90 176 84 204 88 236 L94 310 C100 356 110 396 122 428 C132 452 146 466 160 468 C174 466 188 452 198 428 C210 396 220 356 226 310 L232 236 C236 204 230 176 216 164 C198 146 122 146 104 164 Z'

const FEMALE_TORSO =
  'M114 166 C102 180 98 208 102 238 C98 286 94 334 100 378 C108 424 120 468 132 492 C144 510 152 516 160 518 C168 516 176 510 188 492 C200 468 212 424 220 378 C226 334 222 286 218 238 C222 208 218 180 206 166 C190 148 130 148 114 166 Z'

const MALE_PELVIS =
  'M118 438 C124 414 142 406 160 410 C178 406 196 414 202 438 C196 462 178 474 160 468 C142 474 124 462 118 438 Z'

const FEMALE_PELVIS =
  'M98 446 C106 414 132 400 160 406 C188 400 214 414 222 446 C214 480 184 498 160 492 C136 498 106 480 98 446 Z'

const LEFT_ARM =
  'M108 168 C84 180 68 208 64 248 C58 300 56 348 62 386 C66 408 54 422 66 432 C82 444 104 432 108 412 C112 394 108 366 112 328 C116 286 120 240 128 200 C132 180 122 168 110 164 Z'

const RIGHT_ARM =
  'M212 168 C236 180 252 208 256 248 C262 300 264 348 258 386 C254 408 266 422 254 432 C238 444 216 432 212 412 C208 394 212 366 208 328 C204 286 200 240 192 200 C188 180 198 168 210 164 Z'

const LEFT_LEG =
  'M124 456 C114 508 106 560 112 606 C116 642 108 672 100 698 L82 714 L146 718 L150 682 C154 644 152 590 156 538 L160 460 Z'

const RIGHT_LEG =
  'M196 456 C206 508 214 560 208 606 C204 642 212 672 220 698 L238 714 L174 718 L170 682 C166 644 168 590 164 538 L160 460 Z'

const FEMALE_LEFT_LEG =
  'M118 488 C106 536 96 584 104 626 C108 658 100 686 92 710 L72 724 L142 728 L146 690 C150 650 148 596 152 548 L156 496 Z'

const FEMALE_RIGHT_LEG =
  'M202 488 C214 536 224 584 216 626 C212 658 220 686 228 710 L248 724 L178 728 L174 690 C170 650 172 596 168 548 L164 496 Z'
