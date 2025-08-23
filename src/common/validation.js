const Joi = require('joi');


const user_accountSchema = Joi.object({
    first_name: Joi.string().min(3).max(100).required(),
    last_name: Joi.string().min(3).max(100).required(),
    email: Joi.string().email().required(),
    mobile: Joi.string().pattern(/^[0-9]{10,12}$/).required(),
    country: Joi.string().required(),
    state: Joi.string().required(),
    city: Joi.string().required(),
    pincode: Joi.string().required(),
    address: Joi.string().optional(),
    password: Joi.string().min(6).required(),
    user_type: Joi.string().required(),
    parent_user_id: Joi.any().optional(),
    parent_user_type: Joi.any().optional(),
    billing_type: Joi.string().required(),
    service_type: Joi.array().items(Joi.string().valid('SMS', 'Whatsapp', 'RCS')).min(1).required(),
    whitelabel: Joi.boolean().optional(),
    whitelabel_data: Joi.object()
  });

  // Schema for whitelabel data
const whitelabelSchema = Joi.object({
  company_name: Joi.string().required(),
  logo_path: Joi.string().uri().optional(),
  favicon_path: Joi.string().uri().optional(),
  domain_name: Joi.string().required(),
  api_domain_name: Joi.string().required(),
  domain_ip: Joi.string().ip().required(),
  api_domain_ip: Joi.string().ip().required(),
  domain_ssl: Joi.string().required(),
  api_domain_ssl: Joi.string().required()
});

const menu_barSchema = Joi.object({
  label: Joi.string().required(),
  link: Joi.string().required(),
  icon: Joi.string().optional(),
  class: Joi.string().optional(),
  order: Joi.number().optional(),
  parent_id: Joi.any().optional()
});

const user_typeSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  type_id: Joi.number().required(),
  description: Joi.string().allow('', null),
  status: Joi.boolean().default(true)
});

const service_masterSchema = Joi.object({
  service_id: Joi.number().optional(),
  service_name: Joi.string().min(2).max(50).required(),
  channel: Joi.string().required(),
  description: Joi.string().allow('', null),
  service_code: Joi.string().required(),
  status: Joi.boolean().default(true)
});


const assignServiceSchema = Joi.object({
  user_id: Joi.string().required(),
  service_id: Joi.number().required(),
  validity_from: Joi.any().optional(),
  validity_to: Joi.any().optional(),
  status: Joi.string().optional(),
});

const smsServiceConfigSchema = Joi.object({
  user_id: Joi.string().required(),
  peid: Joi.string().required(),
  tmid: Joi.string().required(),
  access_token: Joi.string().required(),
  webhook_url: Joi.string().optional(),
  short_url: Joi.string().optional(),
  status: Joi.string().valid('active', 'inactive').required(),
  requested_by: Joi.string().required()
});

const creditWalletSchema = Joi.object({
  user_id: Joi.string().required(),
  transaction_id: Joi.any().optional(),
  amount: Joi.number().min(0).required(),
  action: Joi.string().valid('credit', 'debit').required(),
  channel: Joi.string().required()
});

const serviceFetchSchema = Joi.object({
  user_id: Joi.string().required(),
  user_type: Joi.string().required(),
  channel: Joi.any().optional()
});


const validateSchema = Joi.object({
    user_id: Joi.string().required().messages({
      "any.required": "user_id is required",
    }),
    channel: Joi.string().required().messages({
      "any.required": "channel is required",
      "string.empty": "channel cannot be empty",
    }),
});

  module.exports = {
    user_accountSchema,
    whitelabelSchema,
    menu_barSchema,
    user_typeSchema,
    service_masterSchema,
    assignServiceSchema,
    smsServiceConfigSchema,
    creditWalletSchema,
    serviceFetchSchema,
    validateSchema
  };