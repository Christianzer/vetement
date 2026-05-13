import Database from 'better-sqlite3'
import { join } from 'path'

const db = new Database(join(process.cwd(), 'sb-luxury.db'))

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    price       INTEGER NOT NULL,
    image       TEXT,
    badge       TEXT,
    description TEXT,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS stock (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    size       TEXT NOT NULL,
    color      TEXT NOT NULL,
    quantity   INTEGER DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(product_id, size, color)
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    token      TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    order_ref  TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name  TEXT,
    phone      TEXT NOT NULL,
    city       TEXT,
    address    TEXT NOT NULL,
    notes      TEXT,
    total      INTEGER NOT NULL,
    status     TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id   INTEGER NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    size         TEXT,
    color        TEXT,
    qty          INTEGER NOT NULL,
    price        INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tryon_attempts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_sid TEXT NOT NULL,
    ip          TEXT NOT NULL,
    product_id  INTEGER NOT NULL,
    result_url  TEXT NOT NULL,
    created_at  TEXT DEFAULT (datetime('now')),
    UNIQUE(visitor_sid, product_id)
  );
`)

// ── Categories ────────────────────────────────────────────────────────────────
const catCount = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c
if (catCount === 0) {
  db.prepare('INSERT INTO categories (name) VALUES (?)').run('Chemises')
  db.prepare('INSERT INTO categories (name) VALUES (?)').run('Vestes & Overshirts')
}

const getChemId = () => (db.prepare("SELECT id FROM categories WHERE name='Chemises'").get() as { id: number }).id
const getVesId  = () => (db.prepare("SELECT id FROM categories WHERE name='Vestes & Overshirts'").get() as { id: number }).id

// ── Products ──────────────────────────────────────────────────────────────────
const productSeed = [
  { name: 'Overshirt Zippé Ivoire',       cat: 'ves', price: 38000, image: '/images/image1.jpg', badge: 'Bestseller', desc: 'Overshirt zippé en coton ivoire, double poche plaquée poitrine, poches basses — workwear élégant signé SB Luxury' },
  { name: 'Chemise Rayée Club',           cat: 'che', price: 32000, image: '/images/image2.jpg', badge: 'Nouveau',    desc: 'Chemise col mao en popeline rayée bleu et blanc, badge écusson brodé, coupe slim premium' },
  { name: 'Chemise Florale Navy',         cat: 'che', price: 35000, image: '/images/image3.jpg', badge: 'Bestseller', desc: 'Chemise col boutonné à imprimé floral camouflage bleu marine, coton premium stretch' },
  { name: 'Chemise Signature Rayures',    cat: 'che', price: 36000, image: '/images/image4.jpg', badge: 'Nouveau',    desc: 'Chemise col mao rayures multicolores bleu, noir et blanc, logo SB brodé — pièce iconique de la collection' },
  { name: 'Veste Bicolore Noir & Blanc',  cat: 'ves', price: 42000, image: '/images/image5.jpg', badge: 'Nouveau',    desc: 'Veste workwear graphique noir et blanc, poches patch contrastées, col chemise — audace et caractère' },
  { name: 'Chemise Oxford Marine',        cat: 'che', price: 33000, image: '/images/image6.jpg', badge: 'Bestseller', desc: 'Chemise oxford bleu marine uni, badge CR brodé blanc, col boutonné — élégance classique et raffinée' },
  { name: 'Veste Mao Anthracite',         cat: 'ves', price: 48000, image: '/images/image7.jpg', badge: 'Bestseller', desc: 'Veste col mao en tweed chevrons anthracite, boutons discrets, poches patch — silhouette structurée et moderne' },
  { name: 'Veste Mao Prestige',           cat: 'ves', price: 52000, image: '/images/image8.jpg', badge: 'Nouveau',    desc: 'Veste col mao laine chevrons avec pochette rouge incluse — le summum du style gentleman SB Luxury' },
]

const insProduct = db.prepare(
  'INSERT OR IGNORE INTO products (name, category_id, price, image, badge, description) VALUES (?,?,?,?,?,?)',
)

const seedProducts = db.transaction(() => {
  const cheId = getChemId()
  const vesId = getVesId()
  for (const p of productSeed) {
    insProduct.run(p.name, p.cat === 'che' ? cheId : vesId, p.price, p.image, p.badge, p.desc)
  }
})
seedProducts()

// ── Stock (par nom de produit pour éviter les erreurs d'ID) ───────────────────
const getId = (name: string) =>
  (db.prepare('SELECT id FROM products WHERE name = ?').get(name) as { id: number } | undefined)?.id

const stockSeed: Array<{ name: string; variants: Array<[string, string, number]> }> = [
  {
    name: 'Overshirt Zippé Ivoire',
    variants: [
      ['S', 'Ivoire', 3], ['M', 'Ivoire', 7], ['L', 'Ivoire', 5], ['XL', 'Ivoire', 3], ['XXL', 'Ivoire', 1],
    ],
  },
  {
    name: 'Chemise Rayée Club',
    variants: [
      ['S', 'Bleu/Blanc', 4], ['M', 'Bleu/Blanc', 8], ['L', 'Bleu/Blanc', 6], ['XL', 'Bleu/Blanc', 3], ['XXL', 'Bleu/Blanc', 1],
    ],
  },
  {
    name: 'Chemise Florale Navy',
    variants: [
      ['S', 'Navy', 3], ['M', 'Navy', 6], ['L', 'Navy', 5], ['XL', 'Navy', 2], ['XXL', 'Navy', 1],
    ],
  },
  {
    name: 'Chemise Signature Rayures',
    variants: [
      ['S', 'Multicolore', 4], ['M', 'Multicolore', 7], ['L', 'Multicolore', 5], ['XL', 'Multicolore', 3], ['XXL', 'Multicolore', 1],
    ],
  },
  {
    name: 'Veste Bicolore Noir & Blanc',
    variants: [
      ['S', 'Noir/Blanc', 3], ['M', 'Noir/Blanc', 6], ['L', 'Noir/Blanc', 4], ['XL', 'Noir/Blanc', 2], ['XXL', 'Noir/Blanc', 1],
    ],
  },
  {
    name: 'Chemise Oxford Marine',
    variants: [
      ['S', 'Marine', 4], ['M', 'Marine', 8], ['L', 'Marine', 6], ['XL', 'Marine', 3], ['XXL', 'Marine', 1],
    ],
  },
  {
    name: 'Veste Mao Anthracite',
    variants: [
      ['S', 'Anthracite', 2], ['M', 'Anthracite', 5], ['L', 'Anthracite', 4], ['XL', 'Anthracite', 3], ['XXL', 'Anthracite', 1],
    ],
  },
  {
    name: 'Veste Mao Prestige',
    variants: [
      ['S', 'Anthracite', 2], ['M', 'Anthracite', 4], ['L', 'Anthracite', 3], ['XL', 'Anthracite', 2], ['XXL', 'Anthracite', 1],
    ],
  },
]

const insStock = db.prepare(
  'INSERT OR IGNORE INTO stock (product_id, size, color, quantity) VALUES (?,?,?,?)',
)

const seedStock = db.transaction(() => {
  for (const product of stockSeed) {
    const productId = getId(product.name)
    if (!productId) continue
    for (const [size, color, qty] of product.variants) {
      insStock.run(productId, size, color, qty)
    }
  }
})
seedStock()

export default db
