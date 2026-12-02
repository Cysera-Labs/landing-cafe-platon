import sharp from 'sharp'
import { stat } from 'node:fs/promises'
import path from 'node:path'

// Widths follow how large each photo renders at 2x density.
const jobs = [
  ['storefront.jpg', 1200], // hero panel and the wide figure in "Tempatnya"
  ['cappuccino.jpg', 720], // photo strip only
  ['cappuccino-top.jpg', 720], // photo strip only
  ['iced-latte.jpg', 720], // photo strip and the small figure in "Tempatnya"
  ['mie-kari.jpg', 720], // photo strip only
  ['nasi-goreng.jpg', 720], // photo strip only
  ['tapegato.jpg', 720], // photo strip only
  ['cake.jpg', 720], // photo strip only
]

let totalBefore = 0
let totalAfter = 0

for (const [file, width] of jobs) {
  const input = path.join('public/images', file)
  const output = input.replace(/\.jpg$/, '.webp')

  const before = (await stat(input)).size
  const info = await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(output)

  totalBefore += before
  totalAfter += info.size

  console.log(
    `${file.padEnd(20)} ${(before / 1024).toFixed(0).padStart(5)}KB -> ` +
      `${path.basename(output).padEnd(20)} ${info.width}x${info.height} ` +
      `${(info.size / 1024).toFixed(0).padStart(4)}KB`
  )
}

console.log(
  `\nTotal: ${(totalBefore / 1024 / 1024).toFixed(2)}MB -> ` +
    `${(totalAfter / 1024 / 1024).toFixed(2)}MB`
)
