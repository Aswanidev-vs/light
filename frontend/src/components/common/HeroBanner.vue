<template>
  <div class="relative h-48 w-full overflow-hidden rounded-xl sm:h-56" aria-hidden="true">
    <div class="absolute inset-0 bg-gradient-to-b from-[#3a2318] via-[#8a4b2b] to-[#e2954d]"></div>
    <svg viewBox="0 0 900 260" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffe0a3" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#f2a03d" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx="620" cy="140" r="80" fill="url(#sun)" />
      <circle cx="620" cy="140" r="26" fill="#ffd58a" opacity="0.9" />
      <path d="M0 175 Q120 130 240 160 T480 150 T700 165 T900 140 L900 260 L0 260Z" fill="#4b2c1d" opacity="0.7" />
      <path d="M0 200 Q160 175 300 195 T600 185 T900 195 L900 260 L0 260Z" fill="#2b1a12" />
      <g fill="#1c110c">
        <path d="M700 185 L760 145 L820 185 Z" />
        <rect x="720" y="180" width="80" height="45" />
        <rect x="742" y="192" width="10" height="12" fill="#f2a03d" opacity="0.8" />
        <rect x="770" y="192" width="10" height="12" fill="#f2a03d" opacity="0.8" />
      </g>
      <path d="M0 225 Q220 210 450 225 T900 220 L900 260 L0 260Z" fill="#150d09" />
    </svg>
    <slot />
  </div>
</template>
