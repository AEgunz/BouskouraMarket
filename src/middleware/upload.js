const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Format de fichier non pris en charge. Veuillez télécharger une image ou un PDF.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const uploadMultiple = upload.fields([
  { name: 'images', maxCount: 6 },
  { name: 'attachment', maxCount: 1 },
  { name: 'logo', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
  { name: 'cover_image', maxCount: 1 },
  { name: 'option_images', maxCount: 10 }
]);

const processImages = async (req, res, next) => {
  try {
    req.processedImages = [];
    req.processedOptionImages = [];

    if (req.files) {
      // Process main images
      if (req.files.images && req.files.images.length > 0) {
        for (const file of req.files.images) {
          if (file.mimetype.startsWith('image/')) {
            const filename = `img-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
            const filepath = path.join(uploadDir, filename);

            await sharp(file.buffer)
              .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 80 })
              .toFile(filepath);

            req.processedImages.push(`/uploads/${filename}`);
          }
        }
      }

      // Process single logo
      if (req.files.logo && req.files.logo.length > 0) {
        const file = req.files.logo[0];
        if (file.mimetype.startsWith('image/')) {
          const filename = `logo-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
          const filepath = path.join(uploadDir, filename);

          await sharp(file.buffer)
            .resize(400, 400, { fit: 'cover' })
            .webp({ quality: 85 })
            .toFile(filepath);

          req.processedLogo = `/uploads/${filename}`;
        }
      }

      // Process cover photo / banner
      const coverFile = (req.files.cover_image && req.files.cover_image[0]) || (req.files.banner && req.files.banner[0]);
      if (coverFile && coverFile.mimetype.startsWith('image/')) {
        const filename = `cover-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        const filepath = path.join(uploadDir, filename);

        await sharp(coverFile.buffer)
          .resize(1600, 800, { fit: 'cover' })
          .webp({ quality: 85 })
          .toFile(filepath);

        req.processedCover = `/uploads/${filename}`;
      }

      // Process option images
      if (req.files.option_images && req.files.option_images.length > 0) {
        for (const file of req.files.option_images) {
          if (file.mimetype.startsWith('image/')) {
            const filename = `opt-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
            const filepath = path.join(uploadDir, filename);

            await sharp(file.buffer)
              .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 80 })
              .toFile(filepath);

            req.processedOptionImages.push(`/uploads/${filename}`);
          }
        }
      }

      // Process single attachment (PDF or image)
      if (req.files.attachment && req.files.attachment.length > 0) {
        const file = req.files.attachment[0];
        if (file.mimetype === 'application/pdf') {
          const filename = `doc-${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`;
          const filepath = path.join(uploadDir, filename);
          fs.writeFileSync(filepath, file.buffer);
          req.processedAttachment = `/uploads/${filename}`;
        } else if (file.mimetype.startsWith('image/')) {
          const filename = `doc-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
          const filepath = path.join(uploadDir, filename);
          await sharp(file.buffer)
            .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 85 })
            .toFile(filepath);
          req.processedAttachment = `/uploads/${filename}`;
        }
      }
    }

    next();
  } catch (error) {
    console.error('Erreur lors du traitement d\'image avec Sharp:', error);
    next(error);
  }
};

module.exports = {
  uploadMultiple,
  processImages
};
