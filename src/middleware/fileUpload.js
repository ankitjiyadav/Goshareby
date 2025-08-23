const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create folders if not exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// File type and size filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|zip/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedTypes.test(ext) && allowedTypes.test(mime)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images, documents, and zip files are allowed."));
  }
};

// Dynamic storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    let folder = 'public/uploads/others'; // default
    if (['.jpeg', '.jpg', '.png', '.gif'].includes(ext)) {
      folder = 'public/uploads/images';
    } else if (['.zip'].includes(ext)) {
      folder = 'public/uploads/zips';
    } else if (['.pdf', '.doc', '.docx'].includes(ext)) {
      folder = 'public/uploads/documents';
    }

    ensureDir(folder);
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// Multer instance
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: fileFilter
});

module.exports = upload;
