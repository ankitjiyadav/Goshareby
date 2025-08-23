const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    service_id: { type: Number, default: 0 },
    service_name: { type: String, required: true, unique: true, trim: true },
    channel : { type: String, required: true},
    description: { type: String, default: '' },
    service_code: { type: String, required: true },
    status: { type: String, required: true }
}, { timestamps: true });
const Service = mongoose.model('service_master', serviceSchema);


const assignServiceSchema = new mongoose.Schema({
    user_id: { type: String, required: true },
    service_id: { type: Number, required: true },
    validity_from: { type: String, required: false },
    validity_to: { type: String, required: false },
    status: { type: String, required: false },
    validity_from: { type: String, required: false },
    validity_to: { type: String, required: false },
    parent_user_id: { type: String, required: false },
    parent_user_type: { type: String, required: false },
}, { timestamps: true });  
const AssignService = mongoose.model('service_allocate', assignServiceSchema);


const smsServiceConfigSchema = new mongoose.Schema({
    user_id: { type: String, required: true },
    peid: { type: String, required: true },
    tmid: { type: String, required: true },
    access_token: { type: String, required: true },
    webhook_url: { type: String, required: false  },
    short_url: { type: String, required: false  },
    status: { type: String, required: true  },
  }, { timestamps: true });
 const SmsServiceConfig = mongoose.model('sms_service_config', smsServiceConfigSchema);


 const WalletBalanceSchema = new mongoose.Schema({
    user_id: { type: String, required: true },
    transaction_id: { type: String, required: true },
    balance: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    action: { type: String, required: false },
    channel: { type: String, required: false },
    parent_user_id: { type: String, required: false },
    parent_user_type: { type: String, required: false },
    requested_by: { type: String, required: false },
}, { timestamps: true });

const Wallet = mongoose.model('user_wallet', WalletBalanceSchema);

const ChannelConfigSchema = new mongoose.Schema({
    user_id: { type: String, required: true },
    channel: { type: String, required: true },
    config_details: { type: mongoose.Schema.Types.Mixed, required: true },
    short_url: { type: String, required: false },
    webhook_url: { type: String, required: false },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    access_key: { type: String, required: false },
    parent_user_id: { type: String, required: false },
    parent_user_type: { type: String, required: false },
    requested_by: { type: String, required: false },
}, { timestamps: true });

const ChannelConfig = mongoose.model('channel_configuration', ChannelConfigSchema);

module.exports = {
    Service,
    AssignService,
    SmsServiceConfig,
    Wallet,
    ChannelConfig
};