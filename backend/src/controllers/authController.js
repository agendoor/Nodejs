const authService = require('../services/authService');
const { validationResult } = require('express-validator');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const userData = req.body;
    const result = await authService.createUser(userData);
    
    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: result
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao criar usuário'
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { uid, email } = req.user;
    const profileData = req.body;
    
    const result = await authService.updateUserProfile(uid, profileData, email);
    
    res.status(200).json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: result
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao atualizar perfil'
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const { uid, email, name, phone_number } = req.user;
    const userInfo = { email, name, phone_number };
    const profile = await authService.getUserById(uid, userInfo);
    
    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar perfil'
    });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const { uid } = req.user;
    
    await authService.deleteUserAccount(uid);
    
    res.status(200).json({
      success: true,
      message: 'Conta excluída com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar conta:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao deletar conta'
    });
  }
};

const dataLayer = require('../services/dataLayer');
const whatsappPhoneService = require('../services/whatsappPhoneService');

const getDependents = async (req, res) => {
  try {
    const { uid } = req.user;
    
    const dependents = await dataLayer.getDependentPhones(uid);
    
    res.status(200).json({
      success: true,
      data: dependents
    });
  } catch (error) {
    console.error('Erro ao buscar dependentes:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar dependentes'
    });
  }
};

const addDependent = async (req, res) => {
  try {
    const { uid } = req.user;
    const { nome, telefone } = req.body;
    
    if (!nome || !telefone) {
      return res.status(400).json({
        success: false,
        message: 'Nome e telefone são obrigatórios'
      });
    }
    
    const existingDependents = await dataLayer.getDependentPhones(uid);
    if (existingDependents && existingDependents.length >= 1) {
      return res.status(400).json({
        success: false,
        message: 'Limite de 1 dependente atingido. Remova o dependente atual para adicionar outro.'
      });
    }
    
    const normalizedPhone = whatsappPhoneService.normalizePhoneNumber(telefone);
    
    const phoneExists = await dataLayer.checkDependentPhoneExists(normalizedPhone);
    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: 'Este telefone já está cadastrado como dependente'
      });
    }
    
    const existingUser = await whatsappPhoneService.getUserIdByPhoneNumber(normalizedPhone);
    if (existingUser && existingUser.tipo === 'titular') {
      return res.status(400).json({
        success: false,
        message: 'Este telefone já está cadastrado como titular de outra conta'
      });
    }
    
    const dependent = await dataLayer.addDependentPhone(uid, {
      nome: nome.trim(),
      telefone: normalizedPhone
    });
    
    res.status(201).json({
      success: true,
      message: 'Dependente adicionado com sucesso',
      data: dependent
    });
  } catch (error) {
    console.error('Erro ao adicionar dependente:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao adicionar dependente'
    });
  }
};

const removeDependent = async (req, res) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID do dependente é obrigatório'
      });
    }
    
    await dataLayer.removeDependentPhone(uid, id);
    
    res.status(200).json({
      success: true,
      message: 'Dependente removido com sucesso'
    });
  } catch (error) {
    console.error('Erro ao remover dependente:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao remover dependente'
    });
  }
};

module.exports = {
  register,
  updateProfile,
  getUserProfile,
  deleteAccount,
  getDependents,
  addDependent,
  removeDependent
};
