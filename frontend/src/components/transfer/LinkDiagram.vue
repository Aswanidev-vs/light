<template>
  <svg
    aria-hidden="true"
    width="240"
    height="88"
    viewBox="0 0 240 88"
    fill="none"
    focusable="false"
    class="block h-auto w-60 max-w-full"
  >
    <!-- link line: neutral hairline between the two nodes -->
    <line
      x1="46"
      y1="44"
      x2="194"
      y2="44"
      stroke="#8d8d8d"
      stroke-opacity="0.32"
      stroke-width="1.5"
      stroke-linecap="round"
    />
    <!-- the single accent tick at the link midpoint -->
    <line x1="112" y1="44" x2="128" y2="44" stroke="#f2f2f2" stroke-width="1.5" stroke-linecap="round" />
    <!-- this device -->
    <rect x="18" y="30" width="28" height="28" rx="6" stroke="#8d8d8d" stroke-opacity="0.7" stroke-width="1.5" />
    <rect x="26" y="38" width="12" height="12" rx="2" stroke="#8d8d8d" stroke-opacity="0.4" stroke-width="1.5" />
    <!-- peer: dashed until a device answers on the other end -->
    <rect
      x="194"
      y="30"
      width="28"
      height="28"
      rx="6"
      stroke="#8d8d8d"
      stroke-opacity="0.7"
      stroke-width="1.5"
      stroke-dasharray="4 4"
    />
  </svg>
</template>
