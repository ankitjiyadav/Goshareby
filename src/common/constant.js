const get_user_details_fields = 'user_id first_name last_name email mobile country state city address pincode status parent_user_id parent_user_type user_type billing_type service_type';
const get_service_details_fields = '_id service_id service_name channel description service_code status validity_from validity_to';
const get_channel_config_details_fields = '_id channel config_details access_key parent_user_id parent_user_type short_url status user_id webhook_url createdAt';
const get_user_detils_id = 'user_id first_name last_name email mobile user_type service_type status parent_user_id'

const parentId = "USR11";
const parentType = "1";

module.exports = {
    parentId,
    parentType,
    get_user_details_fields,
    get_service_details_fields,
    get_channel_config_details_fields,
    get_user_detils_id
}
