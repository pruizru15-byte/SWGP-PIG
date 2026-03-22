const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Carpeta dinámica basada en la ruta o parámetro personalizado
        const subFolder = req.baseUrl.includes('cerda') ? 'cerdas' : 
                         req.baseUrl.includes('padrillo') ? 'padrillos' : 'otros';
        
        const uploadDir = path.join(__dirname, '../../uploads', subFolder);
        
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const prefix = req.baseUrl.includes('cerda') ? 'cerda-' : 
                      req.baseUrl.includes('padrillo') ? 'padrillo-' : 'file-';
        cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('No es una imagen válida'), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: fileFilter
});

module.exports = upload;
