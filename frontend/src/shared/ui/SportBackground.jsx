const SportBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        viewBox="0 0 900 600"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Tennis ball top left */}
        <g opacity="0.18" transform="translate(100, 100)">
          <circle cx="0" cy="0" r="70" fill="none" stroke="#E07B39" strokeWidth="3"/>
          <path d="M-70,0 Q-35,-50 0,-70 Q35,-50 70,0" fill="none" stroke="#E07B39" strokeWidth="3"/>
          <path d="M-70,0 Q-35,50 0,70 Q35,50 70,0" fill="none" stroke="#E07B39" strokeWidth="3"/>
        </g>

        {/* Football center top */}
        <g opacity="0.15" transform="translate(500, 80)">
          <circle cx="0" cy="0" r="65" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <polygon points="0,-26 22,-8 14,20 -14,20 -22,-8" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <line x1="0" y1="-65" x2="0" y2="-26" stroke="#ffffff" strokeWidth="2"/>
          <line x1="62" y1="20" x2="22" y2="-8" stroke="#ffffff" strokeWidth="2"/>
          <line x1="38" y1="-52" x2="14" y2="-8" stroke="#ffffff" strokeWidth="2"/>
          <line x1="-38" y1="-52" x2="-14" y2="-8" stroke="#ffffff" strokeWidth="2"/>
          <line x1="-62" y1="20" x2="-22" y2="-8" stroke="#ffffff" strokeWidth="2"/>
          <line x1="0" y1="65" x2="0" y2="20" stroke="#ffffff" strokeWidth="2"/>
        </g>

        {/* Boxing glove bottom left */}
        <g opacity="0.18" transform="translate(120, 480)">
          <rect x="-35" y="-55" width="70" height="75" rx="16" fill="none" stroke="#E07B39" strokeWidth="3"/>
          <rect x="-28" y="20" width="56" height="24" rx="8" fill="none" stroke="#E07B39" strokeWidth="2.5"/>
          <line x1="-35" y1="-10" x2="35" y2="-10" stroke="#E07B39" strokeWidth="2" opacity="0.6"/>
          <circle cx="0" cy="-28" r="16" fill="none" stroke="#E07B39" strokeWidth="2"/>
        </g>

        {/* Basketball right middle */}
        <g opacity="0.15" transform="translate(820, 320)">
          <circle cx="0" cy="0" r="65" fill="none" stroke="#E07B39" strokeWidth="2.5"/>
          <line x1="-65" y1="0" x2="65" y2="0" stroke="#E07B39" strokeWidth="2"/>
          <line x1="0" y1="-65" x2="0" y2="65" stroke="#E07B39" strokeWidth="2"/>
          <path d="M-65,0 Q-40,-48 0,-65" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <path d="M-65,0 Q-40,48 0,65" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <path d="M65,0 Q40,-48 0,-65" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <path d="M65,0 Q40,48 0,65" fill="none" stroke="#E07B39" strokeWidth="2"/>
        </g>

        {/* Tennis racket bottom right */}
        <g opacity="0.15" transform="translate(800, 520) rotate(-40)">
          <ellipse cx="0" cy="-40" rx="32" ry="45" fill="none" stroke="#E07B39" strokeWidth="2.5"/>
          <line x1="-32" y1="-40" x2="32" y2="-40" stroke="#E07B39" strokeWidth="1.5"/>
          <line x1="0" y1="-85" x2="0" y2="5" stroke="#E07B39" strokeWidth="1.5"/>
          <line x1="-32" y1="-20" x2="32" y2="-20" stroke="#E07B39" strokeWidth="1"/>
          <line x1="-32" y1="-60" x2="32" y2="-60" stroke="#E07B39" strokeWidth="1"/>
          <line x1="-18" y1="-85" x2="-18" y2="5" stroke="#E07B39" strokeWidth="1"/>
          <line x1="18" y1="-85" x2="18" y2="5" stroke="#E07B39" strokeWidth="1"/>
          <rect x="-8" y="5" width="16" height="50" rx="5" fill="none" stroke="#E07B39" strokeWidth="2.5"/>
        </g>

        {/* Dumbbell top right */}
        <g opacity="0.15" transform="translate(780, 100) rotate(30)">
          <rect x="-55" y="-10" width="110" height="20" rx="5" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <rect x="-75" y="-26" width="24" height="52" rx="7" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <rect x="51" y="-26" width="24" height="52" rx="7" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <rect x="-85" y="-20" width="14" height="40" rx="5" fill="none" stroke="#ffffff" strokeWidth="2"/>
          <rect x="71" y="-20" width="14" height="40" rx="5" fill="none" stroke="#ffffff" strokeWidth="2"/>
        </g>

        {/* Running shoe bottom center */}
        <g opacity="0.13" transform="translate(450, 560)">
          <path d="M-65,10 Q-40,-25 0,-30 Q40,-25 65,-5 L65,10 Q40,25 0,25 Q-40,25 -65,10 Z" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <path d="M-25,-30 L-12,-52 Q0,-58 12,-52 L25,-30" fill="none" stroke="#ffffff" strokeWidth="2.5"/>
          <line x1="-35" y1="0" x2="35" y2="-12" stroke="#ffffff" strokeWidth="1.5" opacity="0.6"/>
          <line x1="-25" y1="8" x2="35" y2="-2" stroke="#ffffff" strokeWidth="1" opacity="0.4"/>
        </g>

        {/* Small tennis ball top right */}
        <g opacity="0.12" transform="translate(680, 160)">
          <circle cx="0" cy="0" r="35" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <path d="M-35,0 Q-18,-25 0,-35 Q18,-25 35,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <path d="M-35,0 Q-18,25 0,35 Q18,25 35,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
        </g>

        {/* Small boxing glove top center */}
        <g opacity="0.1" transform="translate(280, 50)">
          <rect x="-20" y="-30" width="40" height="44" rx="10" fill="none" stroke="#E07B39" strokeWidth="2"/>
          <rect x="-16" y="14" width="32" height="14" rx="5" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
          <circle cx="0" cy="-14" r="10" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
        </g>

        {/* Speed lines left */}
        <line x1="-20" y1="270" x2="180" y2="270" stroke="#E07B39" strokeWidth="2.5" opacity="0.2"/>
        <line x1="-20" y1="277" x2="120" y2="277" stroke="#E07B39" strokeWidth="1" opacity="0.12"/>
        <line x1="-20" y1="310" x2="220" y2="310" stroke="#E07B39" strokeWidth="4" opacity="0.22"/>
        <line x1="-20" y1="318" x2="160" y2="318" stroke="#E07B39" strokeWidth="1.5" opacity="0.12"/>
        <line x1="-20" y1="350" x2="170" y2="350" stroke="#E07B39" strokeWidth="2" opacity="0.15"/>

        {/* Corner marks */}
        <line x1="0" y1="25" x2="55" y2="25" stroke="#E07B39" strokeWidth="2.5" opacity="0.35"/>
        <line x1="0" y1="25" x2="0" y2="80" stroke="#E07B39" strokeWidth="2.5" opacity="0.35"/>
        <line x1="900" y1="575" x2="845" y2="575" stroke="#E07B39" strokeWidth="2.5" opacity="0.35"/>
        <line x1="900" y1="575" x2="900" y2="520" stroke="#E07B39" strokeWidth="2.5" opacity="0.35"/>

        {/* Bottom accent */}
        <rect x="0" y="597" width="900" height="2.5" fill="#E07B39" opacity="0.15"/>
      </svg>
    </div>
  )
}

export default SportBackground