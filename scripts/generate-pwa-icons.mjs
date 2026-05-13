import sharp from 'sharp'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const src = join(__dirname, '../public/images/logo.jpg')
const out = join(__dirname, '../public')

await sharp(src).resize(192, 192, { fit: 'contain', background: '#F5F7FA' }).png().toFile(join(out, 'pwa-192.png'))
console.log('✓ pwa-192.png')

await sharp(src).resize(512, 512, { fit: 'contain', background: '#F5F7FA' }).png().toFile(join(out, 'pwa-512.png'))
console.log('✓ pwa-512.png')
