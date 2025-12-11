const { storage, isInitialized } = require('../config/firebase');
const dataLayer = require('./dataLayer');

const uploadReceipt = async (uid, file, metadata) => {
  try {
    let publicUrl;
    let fileName;

    if (isInitialized()) {
      const bucket = storage().bucket();
      fileName = `receipts/${uid}/${Date.now()}_${file.originalname}`;
      const fileUpload = bucket.file(fileName);

      await fileUpload.save(file.buffer, {
        metadata: {
          contentType: file.mimetype
        }
      });

      await fileUpload.makePublic();
      publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    } else {
      fileName = `receipts/${uid}/${Date.now()}_${file.originalname}`;
      publicUrl = `mock://storage/${fileName}`;
    }

    const receiptData = {
      uid,
      fileName: file.originalname,
      fileUrl: publicUrl,
      filePath: fileName,
      descricao: metadata.descricao || '',
      transacaoId: metadata.transacaoId || null,
      criadoEm: new Date().toISOString()
    };

    const result = await dataLayer.createReceipt(uid, receiptData);

    if (metadata.transacaoId) {
      await dataLayer.updateTransaction(uid, metadata.transacaoId, {
        comprovanteId: result.id,
        comprovanteUrl: publicUrl
      });
    }

    return {
      id: result.id,
      url: publicUrl,
      ...receiptData
    };
  } catch (error) {
    throw error;
  }
};

const getReceiptById = async (uid, receiptId) => {
  try {
    const receipt = await dataLayer.getReceipt(uid, receiptId);

    if (!receipt) {
      throw new Error('Comprovante não encontrado');
    }

    return receipt;
  } catch (error) {
    throw error;
  }
};

const getUserReceipts = async (uid) => {
  try {
    return await dataLayer.getReceipts(uid);
  } catch (error) {
    throw error;
  }
};

module.exports = {
  uploadReceipt,
  getReceiptById,
  getUserReceipts
};
