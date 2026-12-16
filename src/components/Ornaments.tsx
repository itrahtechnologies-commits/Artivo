import React from 'react';

export function ArtivoLogoMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left main crimson brush leg */}
      <path
        d="M55 6C48 25 39 46 27 65C26 67 28 68 30 66C41 49 50 30 57 12C58 9 56 4 55 6Z"
        fill="#C91E3E"
      />
      {/* Right crimson short inner stroke */}
      <path
        d="M60 22C63 34 67 47 71 57C72 60 76 59 75 56C71 45 66 32 63 21C62 18 59 19 60 22Z"
        fill="#C91E3E"
      />
      {/* Warm orange sweeping crossbar arc */}
      <path
        d="M21 56C43 32 76 31 103 65C105 67 101 70 98 67C74 37 45 38 24 59C22 61 19 58 21 56Z"
        fill="#F07E13"
      />
    </svg>
  );
}

export function ScribbleDivider({
  color = '#D9826C',
  className = '',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 230 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 23C24 23 48 23.5 64 21C76 19 84 6 77 4.5C70 3 66 16 74 20.5C82 25 99 20 107 11.5C113 5 109 2.5 104 5C98 8 98 20.5 108 21.5C118 22.5 130 16 135 9.5C139 4.5 135 2.5 130 5.5C124 9 125 20.5 136 21.5C148 22.5 178 21.5 228 21.5"
        stroke={color}
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InkSplatterDecoration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M98 11c2.5-1 5.5 2 4 5.5-1.5 3.5-5 5-7 2.5-2-2.5.5-7 3-8Z" fill="#131C24" />
      <path d="M123 6c2-1.5 5 1 4.5 4.5-.5 3.5-4.5 5.5-6.5 3-2-2.5 0-6 2-7.5Z" fill="#131C24" />
      <path d="M77 27c3-1 5 2.5 3.5 6s-5.5 5-7 2c-1.5-3 1-7 3.5-8Z" fill="#131C24" />
      <path d="M107 26c3.5-1.5 7 2 5 6.5-2 4.5-6.5 6-8.5 3-2-3 0-8 3.5-9.5Z" fill="#131C24" />
      <path d="M134 22c2-1 4.5 2 3.5 5-1 3-4.5 4-6 1.5-1.5-2.5.5-5.5 2.5-6.5Z" fill="#131C24" />
      <path d="M55 44c3.5-1 6 3 4 7-2 4-7 6-9 2.5-2-3.5 1.5-8.5 5-9.5Z" fill="#131C24" />
      <path d="M84 48c4-1.5 7 2.5 5 7-2 4.5-7 6-9 2.5-2-3.5 0-8 4-9.5Z" fill="#131C24" />
      <path d="M116 47c3.5-1.5 6.5 2 5 6.5-1.5 4.5-6 6-8 2.5-2-3.5-.5-7.5 3-9Z" fill="#131C24" />
      <path d="M139 45c2.5-1 4.5 2 3.5 5s-4 4-5.5 1.5c-1.5-2.5-.5-5.5 2-6.5Z" fill="#131C24" />
      <path d="M35 67c3-1 5.5 2.5 3.5 6.5-2 4-6 5-7.5 2-1.5-3 1-7.5 4-8.5Z" fill="#131C24" />
      <path d="M64 71c4-1.5 7 3 4.5 7.5-2.5 4.5-7 5.5-8.5 2-1.5-3.5 0-8 4-9.5Z" fill="#131C24" />
      <path d="M97 72c3.5-1.5 6.5 2.5 4.5 7-2 4.5-6.5 5.5-8 2-1.5-3.5 0-7.5 3.5-9Z" fill="#131C24" />
      <path d="M126 70c3.5-1.5 6 2 4.5 6.5-1.5 4.5-6 5.5-7.5 2-1.5-3.5-.5-7 3-8.5Z" fill="#131C24" />
      <path d="M46 95c3.5-1.5 6 2 4.5 6.5-1.5 4.5-6 5.5-7.5 2-1.5-3.5-.5-7 3-8.5Z" fill="#131C24" />
      <path d="M79 96c3.5-1 6 2.5 4.5 6.5-1.5 4-6 5-7.5 2-1.5-3-.5-7.5 3-8.5Z" fill="#131C24" />
      <path d="M108 92c4-1.5 6.5 2.5 4.5 7-2 4.5-6.5 5.5-8 2-1.5-3.5-.5-7.5 3.5-9Z" fill="#131C24" />
      {/* Warm ochre drop */}
      <path d="M132 95c5-1.5 9.5 3.5 7 9.5-2.5 6-9 7.5-12 3-3-4.5 0-11 5-12.5Z" fill="#E08624" />
    </svg>
  );
}

export function MonsteraLeafDecoration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 185"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rich warm ochre organic teardrop backing */}
      <path
        d="M52 94C31 110 26 144 46 164C67 185 113 181 131 154C147 130 130 96 105 86C84 77 67 83 52 94Z"
        fill="#D6882A"
      />
      {/* Monstera leaf line-art */}
      <path
        d="M90 12C64 16 44 35 41 60C40 66 56 67 60 72C63 76 41 79 42 87C43 96 63 94 67 99C70 103 52 110 56 119C61 128 79 121 86 126C91 130 85 141 96 141C114 141 131 124 134 102C136 86 120 82 116 77C112 72 135 69 133 56C131 44 114 48 110 43C106 38 124 28 114 19C107 13 98 11 90 12Z"
        stroke="#36312E"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M90 22C91 58 92 98 95 148"
        stroke="#36312E"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M72 44C79 45 84 49 87 54"
        stroke="#36312E"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M111 45C104 47 98 51 95 57"
        stroke="#36312E"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <ellipse cx="75" cy="74" rx="5.5" ry="3.5" transform="rotate(-15 75 74)" stroke="#36312E" strokeWidth="1.15" />
      <ellipse cx="110" cy="96" rx="6" ry="3.8" transform="rotate(18 110 96)" stroke="#36312E" strokeWidth="1.15" />
      <ellipse cx="76" cy="108" rx="4.5" ry="3" transform="rotate(-20 76 108)" stroke="#36312E" strokeWidth="1.15" />
    </svg>
  );
}

/* Original smooth organic wave transitioning White -> Blush (#FFEFE0) */
export function HeroToAboutWave() {
  return (
    <div className="w-full overflow-hidden leading-none bg-white -mt-px">
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="w-full h-[76px] sm:h-[104px] md:h-[132px] block"
        aria-hidden="true"
      >
        <path
          d="M0,18 C140,18 220,104 350,104 C480,104 540,46 655,46 C785,46 885,118 1030,118 C1175,118 1255,46 1370,46 C1410,46 1430,54 1440,60 L1440,160 L0,160 Z"
          fill="#FFEFE0"
        />
      </svg>
    </div>
  );
}

/* Original smooth organic wave transitioning Blush (#FFEFE0) -> White */
export function BottomWhiteWave() {
  return (
    <div className="w-full overflow-hidden leading-none bg-[#FFEFE0] -mb-px">
      <svg
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="w-full h-[70px] sm:h-[96px] md:h-[118px] block"
        aria-hidden="true"
      >
        <path
          d="M0,92 C130,92 220,20 370,20 C520,20 635,96 790,96 C945,96 1040,40 1180,40 C1300,40 1375,70 1440,74 L1440,140 L0,140 Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}
