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
  clothed?: boolean
  onSelectOrgan: (system: SystemKey, organ: string) => void
}

// Anterior view. The person's right is the viewer's left.
// Paint order is depth: bone, cord, esophagus, lungs, veins, arteries, heart, bowel, stomach, reproductive organs.
// External genitalia are last so the penis sits in front of the testes.

const SPINE_SIGNAL = 'M160 118 L160 200 L160 388'
const SPINE_TICKS = [152, 168, 186, 204, 222, 240, 258, 276, 294, 312, 330, 350, 370, 390, 410]

const RIGHT_LUNG =
  'M154 164 C132 154 108 168 98 194 C86 226 84 266 94 302 C104 328 126 338 148 330 C160 324 166 302 164 276 C162 242 164 204 156 182 C154 172 154 166 154 164 Z'
const LEFT_LUNG =
  'M176 168 C196 156 220 172 228 200 C236 230 234 268 222 304 C212 330 194 340 178 332 C168 324 166 306 174 290 C164 274 168 252 178 234 C172 212 170 186 176 168 Z'
const HEART =
  'M156 208 C140 212 130 232 132 256 C134 280 148 302 166 314 L206 332 L218 306 C220 282 208 254 196 234 C184 214 170 206 158 206 Z'

const MALE_STOMACH =
  'M188 324 C206 312 228 318 228 336 C228 354 214 372 196 376 C180 380 166 366 168 350 C170 334 176 322 188 324 Z'
const FEMALE_STOMACH =
  'M188 334 C206 322 228 328 228 346 C228 364 214 382 196 386 C180 390 166 376 168 360 C170 344 176 332 188 334 Z'
const MALE_COLON =
  'M128 430 C126 394 124 362 132 348 C146 338 170 334 192 328 C208 324 216 336 214 350 L210 422 C206 440 188 448 170 444 C156 440 150 428 154 416'
const FEMALE_COLON =
  'M128 444 C126 408 124 376 132 362 C146 352 170 348 192 342 C208 338 216 350 214 364 L210 440 C206 460 188 468 170 464 C156 460 150 446 154 434'
const MALE_COILS =
  'M150 370 C162 358 176 364 174 378 C172 390 158 392 150 382 C144 374 144 376 150 370 M158 386 C172 380 184 394 176 408 C166 418 152 410 156 396'
const FEMALE_COILS =
  'M150 384 C162 372 176 378 174 392 C172 404 158 406 150 396 C144 388 144 390 150 384 M158 400 C172 394 184 408 176 422 C166 432 152 424 156 410'

const MALE_RIBS = [
  'M156 188 C132 184 108 198 98 220',
  'M164 188 C188 184 212 198 222 220',
  'M156 210 C128 208 104 226 96 252',
  'M164 210 C192 208 216 226 224 252',
  'M156 234 C130 236 108 256 102 284',
  'M164 234 C190 236 212 256 218 284',
  'M156 258 C136 264 118 286 116 312',
  'M164 258 C184 264 202 286 204 312',
  'M158 282 C144 292 132 314 130 336',
  'M162 282 C176 292 188 314 190 336',
  'M158 178 C132 168 100 172 84 188',
  'M162 178 C188 168 220 172 236 188',
]
const FEMALE_RIBS = [
  'M156 188 C136 184 116 198 108 220',
  'M164 188 C184 184 204 198 212 220',
  'M156 210 C132 208 112 226 106 252',
  'M164 210 C188 208 208 226 214 252',
  'M156 234 C134 236 116 256 112 284',
  'M164 234 C186 236 204 256 208 284',
  'M156 258 C140 264 124 286 122 312',
  'M164 258 C180 264 196 286 198 312',
  'M158 282 C146 292 136 314 134 336',
  'M162 282 C174 292 184 314 186 336',
  'M158 180 C136 170 112 174 96 190',
  'M162 180 C184 170 208 174 224 190',
]

export default function BodySvg({ sex, activeSystem, activeOrgan, coMode, clothed = false, onSelectOrgan }: BodySvgProps) {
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

  const bifur = female ? 424 : 408
  const esophagus = female
    ? 'M164 142 C164 176 166 200 166 214 C168 280 176 320 188 334'
    : 'M164 142 C164 176 166 200 166 214 C168 270 176 310 188 324'
  const colon = female ? FEMALE_COLON : MALE_COLON
  const coils = female ? FEMALE_COILS : MALE_COILS
  const stomach = female ? FEMALE_STOMACH : MALE_STOMACH

  // Arteries: arch, then the person's right arm (viewer left), left arm, descending aorta, iliacs, carotids.
  // The descending aorta is the person's left of midline. Limb arteries follow the bone midlines.
  const arteries = [
    'M166 208 C160 190 156 174 168 164 C182 152 186 170 180 194',
    female
      ? 'M158 166 C134 156 114 164 102 180 C86 204 72 248 68 296 C66 340 70 372 74 402'
      : 'M160 164 C142 156 118 158 100 172 C78 196 58 240 50 290 C46 330 50 370 54 412',
    female
      ? 'M162 166 C186 156 206 164 218 180 C234 204 248 248 252 296 C254 340 250 372 246 402'
      : 'M160 164 C178 156 202 158 220 172 C242 196 262 240 270 290 C274 330 270 370 266 412',
    `M174 328 L172 ${bifur}`,
    female
      ? `M174 ${bifur} C156 468 138 540 124 620 L118 698`
      : `M174 ${bifur} C156 452 136 520 122 600 L116 700`,
    female
      ? `M174 ${bifur} C194 468 206 540 200 620 L204 698`
      : `M174 ${bifur} C194 452 206 520 202 600 L200 700`,
    'M150 166 L146 122',
    'M172 162 L174 122',
  ]
  // Veins sit beside the arteries: venae cavae on the person's right, femoral veins medial, arm veins lateral.
  const veins = [
    'M148 164 L146 214',
    `M152 ${bifur} L146 300`,
    female
      ? `M138 698 C140 620 150 530 156 ${bifur}`
      : `M136 700 C140 600 150 510 156 ${bifur}`,
    female
      ? `M184 698 C180 620 168 530 160 ${bifur}`
      : `M182 700 C176 600 166 510 160 ${bifur}`,
    female
      ? 'M62 402 C58 350 60 290 68 246 C78 210 96 180 118 170 C134 178 144 196 148 212'
      : 'M46 412 C42 360 46 300 54 250 C66 210 84 178 110 166 C130 174 142 192 148 210',
    female
      ? 'M258 402 C262 350 260 290 252 246 C242 210 224 180 202 170 C186 178 176 196 172 212'
      : 'M274 412 C278 360 274 300 266 250 C254 210 236 178 210 166 C190 174 178 192 172 210',
    'M146 124 C148 160 148 190 146 210',
    'M174 124 C168 160 158 190 152 210',
  ]
  const nerves = female
    ? 'M160 172 C138 168 116 170 102 182 C84 208 72 258 70 308 L74 402 M160 176 C182 172 204 170 218 182 C236 208 248 258 250 308 L246 402 M160 388 C150 430 142 460 142 478 L128 620 L124 698 M160 388 C170 430 178 460 178 478 L192 620 L196 698'
    : 'M160 172 C140 166 118 164 100 174 C78 200 58 252 52 294 L56 412 M160 176 C180 170 202 164 220 174 C242 200 262 252 268 294 L264 412 M160 388 C148 424 140 446 140 456 L124 600 L126 698 M160 388 C172 424 180 446 180 456 L196 600 L194 698'

  const motionStyle = {
    '--signal-path': `"${SPINE_SIGNAL}"`,
    '--food-path': `"${esophagus}"`,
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
        <linearGradient id={`${uid}-shirt`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0%" stopColor="#1d4e6e" />
          <stop offset="46%" stopColor="#4b93c4" />
          <stop offset="100%" stopColor="#1d4e6e" />
        </linearGradient>
        <linearGradient id={`${uid}-shorts`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4a63" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id={`${uid}-dress`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#4c3d86" />
          <stop offset="46%" stopColor="#8b7bc4" />
          <stop offset="100%" stopColor="#4c3d86" />
        </linearGradient>
        <clipPath id={`${uid}-shirt-clip`}>
          <rect x="0" y="162" width="320" height="240" />
        </clipPath>
        <clipPath id={`${uid}-sleeve-clip`}>
          <rect x="0" y="148" width="320" height={female ? 132 : 124} />
        </clipPath>
        <clipPath id={`${uid}-shorts-clip`}>
          <rect x="0" y="388" width="320" height="158" />
        </clipPath>
        <clipPath id={`${uid}-dress-clip`}>
          <rect x="0" y="166" width="320" height="250" />
        </clipPath>
        <radialGradient id={`${uid}-heart`} cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#fecaca" />
          <stop offset="42%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <linearGradient id={`${uid}-lung-r`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id={`${uid}-lung-l`} x1="1" y1="0" x2="0" y2="0.2">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <radialGradient id={`${uid}-stomach`} cx="64%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <linearGradient id={`${uid}-shaft`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#be185d" />
          <stop offset="48%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
        <radialGradient id={`${uid}-gonad`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#f9a8d4" />
          <stop offset="100%" stopColor="#9d174d" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.28" />
        </filter>
        <filter id={`${uid}-lift`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0.6" dy="2" stdDeviation="1.4" floodColor="#1a100c" floodOpacity="0.55" />
        </filter>
      </defs>

      <ellipse className="ground-shadow" cx="160" cy="728" rx="70" ry="9" />

      <g className="body-outline" filter={`url(#${uid}-shadow)`}>
        <path className="limb" d={female ? FEMALE_LEFT_LEG : LEFT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_RIGHT_LEG : RIGHT_LEG} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_LEFT_ARM : LEFT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="limb" d={female ? FEMALE_RIGHT_ARM : RIGHT_ARM} fill={`url(#${uid}-skin)`} />
        <path className="torso" d={female ? FEMALE_TORSO : TORSO} fill={`url(#${uid}-skin)`} />
        {clothed ? <Clothes female={female} uid={uid} /> : null}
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
        {clothed ? null : (
          <>
            <path d={female ? 'M96 176 Q160 188 224 176' : 'M78 174 Q160 190 242 174'} fill="none" stroke="#c48968" strokeWidth="1.3" opacity="0.65" />
            <path d={female ? 'M118 300 Q160 308 202 300' : 'M112 312 Q160 320 208 312'} fill="none" stroke="#c48968" strokeWidth="1.1" opacity="0.4" />
            <ellipse cx="160" cy={female ? 368 : 352} rx="2.6" ry="3.4" fill="#b57d64" opacity="0.5" />
          </>
        )}
      </g>

      {!clothed ? (
      <>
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
          <path d="M154 176 H166 L164 196 H156 Z" />
          <path d="M156 198 H164 L162 278 H158 Z" />
          <path d="M158 280 L160 294 L162 280 Z" />
          <g className="rib-line">
            {(female ? FEMALE_RIBS : MALE_RIBS).map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
        <g className={organClass('skeletal', 'spine')} {...organProps('skeletal', 'spine')}>
          <title>{organTitle(lang, 'skeletal', 'spine')}</title>
          {SPINE_TICKS.map((y) => (
            <ellipse key={y} className="bone-joint" cx="160" cy={y} rx={y < 180 ? 4.8 : y > 340 ? 8 : 6.2} ry="3.4" />
          ))}
        </g>
        <g className={organClass('skeletal', 'pelvis')} {...organProps('skeletal', 'pelvis')}>
          <title>{organTitle(lang, 'skeletal', 'pelvis')}</title>
          <path d={female ? FEMALE_PELVIS : MALE_PELVIS} />
        </g>
        <g className={organClass('skeletal', 'longBones', 'bone-path')} {...organProps('skeletal', 'longBones')}>
          <title>{organTitle(lang, 'skeletal', 'longBones')}</title>
          <path d={female ? 'M102 184 C84 220 72 270 70 308' : 'M100 174 C78 206 58 255 52 294'} />
          <path d={female ? 'M70 318 L74 402' : 'M52 306 L56 412'} />
          <path d={female ? 'M218 184 C236 220 248 270 250 308' : 'M220 174 C242 206 262 255 268 294'} />
          <path d={female ? 'M250 318 L246 402' : 'M268 306 L264 412'} />
          <path d={female ? 'M142 478 L128 620' : 'M140 456 L124 600'} />
          <path d={female ? 'M128 628 L124 698' : 'M124 608 L126 698'} />
          <path d={female ? 'M178 478 L192 620' : 'M180 456 L196 600'} />
          <path d={female ? 'M192 628 L196 698' : 'M196 608 L194 698'} />
          <circle cx={female ? 70 : 52} cy={female ? 308 : 294} r="5" className="bone-joint" />
          <circle cx={female ? 250 : 268} cy={female ? 308 : 294} r="5" className="bone-joint" />
          <circle cx={female ? 128 : 124} cy={female ? 620 : 600} r="5.5" className="bone-joint" />
          <circle cx={female ? 192 : 196} cy={female ? 620 : 600} r="5.5" className="bone-joint" />
        </g>
      </g>

      <g className={`sys-nervous system-group${groupActive('nervous') ? ' active-system' : ''}`} data-system="nervous">
        <g className={organClass('nervous', 'brain')} {...organProps('nervous', 'brain')}>
          <title>{organTitle(lang, 'nervous', 'brain')}</title>
          <path d="M160 46 C142 44 128 56 130 70 C126 78 132 86 148 88 C154 80 160 74 160 68 C160 74 166 80 172 88 C188 86 194 78 190 70 C192 56 178 44 160 46 Z" />
          <path d="M160 54 L160 84" fill="none" stroke="#ddd6fe" strokeWidth="1.2" />
          <path d="M142 64 C150 70 148 80 138 84" fill="none" stroke="#ddd6fe" strokeWidth="1" />
          <path d="M178 64 C170 70 172 80 182 84" fill="none" stroke="#ddd6fe" strokeWidth="1" />
        </g>
        <path
          className={organClass('nervous', 'spinalCord', 'nerve-path')}
          d="M160 124 L160 388"
          fill="none"
          {...organProps('nervous', 'spinalCord')}
        >
          <title>{organTitle(lang, 'nervous', 'spinalCord')}</title>
        </path>
        <path
          className={organClass('nervous', 'peripheralNerves', 'nerve-path')}
          d={nerves}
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

      <g className={`sys-digestive system-group${groupActive('digestive') ? ' active-system' : ''}`} data-system="digestive">
        <path
          className={organClass('digestive', 'esophagus', 'digest-path')}
          d={esophagus}
          fill="none"
          {...organProps('digestive', 'esophagus')}
        >
          <title>{organTitle(lang, 'digestive', 'esophagus')}</title>
        </path>
        {showFood
          ? [0, 1.35].map((delay) => (
              <circle key={delay} className="food-bolus" r="5.2" style={{ animationDelay: `-${delay}s` }} />
            ))
          : null}
      </g>

      <g className={`sys-respiratory system-group${groupActive('respiratory') ? ' active-system' : ''}`} data-system="respiratory">
        <g className={organClass('respiratory', 'lungRight')} {...organProps('respiratory', 'lungRight')}>
          <title>{organTitle(lang, 'respiratory', 'lungRight')}</title>
          <path className="lung-body" d={RIGHT_LUNG} fill={`url(#${uid}-lung-r)`} />
          <path d="M102 228 C122 234 142 230 158 222" fill="none" stroke="#0e7490" strokeWidth="1.2" opacity="0.7" />
          <path d="M108 248 C128 270 146 300 158 324" fill="none" stroke="#0e7490" strokeWidth="1.2" opacity="0.7" />
        </g>
        <g className={organClass('respiratory', 'lungLeft')} {...organProps('respiratory', 'lungLeft')}>
          <title>{organTitle(lang, 'respiratory', 'lungLeft')}</title>
          <path className="lung-body" d={LEFT_LUNG} fill={`url(#${uid}-lung-l)`} />
          <path d="M214 246 C198 268 184 296 174 322" fill="none" stroke="#0e7490" strokeWidth="1.2" opacity="0.7" />
        </g>
        <g className={organClass('respiratory', 'trachea', 'airway-path')} {...organProps('respiratory', 'trachea')}>
          <title>{organTitle(lang, 'respiratory', 'trachea')}</title>
          <path d="M160 146 L160 206 M160 206 C152 218 136 228 122 242 M160 206 C172 222 190 234 208 250" fill="none" />
          {[158, 172, 186, 200].map((y) => (
            <path key={y} d={`M154 ${y} H166`} fill="none" stroke="#67e8f9" strokeWidth="1.2" />
          ))}
        </g>
      </g>

      <g className={`sys-cardiovascular system-group${groupActive('cardiovascular') ? ' active-system' : ''}`} data-system="cardiovascular">
        <path
          className={organClass('cardiovascular', 'venaCava', 'vein-path')}
          d={veins.join(' ')}
          fill="none"
          {...organProps('cardiovascular', 'venaCava')}
        >
          <title>{organTitle(lang, 'cardiovascular', 'venaCava')}</title>
        </path>
        <path className="vessel-shadow" d={arteries.join(' ')} transform="translate(1.2 2)" />
        <path
          className={organClass('cardiovascular', 'aorta', 'vessel-path')}
          d={arteries.join(' ')}
          fill="none"
          {...organProps('cardiovascular', 'aorta')}
        >
          <title>{organTitle(lang, 'cardiovascular', 'aorta')}</title>
        </path>
        <g
          className={organClass('cardiovascular', 'heart', 'heart-pulse')}
          filter={`url(#${uid}-lift)`}
          {...organProps('cardiovascular', 'heart')}
        >
          <title>{organTitle(lang, 'cardiovascular', 'heart')}</title>
          <path className="heart-body" d={HEART} fill={`url(#${uid}-heart)`} />
          <path d="M150 248 C166 270 184 300 204 324" fill="none" stroke="#7f1d1d" strokeWidth="1.5" opacity="0.75" />
          <path d="M148 236 C164 248 182 246 196 230" fill="none" stroke="#7f1d1d" strokeWidth="1.15" opacity="0.55" />
          <ellipse cx="152" cy="258" rx="11" ry="16" fill="#fff" opacity="0.22" pointerEvents="none" />
        </g>
        {showBlood ? arteries.map((d) => <path key={d} className="flow-artery" d={d} />) : null}
        {showBlood ? veins.map((d) => <path key={`v-${d}`} className="flow-vein" d={d} />) : null}
      </g>

      <g className={`sys-digestive system-group${groupActive('digestive') ? ' active-system' : ''}`} data-system="digestive">
        <g className={organClass('digestive', 'intestines')} {...organProps('digestive', 'intestines')}>
          <title>{organTitle(lang, 'digestive', 'intestines')}</title>
          <path className="coil" d={coils} />
          <path className="bowel" d={colon} />
          <path className="bowel-shine" d={colon} transform="translate(-1.2 -1.6)" />
        </g>
        <g className={organClass('digestive', 'stomach')} {...organProps('digestive', 'stomach')}>
          <title>{organTitle(lang, 'digestive', 'stomach')}</title>
          <ellipse className="depth-shadow" cx="204" cy={female ? 384 : 374} rx="18" ry="5" />
          <path d={stomach} fill={`url(#${uid}-stomach)`} />
          <path
            d={female ? 'M186 348 C198 360 196 374 186 382' : 'M186 338 C198 350 196 364 186 372'}
            fill="none"
            stroke="#b45309"
            strokeWidth="1.15"
            opacity="0.5"
          />
        </g>
      </g>

      <g className={`sys-reproductive system-group${groupActive('reproductive') ? ' active-system' : ''}`} data-system="reproductive">
        {female ? (
          <>
            <g className={organClass('reproductive', 'ovaries', 'set-back')} {...organProps('reproductive', 'ovaries')}>
              <title>{organTitle(lang, 'reproductive', 'ovaries')}</title>
              <ellipse cx="126" cy="418" rx="6" ry="9" transform="rotate(-18 126 418)" fill={`url(#${uid}-gonad)`} />
              <ellipse cx="194" cy="418" rx="6" ry="9" transform="rotate(18 194 418)" fill={`url(#${uid}-gonad)`} />
            </g>
            <path
              className={organClass('reproductive', 'fallopianTubes', 'repro-path')}
              d="M132 416 C146 404 154 410 160 424 M188 416 C174 404 166 410 160 424"
              fill="none"
              {...organProps('reproductive', 'fallopianTubes')}
            >
              <title>{organTitle(lang, 'reproductive', 'fallopianTubes')}</title>
            </path>
            <path
              className={organClass('reproductive', 'vagina')}
              d="M152 456 C154 468 154 480 152 490 H168 C166 480 166 468 168 456 Z"
              {...organProps('reproductive', 'vagina')}
            >
              <title>{organTitle(lang, 'reproductive', 'vagina')}</title>
            </path>
            <g filter={`url(#${uid}-lift)`}>
              <ellipse className="depth-shadow" cx="160" cy="458" rx="11" ry="3.5" />
              <path
                className={organClass('reproductive', 'uterus')}
                d="M160 418 C148 420 140 432 142 448 C146 466 174 466 178 448 C180 432 172 420 160 418 Z"
                fill={`url(#${uid}-gonad)`}
                {...organProps('reproductive', 'uterus')}
              >
                <title>{organTitle(lang, 'reproductive', 'uterus')}</title>
              </path>
            </g>
          </>
        ) : (
          <>
            <ellipse
              className={organClass('reproductive', 'prostate', 'set-back')}
              cx="160"
              cy="446"
              rx="10"
              ry="7"
              fill={`url(#${uid}-gonad)`}
              {...organProps('reproductive', 'prostate')}
            >
              <title>{organTitle(lang, 'reproductive', 'prostate')}</title>
            </ellipse>
            <path
              className={organClass('reproductive', 'vasDeferens', 'repro-path')}
              d="M146 496 C134 478 132 462 142 450 L152 446 M174 496 C186 478 188 462 178 450 L168 446"
              fill="none"
              {...organProps('reproductive', 'vasDeferens')}
            >
              <title>{organTitle(lang, 'reproductive', 'vasDeferens')}</title>
            </path>
            <g className={organClass('reproductive', 'testes', 'set-back')} {...organProps('reproductive', 'testes')}>
              <title>{organTitle(lang, 'reproductive', 'testes')}</title>
              <ellipse className="depth-shadow" cx="160" cy="526" rx="18" ry="5" />
              <path d="M140 494 C136 516 148 532 160 530 C172 532 184 516 180 494 C166 504 154 504 140 494 Z" fill={`url(#${uid}-gonad)`} />
              <ellipse cx="150" cy="512" rx="7.5" ry="9" fill={`url(#${uid}-gonad)`} />
              <ellipse cx="170" cy="512" rx="7.5" ry="9" fill={`url(#${uid}-gonad)`} />
            </g>
            <g filter={`url(#${uid}-lift)`} className={organClass('reproductive', 'penis')} {...organProps('reproductive', 'penis')}>
              <title>{organTitle(lang, 'reproductive', 'penis')}</title>
              <ellipse className="depth-shadow" cx="160" cy="504" rx="11" ry="4.5" />
              <path
                d="M152 460 H168 C170 482 168 500 166 510 C162 520 158 520 154 510 C152 500 150 482 152 460 Z"
                fill={`url(#${uid}-shaft)`}
              />
              <ellipse cx="160" cy="514" rx="8.5" ry="6" fill="#f9a8d4" />
              <ellipse cx="160" cy="488" rx="3.2" ry="14" fill="#fff" opacity="0.35" pointerEvents="none" />
            </g>
          </>
        )}
      </g>
      </>
      ) : null}
    </svg>
  )
}

function Clothes({ female, uid }: { female: boolean; uid: string }) {
  const shirt = `url(#${uid}-shirt)`
  const shorts = `url(#${uid}-shorts)`
  const dress = `url(#${uid}-dress)`
  if (female) {
    return (
      <g className="clothes">
        <g clipPath={`url(#${uid}-dress-clip)`}>
          <path d={FEMALE_TORSO} fill={dress} />
        </g>
        <path d="M108 388 L104 640 H216 L212 388 Z" fill={dress} />
        <g clipPath={`url(#${uid}-sleeve-clip)`}>
          <path d={FEMALE_LEFT_ARM} fill={dress} />
          <path d={FEMALE_RIGHT_ARM} fill={dress} />
        </g>
      </g>
    )
  }
  return (
    <g className="clothes">
      <g clipPath={`url(#${uid}-shirt-clip)`}>
        <path d={TORSO} fill={shirt} />
      </g>
      <g clipPath={`url(#${uid}-sleeve-clip)`}>
        <path d={LEFT_ARM} fill={shirt} />
        <path d={RIGHT_ARM} fill={shirt} />
      </g>
      <path
        d="M118 392 C112 424 116 458 110 496 C104 528 112 552 130 552 L146 552 L156 508 L160 496 L164 508 L174 552 L190 552 C208 552 216 528 210 496 C204 458 208 424 202 392 Z"
        fill={shorts}
      />
    </g>
  )
}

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
  'M122 392 L122 418 C118 436 128 450 140 456 C148 462 152 456 160 460 C168 456 172 462 180 456 C192 450 202 436 198 418 L198 392 C188 378 172 372 166 378 L160 384 L154 378 C148 372 132 378 122 392 Z'

const FEMALE_PELVIS =
  'M118 404 L118 438 C114 458 128 474 142 478 C150 484 154 478 160 482 C166 478 170 484 178 478 C192 474 206 458 202 438 L202 404 C192 388 174 380 166 386 L160 392 L154 386 C146 380 128 388 118 404 Z'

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
