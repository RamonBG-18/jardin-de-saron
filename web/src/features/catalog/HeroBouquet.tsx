/** Ilustración principal: ramo envuelto en papel. */
export function HeroBouquet() {
  return (
    <svg className="hero__art" viewBox="0 0 400 380" role="img" aria-label="Ramo de rosas y girasoles envuelto en papel">
      <ellipse cx="200" cy="360" rx="120" ry="12" fill="#f0dde4" />
      <g stroke="#2f6b3a" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M200 330 C190 260 150 200 120 140" />
        <path d="M200 330 C205 250 210 190 205 110" />
        <path d="M200 330 C220 260 260 200 290 150" />
        <path d="M200 330 C185 270 110 230 80 210" />
        <path d="M200 330 C230 270 300 240 330 225" />
      </g>
      <g fill="#3d8a4b">
        <path d="M150 210 q-40 -10 -50 -40 q35 5 50 40z" />
        <path d="M250 205 q40 -15 55 -45 q-38 8 -55 45z" />
        <path d="M205 200 q-30 -25 -20 -60 q25 25 20 60z" />
      </g>
      <circle cx="120" cy="135" r="38" fill="#c2184b" />
      <circle cx="126" cy="128" r="26" fill="#e0336a" />
      <circle cx="124" cy="126" r="8" fill="#9c0f3a" />
      <circle cx="290" cy="145" r="40" fill="#f2b632" />
      <circle cx="290" cy="145" r="18" fill="#6b3a12" />
      <circle cx="205" cy="100" r="42" fill="#e0336a" />
      <circle cx="210" cy="93" r="30" fill="#f46a92" />
      <circle cx="208" cy="92" r="9" fill="#c2184b" />
      <circle cx="80" cy="210" r="26" fill="#fff" stroke="#f0dde4" />
      <circle cx="80" cy="210" r="10" fill="#f2b632" />
      <circle cx="330" cy="222" r="26" fill="#f9c2d3" />
      <circle cx="334" cy="217" r="14" fill="#f39ab6" />
      <path d="M130 250 L200 360 L270 250 L240 270 L200 230 L160 270z" fill="#fff" stroke="#f0dde4" strokeWidth="2" />
      <path d="M200 230 L240 270 L270 250 L200 360z" fill="#f6e6ec" />
      <path d="M165 300 q35 -20 70 0 l-8 16 q-27 -12 -54 0z" fill="#8c1c3f" />
      <circle cx="200" cy="300" r="9" fill="#6b1230" />
    </svg>
  )
}
