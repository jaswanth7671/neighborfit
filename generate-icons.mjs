import sharp from 'sharp'
import { writeFileSync } from 'fs'

// NeighborFit icon SVG — sky blue rounded square + white person walking + location pin
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="110" fill="url(#bg)"/>

  <!-- Person walking (centered, white) -->
  <!-- Head -->
  <circle cx="260" cy="108" r="38" fill="white"/>

  <!-- Body torso -->
  <path d="M230 148 Q220 200 215 240 L185 320 L215 332 L248 258 L278 332 L308 316 L272 236 Q268 196 265 148 Z" fill="white"/>

  <!-- Left arm swinging forward -->
  <path d="M228 168 L168 220 L180 240 L242 192 Z" fill="white"/>

  <!-- Right arm swinging back -->
  <path d="M262 168 L318 200 L308 222 L256 190 Z" fill="white"/>

  <!-- Location pin at bottom right -->
  <circle cx="360" cy="360" r="68" fill="white" opacity="0.18"/>
  <path d="M360 295 C333 295 312 316 312 343 C312 378 360 415 360 415 C360 415 408 378 408 343 C408 316 387 295 360 295 Z" fill="white"/>
  <circle cx="360" cy="343" r="18" fill="#0EA5E9"/>
</svg>
`

async function generate() {
  const buf = Buffer.from(svg)

  await sharp(buf).resize(512, 512).png().toFile('public/icon-512.png')
  console.log('✅ icon-512.png created')

  await sharp(buf).resize(192, 192).png().toFile('public/icon-192.png')
  console.log('✅ icon-192.png created')

  await sharp(buf).resize(180, 180).png().toFile('public/apple-touch-icon.png')
  console.log('✅ apple-touch-icon.png created')

  await sharp(buf).resize(32, 32).png().toFile('public/favicon-32.png')
  console.log('✅ favicon-32.png created')
}

generate().catch(console.error)
