import { SystemKey } from '../../data/bodySystems'

interface BodySvgProps {
  activeSystem: SystemKey | null
  activeOrgan: string | null
  coMode: boolean
  onSelectOrgan: (system: SystemKey, organ: string) => void
}

export default function BodySvg({ activeSystem, activeOrgan, coMode, onSelectOrgan }: BodySvgProps) {
  const groupActive = (key: SystemKey): boolean =>
    coMode ? key === 'cardiovascular' || key === 'respiratory' : activeSystem === key

  const isSel = (sys: SystemKey, organ: string): boolean =>
    !coMode && activeSystem === sys && activeOrgan === organ

  const organClass = (sys: SystemKey, organ: string, extra = ''): string =>
    `organ-shape${extra ? ` ${extra}` : ''}${isSel(sys, organ) ? ' organ-selected' : ''}`

  const click = (sys: SystemKey, organ: string) => () => onSelectOrgan(sys, organ)

  const svgClass = `${activeSystem || coMode ? 'system-focus' : ''}${coMode ? ' co-highlight' : ''}`

  return (
    <svg
      id="bodySvg"
      className={svgClass}
      viewBox="0 0 200 520"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Interactive front-view human body silhouette with organ systems"
    >
      <defs>
        <linearGradient id="bodyFill" x1="100" y1="0" x2="100" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4a5d78" />
          <stop offset="45%" stopColor="#3a4d65" />
          <stop offset="100%" stopColor="#2e3d52" />
        </linearGradient>
      </defs>

      {/* Body silhouette */}
      <g
        id="body-silhouette"
        className="body-outline"
        fill="url(#bodyFill)"
        stroke="#6b7f99"
        strokeWidth="1"
        strokeLinejoin="round"
      >
        <ellipse cx="100" cy="30" rx="19" ry="23" />
        <path d="M 92 51 C 92 51 96 54 100 54 C 104 54 108 51 108 51 L 108 62 C 104 64 96 64 92 62 Z" />
        <path
          d="M 76 72 C 76 72 88 70 100 70 C 112 70 124 72 124 72
             C 130 76 132 92 131 112 C 129 142 124 176 120 204
             C 117 224 114 240 100 240 C 86 240 83 224 80 204
             C 76 176 71 142 69 112 C 68 92 70 76 76 72 Z"
        />
        <path
          d="M 124 72 C 136 74 152 82 162 98 C 170 114 172 142 168 182
             C 164 222 158 262 152 288 C 148 298 140 296 136 282
             C 132 252 138 210 142 168 C 146 126 140 94 128 80 Z"
        />
        <path
          d="M 76 72 C 64 74 48 82 38 98 C 30 114 28 142 32 182
             C 36 222 42 262 48 288 C 52 298 60 296 64 282
             C 68 252 62 210 58 168 C 54 126 60 94 72 80 Z"
        />
        <path
          d="M 114 238 C 122 240 136 248 140 262 C 144 310 144 368 142 408
             C 140 448 134 486 128 506 L 148 518 L 112 514
             C 120 482 124 448 125 408 C 126 368 124 310 118 262
             C 116 248 112 240 106 238 Z"
        />
        <path
          d="M 86 238 C 78 240 64 248 60 262 C 56 310 56 368 58 408
             C 60 448 66 486 72 506 L 52 518 L 88 514
             C 80 482 76 448 75 408 C 74 368 76 310 82 262
             C 84 248 88 240 94 238 Z"
        />
      </g>

      {/* Skeletal System */}
      <g id="sys-skeletal" className={`system-group${groupActive('skeletal') ? ' active-system' : ''}`} data-system="skeletal">
        <ellipse
          className={organClass('skeletal', 'skull', 'bone-path')}
          data-system="skeletal"
          data-organ="skull"
          cx="100"
          cy="30"
          rx="16"
          ry="19"
          fill="#ddd0b8"
          fillOpacity="0.55"
          stroke="#f5edd8"
          strokeWidth="1.3"
          onClick={click('skeletal', 'skull')}
        />
        <path className="bone-path" d="M 90 44 Q 100 50 110 44" stroke="#f5edd8" strokeWidth="1.2" fill="none" opacity="0.75" />
        <path
          className={organClass('skeletal', 'ribcage', 'bone-path')}
          data-system="skeletal"
          data-organ="ribcage"
          d="M 100 73 L 124 72 M 100 73 L 76 72"
          stroke="#f5edd8"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          onClick={click('skeletal', 'ribcage')}
        />
        <path
          className={organClass('skeletal', 'ribcage', 'bone-path')}
          data-system="skeletal"
          data-organ="ribcage"
          d="M 100 74 L 98.5 144 L 100 148 L 101.5 144 L 100 74 Z"
          fill="#ddd0b8"
          fillOpacity="0.72"
          stroke="#f5edd8"
          strokeWidth="1"
          onClick={click('skeletal', 'ribcage')}
        />
        <path
          className={organClass('skeletal', 'ribcage', 'bone-path')}
          data-system="skeletal"
          data-organ="ribcage"
          d="M 100 82 Q 84 84 76 94 M 100 82 Q 116 84 124 94
             M 100 92 Q 82 94 74 106 M 100 92 Q 118 94 126 106
             M 100 102 Q 80 106 72 118 M 100 102 Q 120 106 128 118
             M 100 112 Q 78 118 74 130 M 100 112 Q 122 118 126 130
             M 100 122 Q 80 128 76 140 M 100 122 Q 120 128 124 140
             M 100 132 Q 82 138 78 148 M 100 132 Q 118 138 122 148"
          stroke="#f5edd8"
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
          opacity="0.85"
          onClick={click('skeletal', 'ribcage')}
        />
        <g className={organClass('skeletal', 'spine')} data-system="skeletal" data-organ="spine" onClick={click('skeletal', 'spine')}>
          {[
            [98.5, 52, 3, 5], [98.5, 59, 3, 5], [98, 66, 4, 5], [98, 73, 4, 6],
            [98, 81, 4, 6], [98, 89, 4, 6], [98, 97, 4, 6], [98, 105, 4, 6],
            [98, 113, 4, 6], [98, 121, 4, 6], [98, 129, 4, 6], [98, 137, 4, 6],
            [98, 145, 4, 6], [98, 153, 4, 6], [98, 161, 4, 6], [98, 169, 4, 6],
            [98, 177, 4, 6], [98, 185, 4, 6], [98, 193, 4, 6], [98, 201, 4, 6],
            [98, 209, 4, 6], [97.5, 217, 5, 7],
          ].map(([x, y, w, h], i) => (
            <rect key={i} className="bone-path" x={x} y={y} width={w} height={h} rx="1" fill="#ddd0b8" opacity="0.85" />
          ))}
          <rect className="bone-path" x="97" y="226" width="6" height="8" rx="1" fill="#c9baa0" opacity="0.9" />
        </g>
        <path
          className={organClass('skeletal', 'pelvis', 'bone-path')}
          data-system="skeletal"
          data-organ="pelvis"
          d="M 100 236 L 86 242 C 82 248 84 254 90 256 L 100 258 L 110 256 C 116 254 118 248 114 242 Z"
          fill="#ddd0b8"
          fillOpacity="0.78"
          stroke="#f5edd8"
          strokeWidth="1.2"
          onClick={click('skeletal', 'pelvis')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 127 82 L 162 176 L 156 180 L 122 88 Z"
          fill="#ddd0b8"
          fillOpacity="0.68"
          stroke="#f5edd8"
          strokeWidth="0.8"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 158 184 L 148 286 M 164 186 L 154 284"
          stroke="#f5edd8"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 73 82 L 38 176 L 44 180 L 78 88 Z"
          fill="#ddd0b8"
          fillOpacity="0.68"
          stroke="#f5edd8"
          strokeWidth="0.8"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 42 184 L 52 286 M 36 186 L 46 284"
          stroke="#f5edd8"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 110 242 L 122 404 L 116 408 L 106 246 Z"
          fill="#ddd0b8"
          fillOpacity="0.68"
          stroke="#f5edd8"
          strokeWidth="0.8"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 120 412 L 126 508 M 114 414 L 118 506"
          stroke="#f5edd8"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 90 242 L 78 404 L 84 408 L 94 246 Z"
          fill="#ddd0b8"
          fillOpacity="0.68"
          stroke="#f5edd8"
          strokeWidth="0.8"
          onClick={click('skeletal', 'longBones')}
        />
        <path
          className={organClass('skeletal', 'longBones', 'bone-path')}
          data-system="skeletal"
          data-organ="longBones"
          d="M 80 412 L 74 508 M 86 414 L 82 506"
          stroke="#f5edd8"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          onClick={click('skeletal', 'longBones')}
        />
        <circle className="bone-joint" cx="120" cy="408" r="3.5" opacity="0.85" />
        <circle className="bone-joint" cx="80" cy="408" r="3.5" opacity="0.85" />
        <circle className="bone-joint" cx="160" cy="182" r="3" opacity="0.75" />
        <circle className="bone-joint" cx="40" cy="182" r="3" opacity="0.75" />
      </g>

      {/* Nervous System */}
      <g id="sys-nervous" className={`system-group${groupActive('nervous') ? ' active-system' : ''}`} data-system="nervous">
        <path
          className={organClass('nervous', 'brain')}
          data-system="nervous"
          data-organ="brain"
          d="M 100 12 C 86 12 80 20 80 30 C 80 38 84 44 90 46 C 94 48 98 44 100 40
             C 102 44 106 48 110 46 C 116 44 120 38 120 30 C 120 20 114 12 100 12 Z"
          fill="#8b5cf6"
          fillOpacity="0.82"
          stroke="#c4b5fd"
          strokeWidth="1.2"
          onClick={click('nervous', 'brain')}
        />
        <path
          className={organClass('nervous', 'spinalCord', 'nerve-path')}
          data-system="nervous"
          data-organ="spinalCord"
          d="M 100 48 L 100 232"
          stroke="#8b5cf6"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
          onClick={click('nervous', 'spinalCord')}
        />
        <path
          className={organClass('nervous', 'peripheralNerves', 'nerve-path')}
          data-system="nervous"
          data-organ="peripheralNerves"
          d="M 100 74 C 112 76 122 82 128 92 C 138 108 148 138 152 172 C 154 206 150 244 142 278 C 138 290 134 296 130 298
             M 100 74 C 88 76 78 82 72 92 C 62 108 52 138 48 172 C 46 206 50 244 58 278 C 62 290 66 296 70 298
             M 100 108 C 94 112 90 120 88 130 M 100 108 C 106 112 110 120 112 130
             M 100 200 C 106 210 110 228 114 248 C 118 290 120 360 122 430 C 124 470 126 500 128 512
             M 100 200 C 94 210 90 228 86 248 C 82 290 80 360 78 430 C 76 470 74 500 72 512
             M 112 260 C 116 300 118 360 120 420 M 108 262 C 106 320 104 400 106 480
             M 88 260 C 84 300 82 360 80 420 M 92 262 C 94 320 96 400 94 480"
          stroke="#8b5cf6"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          opacity="0.72"
          onClick={click('nervous', 'peripheralNerves')}
        />
      </g>

      {/* Respiratory System */}
      <g id="sys-respiratory" className={`system-group${groupActive('respiratory') ? ' active-system' : ''}`} data-system="respiratory">
        <path
          className={organClass('respiratory', 'trachea', 'airway-path')}
          data-system="respiratory"
          data-organ="trachea"
          d="M 100 54 L 100 100"
          stroke="#06b6d4"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          onClick={click('respiratory', 'trachea')}
        />
        <path
          className="airway-path"
          d="M 100 100 C 92 100 86 104 82 108 M 100 100 C 108 100 114 104 118 108"
          stroke="#06b6d4"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          className={organClass('respiratory', 'lungRight')}
          data-system="respiratory"
          data-organ="lungRight"
          d="M 98 100 L 98 172 C 76 98 70 112 68 132 C 66 152 70 168 78 178
             C 84 184 92 182 96 174 C 98 166 98 148 98 100 Z"
          fill="#06b6d4"
          fillOpacity="0.68"
          stroke="#67e8f9"
          strokeWidth="1.2"
          onClick={click('respiratory', 'lungRight')}
        />
        <path
          className={organClass('respiratory', 'lungRight')}
          data-system="respiratory"
          data-organ="lungRight"
          d="M 74 128 C 70 140 70 154 74 166 M 80 142 C 78 152 80 162 84 170"
          stroke="#67e8f9"
          strokeWidth="0.9"
          fill="none"
          opacity="0.65"
          onClick={click('respiratory', 'lungRight')}
        />
        <path
          className={organClass('respiratory', 'lungLeft')}
          data-system="respiratory"
          data-organ="lungLeft"
          d="M 102 100 L 102 170 C 124 98 130 112 132 132 C 134 152 128 168 120 176
             C 112 182 106 176 104 166 L 102 138 C 102 128 108 118 112 112 C 110 106 106 102 102 100 Z"
          fill="#06b6d4"
          fillOpacity="0.68"
          stroke="#67e8f9"
          strokeWidth="1.2"
          onClick={click('respiratory', 'lungLeft')}
        />
        <path
          className={organClass('respiratory', 'lungLeft')}
          data-system="respiratory"
          data-organ="lungLeft"
          d="M 126 128 C 130 140 130 154 126 164"
          stroke="#67e8f9"
          strokeWidth="0.9"
          fill="none"
          opacity="0.65"
          onClick={click('respiratory', 'lungLeft')}
        />
      </g>

      {/* Cardiovascular System */}
      <g id="sys-cardiovascular" className={`system-group${groupActive('cardiovascular') ? ' active-system' : ''}`} data-system="cardiovascular">
        <path
          className={organClass('cardiovascular', 'aorta', 'vessel-path')}
          data-system="cardiovascular"
          data-organ="aorta"
          d="M 104 128 L 104 96 C 104 88 110 80 118 74 M 104 96 C 104 88 98 80 90 74
             M 104 128 L 102 218 L 102 232"
          stroke="#dc143c"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          onClick={click('cardiovascular', 'aorta')}
        />
        <path
          className={organClass('cardiovascular', 'heart')}
          data-system="cardiovascular"
          data-organ="heart"
          d="M 104 108 C 96 104 88 110 86 122 C 84 134 90 144 100 152
             C 112 158 118 148 118 134 C 118 118 112 108 104 108 Z"
          fill="#dc143c"
          fillOpacity="0.92"
          stroke="#fca5a5"
          strokeWidth="1.2"
          onClick={click('cardiovascular', 'heart')}
        />
        <path
          className={organClass('cardiovascular', 'aorta', 'vessel-path')}
          data-system="cardiovascular"
          data-organ="aorta"
          d="M 104 108 L 120 84 L 136 110 L 154 168 L 148 220 L 138 278 L 132 296
             M 104 108 L 88 84 L 64 110 L 46 168 L 52 220 L 62 278 L 68 296"
          stroke="#dc143c"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          opacity="0.88"
          onClick={click('cardiovascular', 'aorta')}
        />
        <path
          className={organClass('cardiovascular', 'aorta', 'vessel-path')}
          data-system="cardiovascular"
          data-organ="aorta"
          d="M 102 232 L 116 252 L 122 340 L 124 408 L 122 480 L 126 512
             M 102 232 L 84 252 L 78 340 L 76 408 L 78 480 L 74 512"
          stroke="#dc143c"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          opacity="0.88"
          onClick={click('cardiovascular', 'aorta')}
        />
        <path
          className={organClass('cardiovascular', 'venaCava', 'vessel-path')}
          data-system="cardiovascular"
          data-organ="venaCava"
          d="M 96 152 L 96 228
             M 96 168 L 78 188 L 58 230 L 64 278 L 70 296
             M 96 168 L 114 188 L 134 230 L 128 278 L 122 296
             M 96 210 L 82 248 L 74 360 L 72 430 L 70 508
             M 96 210 L 110 248 L 118 360 L 120 430 L 122 508"
          stroke="#dc143c"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          opacity="0.65"
          onClick={click('cardiovascular', 'venaCava')}
        />
      </g>

      {/* Digestive System */}
      <g id="sys-digestive" className={`system-group${groupActive('digestive') ? ' active-system' : ''}`} data-system="digestive">
        <path
          className={organClass('digestive', 'esophagus', 'digest-path')}
          data-system="digestive"
          data-organ="esophagus"
          d="M 98 54 C 97 72 96 90 95 108 C 94 122 94 132 96 140"
          stroke="#f59e0b"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          onClick={click('digestive', 'esophagus')}
        />
        <path
          className="digest-path"
          d="M 96 142 C 78 144 72 156 74 172 C 76 184 84 190 94 186 C 98 182 100 168 98 152 Z"
          fill="#b45309"
          fillOpacity="0.55"
          stroke="#fcd34d"
          strokeWidth="1"
          opacity="0.85"
        />
        <path
          className={organClass('digestive', 'stomach')}
          data-system="digestive"
          data-organ="stomach"
          d="M 104 138 C 112 136 120 144 122 158 C 124 172 118 184 108 188
             C 100 190 94 182 92 168 C 90 154 96 142 104 138 Z"
          fill="#f59e0b"
          fillOpacity="0.82"
          stroke="#fcd34d"
          strokeWidth="1.2"
          onClick={click('digestive', 'stomach')}
        />
        <path
          className={organClass('digestive', 'intestines')}
          data-system="digestive"
          data-organ="intestines"
          d="M 88 196 C 100 188 112 188 124 196 C 130 202 128 214 118 218
             C 106 222 94 222 84 216 C 78 210 80 200 88 196 Z
             M 90 222 C 102 228 114 228 124 222 C 128 228 126 238 116 242
             C 102 246 90 242 82 234 C 78 228 82 222 90 222 Z"
          fill="#f59e0b"
          fillOpacity="0.65"
          stroke="#fcd34d"
          strokeWidth="1.1"
          onClick={click('digestive', 'intestines')}
        />
        <path
          className={organClass('digestive', 'intestines')}
          data-system="digestive"
          data-organ="intestines"
          d="M 82 200 C 78 214 78 230 84 242 C 90 252 102 256 112 252
             C 122 246 128 232 126 216 C 124 204 116 196 106 194"
          stroke="#fcd34d"
          strokeWidth="1.5"
          fill="none"
          opacity="0.7"
          onClick={click('digestive', 'intestines')}
        />
      </g>
    </svg>
  )
}
