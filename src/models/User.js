const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 }
});

const Counter = mongoose.model('Counter', counterSchema);

const UserSchema = new mongoose.Schema({
  user_id: { type: String, unique: true },
  first_name: { type: String, required: true},
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: true },
  country: { type: String, required: true },
  state: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String, required: true },
  pincode: { type: String, required: true },
  status: { type: String, required: false },
  password: { type: String, required: true },
  parent_user_id: { type: String, required: false },
  parent_user_type: { type: String, required: false },
  user_type: { type: String, required: true },
  billing_type: { type: String, required: true },
  service_type: { type: Array, required: true },
  whitelabel: { type: String, required: true },
  is_deleted: { type: String, default: false },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Pre-save hook to generate sequential userId like "USR01"
UserSchema.pre('save', async function (next) {
  if (this.isNew) {
    try {
      const counter = await Counter.findOneAndUpdate(
        { id: 'userId' },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      
      const paddedNumber = counter.seq.toString().padStart(2, '0');
      this.user_id = 'USR' + paddedNumber;
      next();
    } catch (err) {
      next(err);
    }
  } else {
    next();
  }
});

const User = mongoose.model('user_accounts', UserSchema);



// Whitelabel Schema
const WhitelabelSchema = new mongoose.Schema({
  userDBId: { type: mongoose.Schema.Types.ObjectId, ref: 'user_accounts', required: true },
  user_id: { type: String, required: true },
  company_name: { type: String, required: true },
  logo_path: { type: String, required: true },
  favicon_path: { type: String, required: true },
  domain_name: { type: String, required: true },
  api_domain_name: { type: String, required: true },
  domain_ip: { type: String, required: true },
  api_domain_ip: { type: String, required: true },
  domain_ssl: { type: String, required: true },
  api_domain_ssl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });
const Whitelabel = mongoose.model('user_whitelabel', WhitelabelSchema);


const MenuBarSchema = new mongoose.Schema({
  label: { type: String, required: true },
  link: { type: String, required: true },
  icon: { type: String },
  class: { type: String }, 
  order: { type: Number, default: 0 },
  parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'menu_bar', default: null },
  //parent_id: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
const MenuBar = mongoose.model('menu_bar', MenuBarSchema);


const userTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  type_id: { type: Number, default: 0 },
  description: { type: String, default: '' },
  status: { type: Boolean, default: true }
}, { timestamps: true });

const UserType = mongoose.model('user_type_master', userTypeSchema);

const activityLogSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  action: { type: String, required: true },
  ip_address: { type: String, required: true },
  details: { type: String, required: true },
  parent_user_id: { type: String, required: false },
  parent_user_type: { type: String, required: false },
  requested_by: { type: String, required: false }
}, { timestamps: true });

const ActivityLog = mongoose.model('activity_logs', activityLogSchema);

module.exports = 
{
  User,
  Whitelabel,
  MenuBar,
  UserType,
  ActivityLog
};