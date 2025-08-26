const { UserWallet } = require('../models/UserWalletLedger');

// Create Wallet
exports.createWallet = async (req, res) => {
  try {
    const { user_id, parent_user_id, balance } = req.body;

    if (!user_id) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingWallet = await UserWallet.findOne({ user_id });
    if (existingWallet) {
      return res.status(400).json({ message: 'Wallet already exists' });
    }

    const wallet = new UserWallet({
      user_id,
      parent_user_id,
      balance: balance || 0,
    });

    await wallet.save();
    res.status(201).json({ message: 'Wallet created successfully', wallet });
  } catch (error) {
    console.error('Error creating wallet:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get wallet by user_id
exports.getWallet = async (req, res) => {
  try {
    const { user_id } = req.params;
    if (!user_id) {
      return res.status(400).json({ message: 'Missing user_id' });
    }
    const wallet = await UserWallet.findOne({ user_id });
    if (!wallet) {
      return res.status(404).json({ message: 'Wallet not found' });
    }
    res.status(200).json({ wallet });
  } catch (error) {
    console.log('Error fetching wallet:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get all wallets
exports.getAllWallets = async (req, res) => {
  try {
    const wallets = await UserWallet.find();
    res.status(200).json({ wallets });
  } catch (error) {
    console.log('Error fetching wallets:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
