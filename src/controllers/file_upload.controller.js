const constant = require('../common/constant');
const response = require('../common/utils').response;
const logActivity = require('../middleware/logActivity');
const path = require('path');


exports.uploadFile = async (req, res) => {
    
    if (!req.file) {
        return res.status(400).json({ status: 'failed', message: 'No file uploaded' });
    }
    const userTokenData = req.user;
    // console.log(userTokenData)
    const ext = path.extname(req.file.originalname).toLowerCase();

    let fileType = 'other';
    if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
        fileType = 'image';
    } else if (['.pdf', '.doc', '.docx'].includes(ext)) {
        fileType = 'document';
    } else if (ext === '.zip') {
        fileType = 'zip';
    }
    const publicUrl = `${req.protocol}://${req.get('host')}/public/upload/${fileType}/${path.basename(req.file.path)}`;
    let resObject = {
        fileType: fileType,
        originalName: req.file.originalname,
        filePath: req.file.path,
        url: publicUrl
    }
    await logActivity(req, userTokenData.user_id, `File upload successfull And File type : ${fileType}`, `Responce Details : ${JSON.stringify(resObject)}`);
    dataSet = response("200", "success", resObject, "File uploaded successfully");
    res.status(200).send(dataSet);
};
