-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `bouskoura_market` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `bouskoura_market`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(30) NOT NULL UNIQUE,
  `neighborhood` VARCHAR(100) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin', 'store_owner') DEFAULT 'user',
  `status` ENUM('active', 'banned') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Stores Table
CREATE TABLE IF NOT EXISTS `stores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `owner_id` INT NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `type` ENUM('food', 'grocery', 'pharmacy', 'books', 'custom-print', 'retail') DEFAULT 'food',
  `category_type` ENUM('food', 'grocery', 'pharmacy', 'books', 'custom-print', 'retail') NOT NULL,
  `neighborhood` VARCHAR(100) NOT NULL,
  `logo` VARCHAR(255) DEFAULT NULL,
  `banner` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `delivery_fee` DECIMAL(10,2) DEFAULT 10.00,
  `is_open` TINYINT(1) DEFAULT 1,
  `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  `is_verified` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name_fr` VARCHAR(100) NOT NULL,
  `name_ar` VARCHAR(100) NOT NULL,
  `icon` VARCHAR(50) DEFAULT 'fa-tag',
  `slug` VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Listings Table
CREATE TABLE IF NOT EXISTS `listings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `store_id` INT DEFAULT NULL,
  `listing_type` ENUM('classified', 'store_product') DEFAULT 'classified',
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `condition_type` ENUM('Neuf', 'Occasion') NOT NULL,
  `category_id` INT NOT NULL,
  `neighborhood` VARCHAR(100) NOT NULL,
  `images` JSON NOT NULL,
  `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Chats Table
CREATE TABLE IF NOT EXISTS `chats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `listing_id` INT NOT NULL,
  `buyer_id` INT NOT NULL,
  `seller_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_listing_buyer_seller` (`listing_id`, `buyer_id`, `seller_id`),
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`buyer_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`seller_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Messages Table
CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `chat_id` INT NOT NULL,
  `sender_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `offer_price` DECIMAL(10,2) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`chat_id`) REFERENCES `chats`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Orders Table
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `store_id` INT NOT NULL,
  `buyer_id` INT DEFAULT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `delivery_address` TEXT NOT NULL,
  `neighborhood` VARCHAR(100) NOT NULL,
  `attachment_url` VARCHAR(255) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `items` JSON NOT NULL,
  `subtotal` DECIMAL(10,2) NOT NULL,
  `delivery_fee` DECIMAL(10,2) NOT NULL,
  `total_price` DECIMAL(10,2) NOT NULL,
  `status` ENUM('pending', 'confirmed', 'preparing', 'delivered', 'cancelled') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`buyer_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Reports Table
CREATE TABLE IF NOT EXISTS `reports` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reporter_id` INT NOT NULL,
  `listing_id` INT DEFAULT NULL,
  `reported_user_id` INT DEFAULT NULL,
  `reason` TEXT NOT NULL,
  `status` ENUM('pending', 'resolved', 'dismissed') DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`reported_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SEED DATA --

-- Categories
INSERT IGNORE INTO `categories` (`id`, `name_fr`, `name_ar`, `icon`, `slug`) VALUES
(1, 'Électronique & Informatique', 'إلكترونيات وحواسيب', 'fa-laptop', 'electronique'),
(2, 'Véhicules & Motos', 'سيارات ودراجات', 'fa-car', 'vehicules'),
(3, 'Maison & Meubles', 'أثاث ومنزل', 'fa-couch', 'maison-meubles'),
(4, 'Mode & Accessoires', 'موضة وإكسسوارات', 'fa-shirt', 'mode'),
(5, 'Immobilier', 'عقارات', 'fa-house', 'immobilier'),
(6, 'Loisirs & Sport', 'رياضة وترفيه', 'fa-futbol', 'loisirs-sport'),
(7, 'Services & Emploi', 'خدمات وفرص عمل', 'fa-briefcase', 'services'),
(8, 'Food & Restos', 'مأكولات ومطاعم', 'fa-utensils', 'food'),
(9, 'Épicerie & Hanout', 'بقالة ومواد غذائية', 'fa-basket-shopping', 'grocery'),
(10, 'Pharmacie & Parapharmacie', 'صيدلية ومستحضرات', 'fa-notes-medical', 'pharmacy'),
(11, 'Librairie & Papeterie', 'مكتبة وأدوات مدرسية', 'fa-book-open', 'books'),
(12, 'Imprimerie & Custom Print', 'طباعة وتصميم حسب الطلب', 'fa-print', 'custom-print'),
(13, 'E-commerce & Retail', 'تسوق ومتاجر', 'fa-bag-shopping', 'retail');

-- Default Admin & Vendor Users
INSERT IGNORE INTO `users` (`id`, `name`, `phone`, `neighborhood`, `password`, `role`, `status`) VALUES
(1, 'Admin Bouskoura', '0600000000', 'Ville Verte', '$2a$10$x8R71G.QdKzV57hD3P8Bme4T90f1h0i2j3k4l5m6n7o8p9q0r1s2t', 'admin', 'active'),
(2, 'Chef Youssef', '0611223344', 'Ville Verte', '$2a$10$x8R71G.QdKzV57hD3P8Bme4T90f1h0i2j3k4l5m6n7o8p9q0r1s2t', 'store_owner', 'active'),
(3, 'Moul Hanout El Baraka', '0655667788', 'Bouskoura Centre', '$2a$10$x8R71G.QdKzV57hD3P8Bme4T90f1h0i2j3k4l5m6n7o8p9q0r1s2t', 'store_owner', 'active'),
(4, 'Para Health Victoria', '0644332211', 'Victoria', '$2a$10$x8R71G.QdKzV57hD3P8Bme4T90f1h0i2j3k4l5m6n7o8p9q0r1s2t', 'store_owner', 'active'),
(5, 'PrintExpress Ennassr', '0677889900', 'Ennassr', '$2a$10$x8R71G.QdKzV57hD3P8Bme4T90f1h0i2j3k4l5m6n7o8p9q0r1s2t', 'store_owner', 'active');

-- Sample Stores
INSERT IGNORE INTO `stores` (`id`, `owner_id`, `name`, `type`, `category_type`, `neighborhood`, `logo`, `description`, `phone`, `delivery_fee`, `is_open`, `status`, `is_verified`) VALUES
(1, 2, 'Snack & Grill Ville Verte', 'food', 'food', 'Ville Verte', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200', 'Spécialiste des Tacos XL, Pizzas au feu de bois et Burgers artisanaux à Ville Verte.', '0611223344', 12.00, 1, 'approved', 1),
(2, 3, 'Hanout El Baraka Bouskoura', 'grocery', 'grocery', 'Bouskoura Centre', 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200', 'Épicerie générale, fruits & légumes frais de région, produits laitiers et livraison express.', '0655667788', 8.00, 1, 'approved', 1),
(3, 4, 'Parapharmacie Victoria', 'pharmacy', 'pharmacy', 'Victoria', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200', 'Produits cosmétiques, soins bébé, compléments alimentaires et parapharmacie.', '0644332211', 10.00, 1, 'approved', 1),
(4, 5, 'PrintExpress Custom & Design', 'custom-print', 'custom-print', 'Ennassr', 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=200', 'Impression personnalisée T-shirts, Mugs, Banderoles, Cartes de visite et Cartables.', '0677889900', 15.00, 1, 'approved', 1);

-- Sample Listings & Store Products
INSERT IGNORE INTO `listings` (`id`, `user_id`, `store_id`, `listing_type`, `title`, `description`, `price`, `condition_type`, `category_id`, `neighborhood`, `images`, `status`) VALUES
(1, 1, NULL, 'classified', 'PC Portable Lenovo Core i7 16Go RAM', 'Très bon état, idéal pour travail et études. Batterie 4 heures.', 3200.00, 'Occasion', 1, 'Ville Verte', '["https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600"]', 'approved'),
(2, 1, NULL, 'classified', 'Salon Marocain complet 3 Tsedras', 'Tsedras avec matelas de qualité et tissu brodé beige et or.', 4500.00, 'Occasion', 3, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600"]', 'approved'),
(101, 2, 1, 'store_product', 'Tacos Poulet Double Fromage XL', 'Tacos garni de poulet mariné, frites et sauce gruyère maison.', 45.00, 'Neuf', 8, 'Ville Verte', '["https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600"]', 'approved'),
(102, 2, 1, 'store_product', 'Pizza Royale Feu de Bois', 'Sauce tomate fraiche, mozzarella, viande hachée, champignons et olives.', 65.00, 'Neuf', 8, 'Ville Verte', '["https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600"]', 'approved'),
(103, 3, 2, 'store_product', 'Pack Lait & Fromage Beldi', 'Pack petit-déjeuner: 2L de lait frais + 250g fromage beldi.', 35.00, 'Neuf', 9, 'Bouskoura Centre', '["https://images.unsplash.com/photo-1528751014936-863e6e7a319c?w=600"]', 'approved'),
(104, 4, 3, 'store_product', 'Crème Hydratante Apaisante 50ml', 'Soin peaux sensibles à l\'eau thermale.', 120.00, 'Neuf', 10, 'Victoria', '["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600"]', 'approved'),
(105, 5, 4, 'store_product', 'T-Shirt Personnalisé avec Votre Logo/Photo', 'Impression HD couleur haute résistance sur coton 100%. Envoyez votre image au panier !', 85.00, 'Neuf', 12, 'Ennassr', '["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600"]', 'approved');

-- Seed Chat & Messages (So Admin has active chat immediately)
INSERT IGNORE INTO `chats` (`id`, `listing_id`, `buyer_id`, `seller_id`) VALUES
(1, 1, 2, 1);

INSERT IGNORE INTO `messages` (`id`, `chat_id`, `sender_id`, `message`, `offer_price`) VALUES
(1, 1, 2, 'Salam, wach l-PC portable Lenovo mazal disponible f Bouskoura Ville Verte ?', NULL),
(2, 1, 1, 'Oui, mazal disponible. N9dro ntlaqaw f Marjane Market Ville Verte.', NULL),
(3, 1, 2, 'Offre de prix proposée: 3000 MAD', 3000.00);
