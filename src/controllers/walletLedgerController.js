// controllers/walletLedgerController.js
const UserWalletLedger = require('../models/UserWalletLedger');

exports.addTransaction = async (req, res) => {
  try {
    const {
      user_id,
      transaction_id,
      amount,
      action,
      parent_user_id,
      parent_user_type,
    } = req.body;

    if (!user_id || !transaction_id || amount === undefined || !action) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // ensure amount is number
    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    // Duplicate transaction check
    const existingTransaction = await UserWalletLedger.findOne({ transaction_id });
    if (existingTransaction) {
      return res.status(400).json({ message: 'Transaction already exists' });
    }

    // Get last balance of user (most recent)
    const lastEntry = await UserWalletLedger.findOne({ user_id }).sort({ createdAt: -1 });
    let balance = lastEntry ? lastEntry.balance : 0;

    // Update balance
    if (action === 'credit') {
      balance = balance + amt;
    } else if (action === 'debit') {
      if (balance < amt) {
        return res.status(400).json({ message: 'Insufficient Balance' });
      }
      balance = balance - amt;
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }

    const newTransaction = new UserWalletLedger({
      user_id,
      transaction_id,
      balance,
      amount: amt,
      action,
      parent_user_id,
      parent_user_type,
    });

    await newTransaction.save();

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction: newTransaction,
    });
  } catch (error) {
    console.error('Error adding transaction:', error);
    // if Mongo unique index error:
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate transaction id' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getLedger = async (req, res) => {
  try {
    const { user_id } = req.params;
    const ledger = await UserWalletLedger.find({ user_id }).sort({ createdAt: -1 });
    res.json(ledger);
  } catch (err) {
    console.error('Get ledger error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getBalance = async (req, res) => {
  try {
    const { user_id } = req.params;
    const lastEntry = await UserWalletLedger.findOne({ user_id }).sort({ createdAt: -1 });
    const balance = lastEntry ? lastEntry.balance : 0;
    res.json({ user_id, balance });
  } catch (err) {
    console.error('Get balance error:', err);
    res.status(500).json({ error: err.message });
  }
};
