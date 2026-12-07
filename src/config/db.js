const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let useSQLite = false;
let mysqlPool = null;
let sqliteDb = null;

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '3306'),
  multipleStatements: true,
  allowPublicKeyRetrieval: true
};

function runSqliteQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    let adaptedSql = sql
      .replace(/INSERT IGNORE INTO/gi, 'INSERT OR IGNORE INTO')
      .replace(/ENGINE=InnoDB/gi, '')
      .replace(/DEFAULT CHARSET=utf8mb4/gi, '')
      .replace(/COLLATE=utf8mb4_unicode_ci/gi, '')
      .replace(/CHARACTER SET utf8mb4/gi, '')
      .replace(/AUTO_INCREMENT/gi, 'AUTOINCREMENT');

    const cleanSql = adaptedSql.trim();

    if (cleanSql.toUpperCase().startsWith('SELECT') || cleanSql.toUpperCase().startsWith('PRAGMA')) {
      sqliteDb.all(adaptedSql, params, (err, rows) => {
        if (err) return reject(err);
        resolve([rows, []]);
      });
    } else {
      sqliteDb.run(adaptedSql, params, function (err) {
        if (err) return reject(err);
        resolve([{ insertId: this.lastID, affectedRows: this.changes }, []]);
      });
    }
  });
}

async function initDatabase() {
  const dbName = process.env.DB_NAME || 'bouskoura_market';

  try {
    console.log('[DB] Attempting MySQL connection...');
    const tempConnection = await mysql.createConnection(dbConfig);
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await tempConnection.end();

    mysqlPool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const schemaPath = path.join(__dirname, '../../schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await mysqlPool.query(schemaSql);
    }

    try { await mysqlPool.query(`ALTER TABLE users ADD COLUMN address VARCHAR(255) DEFAULT NULL;`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE users ADD COLUMN avatar VARCHAR(255) DEFAULT NULL;`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE listings ADD COLUMN store_id INT DEFAULT NULL;`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE listings ADD COLUMN listing_type VARCHAR(20) DEFAULT 'classified';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE listings ADD COLUMN options JSON DEFAULT NULL;`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE listings ADD COLUMN original_price DECIMAL(10,2) DEFAULT NULL;`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE stores ADD COLUMN type VARCHAR(50) DEFAULT 'food';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE stores ADD COLUMN category_type VARCHAR(50) DEFAULT 'food';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE stores ADD COLUMN opening_time VARCHAR(10) DEFAULT '09:00';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE stores ADD COLUMN closing_time VARCHAR(10) DEFAULT '23:00';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE stores ADD COLUMN opening_days VARCHAR(50) DEFAULT '7j/7';`); } catch(e){}
    try { await mysqlPool.query(`ALTER TABLE orders ADD COLUMN attachment_url VARCHAR(255) DEFAULT NULL;`); } catch(e){}

    try { await mysqlPool.query(`UPDATE stores SET is_open = 1;`); } catch(e){}
    try { await mysqlPool.query(`UPDATE stores SET type = 'grocery', category_type = 'grocery' WHERE name LIKE '%Hanout%' OR name LIKE '%Épicerie%' OR id = 2;`); } catch(e){}

    await seedAdminUser(mysqlPool, false);

    console.log('[DB] MySQL Database Connected & Schemas Synchronized.');
  } catch (mysqlErr) {
    console.warn('[DB Warning] MySQL Connection Failed (' + mysqlErr.message + ').');
    console.warn('[DB Fallback] Switching seamlessly to SQLite local storage (bouskoura.db)...');
    useSQLite = true;

    const dbPath = path.join(__dirname, '../../bouskoura.db');
    sqliteDb = new sqlite3.Database(dbPath);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        neighborhood TEXT NOT NULL,
        address TEXT DEFAULT NULL,
        avatar TEXT DEFAULT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name_fr TEXT NOT NULL,
        name_ar TEXT NOT NULL,
        icon TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL
      );
    `);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS stores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        type TEXT DEFAULT 'food',
        category_type TEXT DEFAULT 'food',
        neighborhood TEXT NOT NULL,
        logo TEXT,
        banner TEXT,
        description TEXT,
        phone TEXT NOT NULL,
        delivery_fee REAL DEFAULT 10.00,
        opening_time TEXT DEFAULT '09:00',
        closing_time TEXT DEFAULT '23:00',
        opening_days TEXT DEFAULT '7j/7',
        is_open INTEGER DEFAULT 1,
        status TEXT DEFAULT 'approved',
        is_verified INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS listings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        store_id INTEGER DEFAULT NULL,
        listing_type TEXT DEFAULT 'classified',
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        original_price REAL DEFAULT NULL,
        condition_type TEXT DEFAULT 'Neuf',
        category_id INTEGER NOT NULL,
        neighborhood TEXT NOT NULL,
        images TEXT NOT NULL,
        options TEXT DEFAULT NULL,
        status TEXT DEFAULT 'approved',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );
    `);

    try { await runSqliteQuery(`ALTER TABLE users ADD COLUMN address TEXT DEFAULT NULL;`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE users ADD COLUMN avatar TEXT DEFAULT NULL;`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE listings ADD COLUMN store_id INTEGER DEFAULT NULL;`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE listings ADD COLUMN listing_type TEXT DEFAULT 'classified';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE listings ADD COLUMN options TEXT DEFAULT NULL;`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE listings ADD COLUMN original_price REAL DEFAULT NULL;`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE stores ADD COLUMN type TEXT DEFAULT 'food';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE stores ADD COLUMN category_type TEXT DEFAULT 'food';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE stores ADD COLUMN opening_time TEXT DEFAULT '09:00';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE stores ADD COLUMN closing_time TEXT DEFAULT '23:00';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE stores ADD COLUMN opening_days TEXT DEFAULT '7j/7';`); } catch(e){}
    try { await runSqliteQuery(`ALTER TABLE orders ADD COLUMN attachment_url TEXT DEFAULT NULL;`); } catch(e){}

    try { await runSqliteQuery(`UPDATE stores SET is_open = 1;`); } catch(e){}
    try { await runSqliteQuery(`UPDATE stores SET type = 'grocery', category_type = 'grocery' WHERE name LIKE '%Hanout%' OR name LIKE '%Épicerie%' OR id = 2;`); } catch(e){}

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS chats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listing_id INTEGER NOT NULL,
        buyer_id INTEGER NOT NULL,
        seller_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chat_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        offer_price REAL DEFAULT NULL,
        is_read INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    try { await runSqliteQuery(`ALTER TABLE messages ADD COLUMN is_read INTEGER DEFAULT 0;`); } catch(e){}

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        store_id INTEGER NOT NULL,
        buyer_id INTEGER DEFAULT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        delivery_address TEXT NOT NULL,
        neighborhood TEXT NOT NULL,
        attachment_url TEXT DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        items TEXT NOT NULL,
        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        total_price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
        FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await runSqliteQuery(`
      CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reporter_id INTEGER NOT NULL,
        listing_id INTEGER DEFAULT NULL,
        reported_user_id INTEGER DEFAULT NULL,
        reason TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE SET NULL,
        FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    // Seed All Categories
    const categoriesSeed = [
      [1, 'Électronique & Informatique', 'إلكترونيات وحواسيب', 'fa-laptop', 'electronique'],
      [2, 'Véhicules & Motos', 'سيارات ودراجات', 'fa-car', 'vehicules'],
      [3, 'Maison & Meubles', 'أثاث ومنزل', 'fa-couch', 'maison-meubles'],
      [4, 'Mode & Accessoires', 'موضة وإكسسوارات', 'fa-shirt', 'mode'],
      [5, 'Immobilier', 'عقارات', 'fa-house', 'immobilier'],
      [6, 'Loisirs & Sport', 'رياضة وترفيه', 'fa-futbol', 'loisirs-sport'],
      [7, 'Services & Emploi', 'خدمات وفرص عمل', 'fa-briefcase', 'services'],
      [8, 'Food & Restos', 'مأكولات ومطاعم', 'fa-utensils', 'food'],
      [9, 'Épicerie & Hanout', 'بقالة ومواد غذائية', 'fa-basket-shopping', 'grocery'],
      [10, 'Pharmacie & Parapharmacie', 'صيدلية ومستحضرات', 'fa-notes-medical', 'pharmacy'],
      [11, 'Librairie & Papeterie', 'مكتبة وأدوات مدرسية', 'fa-book-open', 'books'],
      [12, 'Imprimerie & Custom Print', 'طباعة وتصميم حسب الطلب', 'fa-print', 'custom-print'],
      [13, 'E-commerce & Retail', 'تسوق ومتاجر', 'fa-bag-shopping', 'retail']
    ];

    for (const cat of categoriesSeed) {
      await runSqliteQuery(
        `INSERT OR IGNORE INTO categories (id, name_fr, name_ar, icon, slug) VALUES (?, ?, ?, ?, ?)`,
        cat
      );
    }

    await seedAdminUser(null, true);

    // Seed Vendors & Stores ONLY if stores table is completely empty!
    const [existingStores] = await runSqliteQuery(`SELECT COUNT(*) as count FROM stores`);
    const storeCount = existingStores && existingStores[0] ? existingStores[0].count : 0;

    if (storeCount === 0) {
      const storeOwnersSeed = [
        [2, 'Chef Youssef', '0611223344', 'Ville Verte'],
        [3, 'Moul Hanout El Baraka', '0655667788', 'Bouskoura Centre'],
        [4, 'Para Health Victoria', '0644332211', 'Victoria'],
        [5, 'PrintExpress Ennassr', '0677889900', 'Ennassr']
      ];

      const defaultPassHash = await bcrypt.hash('admin123', 10);
      for (const owner of storeOwnersSeed) {
        await runSqliteQuery(
          `INSERT OR IGNORE INTO users (id, name, phone, neighborhood, password, role, status) VALUES (?, ?, ?, ?, ?, 'store_owner', 'active')`,
          [owner[0], owner[1], owner[2], owner[3], defaultPassHash]
        );
      }

      const storesSeed = [
        [1, 2, 'Snack & Grill Ville Verte', 'food', 'food', 'Ville Verte', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200', 'Spécialiste des Tacos XL, Pizzas au feu de bois et Burgers artisanaux à Ville Verte.', '0611223344', 12.00, '09:00', '23:30', '7j/7', 1, 'approved', 1],
        [2, 3, 'Hanout El Baraka Bouskoura', 'grocery', 'grocery', 'Bouskoura Centre', 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200', 'Épicerie générale, fruits & légumes frais de région, produits laitiers et livraison express.', '0655667788', 8.00, '08:00', '22:00', '7j/7', 1, 'approved', 1],
        [3, 4, 'Parapharmacie Victoria', 'pharmacy', 'pharmacy', 'Victoria', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200', 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=1200', 'Produits cosmétiques, soins bébé, compléments alimentaires et parapharmacie.', '0644332211', 10.00, '09:00', '21:00', 'Lun - Sam', 1, 'approved', 1],
        [4, 5, 'PrintExpress Custom & Design', 'custom-print', 'custom-print', 'Ennassr', 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=200', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200', 'Impression personnalisée T-shirts, Mugs, Banderoles, Cartes de visite et Cartables.', '0677889900', 15.00, '09:00', '19:00', 'Lun - Sam', 1, 'approved', 1]
      ];

      for (const st of storesSeed) {
        await runSqliteQuery(
          `INSERT INTO stores (id, owner_id, name, type, category_type, neighborhood, logo, banner, description, phone, delivery_fee, opening_time, closing_time, opening_days, is_open, status, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          st
        );
      }
    }

    // Seed Listings ONLY if listings table is completely empty!
    const [existingListings] = await runSqliteQuery(`SELECT COUNT(*) as count FROM listings`);
    const listingCount = existingListings && existingListings[0] ? existingListings[0].count : 0;

    if (listingCount === 0) {
      const storeItemsSeed = [
        [1, 1, null, 'classified', 'PC Portable Lenovo Core i7 16Go RAM', 'Très bon état, idéal pour travail et études.', 3200.00, 3800.00, 'Occasion', 1, 'Ville Verte', '["https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600"]', null, 'approved'],
        [2, 1, null, 'classified', 'Salon Marocain complet 3 Tsedras', 'Tsedras avec matelas de qualité et tissu brodé beige et or.', 4500.00, 5200.00, 'Occasion', 3, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600"]', null, 'approved'],
        [101, 2, 1, 'store_product', 'Tacos Poulet Double Fromage XL', 'Tacos garni de poulet mariné, frites et sauce gruyère maison.', 45.00, 55.00, 'Neuf', 8, 'Ville Verte', '["https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600"]', '[{"name":"Sauce Algérienne","price":0},{"name":"Sauce Samouraï","price":0},{"name":"Extra Fromage Gruyère","price":5},{"name":"Supplément Oignons","price":3}]', 'approved'],
        [102, 2, 1, 'store_product', 'Pizza Royale Feu de Bois', 'Sauce tomate fraiche, mozzarella, viande hachée, champignons et olives.', 65.00, 80.00, 'Neuf', 8, 'Ville Verte', '["https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600"]', '[{"name":"Taille XL (+15 MAD)","price":15},{"name":"Extra Mozzarella","price":7},{"name":"Champignons Frais","price":5}]', 'approved'],
        [103, 3, 2, 'store_product', 'Pack Lait & Fromage Beldi', 'Pack petit-déjeuner: 2L de lait frais + 250g fromage beldi.', 35.00, 42.00, 'Produits Laitiers', 9, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1528751014936-863e6e7a319c?w=600"]', null, 'approved'],
        [106, 3, 2, 'store_product', 'Huile d\'Olive Beldi Vierge 1 Litre', 'Huile d\'olive pure de première pression à froid, terroir marocain.', 75.00, 90.00, 'Épicerie Salée', 9, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600"]', null, 'approved'],
        [107, 3, 2, 'store_product', 'Pack Eau Minérale Sidi Ali 6x1.5L', 'Pack de 6 bouteilles d\'eau minérale naturelle Sidi Ali.', 32.00, 38.00, 'Boissons & Eaux', 9, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=600"]', null, 'approved'],
        [108, 3, 2, 'store_product', 'Couscous Dari Fin 1kg', 'Semoule de couscous fin de qualité supérieure.', 14.00, 18.00, 'Épicerie Salée', 9, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"]', null, 'approved'],
        [104, 4, 3, 'store_product', 'Crème Hydratante Apaisante 50ml', 'Soin peaux sensibles à l\'eau thermale.', 120.00, 150.00, 'Soins & Cosmétiques', 10, 'Victoria', '["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600"]', null, 'approved'],
        [105, 5, 4, 'store_product', 'T-Shirt Personnalisé avec Votre Logo/Photo', 'Impression HD couleur haute résistance sur coton 100%. Envoyez votre image au panier !', 85.00, 110.00, 'Textile & Mode', 12, 'Ennassr', '["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600"]', '[{"name":"Taille M","price":0},{"name":"Taille L","price":0},{"name":"Taille XL (+10 MAD)","price":10},{"name":"Impression Recto-Verso (+20 MAD)","price":20}]', 'approved']
      ];

      for (const item of storeItemsSeed) {
        await runSqliteQuery(
          `INSERT INTO listings (id, user_id, store_id, listing_type, title, description, price, original_price, condition_type, category_id, neighborhood, images, options, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          item
        );
      }
    }

    console.log('[DB] SQLite Database ready with address column & persistent user deletions.');
  }
}

async function seedAdminUser(poolInstance, isSqlite) {
  const queryFn = isSqlite
    ? (sql, params) => runSqliteQuery(sql, params)
    : (sql, params) => poolInstance.query(sql, params);

  const hashedAdminPassword = await bcrypt.hash('admin123', 10);

  const [existingAdmin] = await queryFn('SELECT * FROM users WHERE phone = ?', ['0600000000']);

  if (existingAdmin.length === 0) {
    await queryFn(
      `INSERT INTO users (name, phone, neighborhood, password, role, status) VALUES (?, ?, ?, ?, ?, ?)`,
      ['Admin Bouskoura', '0600000000', 'Ville Verte', hashedAdminPassword, 'admin', 'active']
    );
    console.log('[DB] Created default Admin account: 0600000000 / admin123');
  } else {
    await queryFn(
      `UPDATE users SET password = ?, role = 'admin', status = 'active' WHERE phone = ?`,
      [hashedAdminPassword, '0600000000']
    );
  }
}

const initPromise = initDatabase();

module.exports = {
  query: async (sql, params = []) => {
    await initPromise;
    if (useSQLite) {
      return runSqliteQuery(sql, params);
    } else {
      return mysqlPool.query(sql, params);
    }
  }
};
