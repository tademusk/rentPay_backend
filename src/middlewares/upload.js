const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create folder if not exists
const createFolder = (folder) => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, {
      recursive: true,
    });
  }
};

const storage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      createFolder(folder);
      cb(null, folder);
    },

    filename: (req, file, cb) => {
      const ext =
        path.extname(
          file.originalname
        );

      cb(
        null,
        `${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}${ext}`
      );
    },
  });

const uploadFactory = ({
  folder = "uploads",
  type = "both", // image | pdf | both
  maxSize = 5 * 1024 * 1024,
}) => {
  const fileFilter = (
    req,
    file,
    cb
  ) => {
    const imageTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    const pdfTypes = [
      "application/pdf",
    ];

    if (
      type === "image" &&
      imageTypes.includes(
        file.mimetype
      )
    ) {
      return cb(null, true);
    }

    if (
      type === "pdf" &&
      pdfTypes.includes(
        file.mimetype
      )
    ) {
      return cb(null, true);
    }

    if (
      type === "both" &&
      [
        ...imageTypes,
        ...pdfTypes,
      ].includes(file.mimetype)
    ) {
      return cb(null, true);
    }

    cb(
      new Error(
        `Only ${type} files are allowed`
      )
    );
  };

  return multer({
    storage: storage(folder),
    fileFilter,
    limits: {
      fileSize: maxSize,
    },
  });
};

module.exports = uploadFactory;