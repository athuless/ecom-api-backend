// 1. Import multer
import multer from "multer";
import fs from "fs";
import path from "path";

// 2. Ensure uploads folder exists
const uploadPath = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

// 3. Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const safeDate = new Date()
      .toISOString()
      .replace(/:/g, "-");

    cb(null, `${safeDate}-${file.originalname}`);
  },
});

// 4. Export upload middleware
export const upload = multer({ storage });
