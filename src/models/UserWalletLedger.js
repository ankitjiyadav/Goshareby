const mongoose = require('mongoose');

// Ledger Schema
const userWalletLedgerSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  transaction_id: { type: String, required: true, unique: true },
  balance: { type: Number, required: true },
  amount: { type: Number, required: true },
  action: { type: String, enum: ["credit", "debit"], required: true },
  parent_user_id: { type: String },
  parent_user_type: { type: String },
}, { timestamps: true, collection: "user_wallet_ledger" });

// Wallet Schema
const userWalletSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  parent_user_id: { type: String },
  balance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Export dono alag
const UserWalletLedger = mongoose.model('UserWalletLedger', userWalletLedgerSchema);
const UserWallet = mongoose.model('UserWallet', userWalletSchema);

module.exports = { UserWalletLedger, UserWallet };
