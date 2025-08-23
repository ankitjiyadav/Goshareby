const { Service, AssignService, SmsServiceConfig, Wallet, ChannelConfig } = require('../models/Service');
const { User } = require('../models/User');
const validate = require('../common/validation');
const constant = require('../common/constant');
const moment = require('moment');
const { Parser } = require('json2csv');
const response = require('../common/utils').response;
const generateDateTimeId = require('../common/utils').generateDateTimeId;
const logActivity = require('../middleware/logActivity');



let currentServiceId = 0;
const initializeServiceCounter = async () => {
    try {
      const latestService = await Service.findOne().sort({ service_id: -1 });
      currentServiceId = latestService?.service_id || 1;
    } catch (err) {
      console.error('Initialization error:', err.message);
      currentServiceId = 0;
    }
};  

exports.serviceMasterFetch = async (req, res) => {
    try {
        let dataSet;
        let services;
        let schema = validate.serviceFetchSchema;
        const validation = schema.validate(req.body, {abortEarly : false});
        if(validation.error){
            console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
            dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Validation Error");
            res.status(200).send(dataSet);
            return;
        }

        const { user_id, user_type, channel } = req.body;
        let parentDetails = await User.find({user_id});

        console.log("parentDetails : ", parentDetails);

        if (parentDetails[0]?.parent_user_id == constant.parentId || parentDetails[0]?.parent_user_type == constant.parentType) {
            services = await Service.find({ channel: channel.trim()}).select(constant.get_service_details_fields);
        }
        
        if (parentDetails[0]?.parent_user_id != constant.parentId || parentDetails[0]?.parent_user_type != constant.parentType) {
            if (channel) {
                services = await Service.find({ channel: channel.trim(), status: 'active' }).select(constant.get_service_details_fields);
            }
        }


        let allocatedServices = await AssignService.find({ 
            user_id: user_id, status: 'active' })
            .select('service_id validity_from validity_to');

        let allocatedServiceIds = allocatedServices.map(a => a.service_id);
        console.log("allocatedServiceIds : ", allocatedServiceIds);

        let servicesWithAllocation = services.map(service => {
            const allocated = allocatedServices.find(
                a => a.service_id === service.service_id
            );

            return {
                ...service._doc, 
                allocated: !!allocated, 
                validity_from: allocated?.validity_from
                ? moment(allocated.validity_from).format('D-M-YYYY HH:mm')
                : null,
                validity_to: allocated?.validity_to
                ? moment(allocated.validity_to).format('D-M-YYYY HH:mm')
                : null,
            };
        });

        dataSet = response("200", "success", servicesWithAllocation, "Service created successfully");
        res.status(200).send(dataSet);

    }
    catch (err) {
        console.log("Error occured Fetch Service : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
}


exports.serviceMasterCreate = async (req, res) => {
    try {
        let dataSet;
        let schema = validate.service_masterSchema;
        const validation = schema.validate(req.body, {abortEarly : false});
        if(validation.error){
            console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
            dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Validation Error");
            res.status(200).send(dataSet);
            return;
        }
        const { user_id, user_type } = req.user;
        // console.log(user_id, user_type)
        if (user_id != constant.parentId || user_type != constant.parentType) {
            dataSet = response("400", "failed", {}, "This user is not allowed!");
            res.status(200).send(dataSet);
            return;
        } 

        initializeServiceCounter();
        
        const { service_name } = req.body;
        const existing = await Service.findOne({ service_name });
        if (existing){
            dataSet = response("409", "failed", {}, "Service already exists");
            res.status(200).send(dataSet);
            return;
        }
        
        currentServiceId += 1;
        const service = new Service({...req.body, service_id: currentServiceId});
        await service.save();
  
        dataSet = response("200", "success", service, "Service created successfully");
        res.status(200).send(dataSet);

    } catch (err) {
        console.log("Error occured : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
}

exports.assignService = async (req, res) => {
    try {
        let dataSet;
        let schema = validate.assignServiceSchema;
        const validation = schema.validate(req.body, {abortEarly : false});
        if(validation.error){
            console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
            dataSet = response("400", "failed", validation.error.details.map(d => d.message), "Validation Error");
            res.status(200).send(dataSet);
            return;
        }
        const userTokenData = req.user;
        const { user_id, service_id, status, validity_from, validity_to  } = req.body;
        const user = await User.find({user_id});
        if (!user){
            dataSet = response("404", "failed", {}, "User not found");
            res.status(200).send(dataSet);
            return;
        }

        const service = await Service.findOne({service_id});
        if (!service){
            dataSet = response("404", "failed", {}, "Service not found");
            res.status(200).send(dataSet);
            return;
        }
        let serviceAssign;
        let checkAssign = await AssignService.findOne({user_id, service_id});
        if (checkAssign) {
            if(status){
                serviceAssign  = await AssignService.findOneAndUpdate(
                    { user_id: user_id, service_id: service_id }, 
                    { $set: { status: status } },                 
                    { new: true }                                 
                );
            }
            if(validity_from && validity_to){
                serviceAssign = await AssignService.findOneAndUpdate(
                    { user_id, service_id },
                    {
                        $set: {
                        validity_from: new Date(validity_from),
                        validity_to: new Date(validity_to),
                        },
                    },
                    { new: true }
                );
            }
        }
        if(!checkAssign){
            let param = { 
                user_id, 
                service_id, 
                status,
                validity_from,
                validity_to,
                parent_user_id : userTokenData.parent_user_id??'USR11',
                parent_user_type : userTokenData.parent_user_type??'1'
            }
            serviceAssign = new AssignService(param);
            await serviceAssign.save();
        }

        dataSet = response("200", "success", serviceAssign, "Service assigned successfully");
        res.status(200).send(dataSet);
    
    } catch (err) {
        console.log("Error occured : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
}

exports.assignServiceValidity = async (req, res) => {
    try {
        const { validity_from, validity_to } = req.body;
        if (!validity_from || !validity_to){
            dataSet = response("400", "failed", {}, "Validity dates are required.");
            res.status(200).send(dataSet);
            return;
        }
        const updated = await AssignService.findByIdAndUpdate(
            req.params.id,
            { validity_from, validity_to },
            { new: true }
        );
    
        if (!updated) {
            dataSet = response("404", "failed", {}, "Record not found");
            res.status(200).send(dataSet);
            return;
        }

        dataSet = response("200", "success", updated, "Service assigned successfully");
        res.status(200).send(dataSet); 

    } catch (err) {
        console.log("Error occured : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
}


exports.assignServiceStatus = async (req, res) => {
    try {
        let dataSet;
        const { status } = req.body;
        const serviceId = req.params.id;
        // console.log('Updating status for ID:', req.params.id, 'to:', req.body.status);
      
        if (!status){
            dataSet = response("400", "failed", {}, "Status is required.");
            res.status(200).send(dataSet);
            return;
        }

        const updatedStatus = await AssignService.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
    
        if (!updatedStatus) {
            dataSet = response("404", "failed", {}, "Record not found");
            res.status(200).send(dataSet);
            return;
        }
        await logActivity(req, updatedStatus.user_id, `Updated service status to ${status}`, `Service ID: ${serviceId}`);
        dataSet = response("200", "success", updatedStatus, "Service assigned successfully");
        res.status(200).send(dataSet);

    } catch (err) {
        console.log("Error occured : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
};


exports.smsConfigureDetails = async (req, res) => {
    try {
        let schema = validate.smsServiceConfigSchema;
        const validation = schema.validate(req.body, {abortEarly : false});
        if(validation.error){
            console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
            dataSet = response("400", "failed", validation.error.details.map(d => d.message), "Validation Error");
            res.status(200).send(dataSet);
            return;
        }
        const userTokenData = req.user;
        // console.log('✅  Decoded token data:', userTokenData);
        const { user_id, peid, tmid, access_token, webhook_url, short_url, status, requested_by } = req.body;
        const parent_user_id = userTokenData.parent_user_id != '' ? userTokenData.parent_user_id : constant.parentId;
        const parent_user_type = userTokenData.parent_user_type != '' ? userTokenData.parent_user_type : constant.parentType;

        const savedConfig = await SmsServiceConfig.findOneAndUpdate(
            { user_id }, 
            {
              user_id,
              peid,
              tmid,
              access_token,
              webhook_url,
              short_url,
              status,
              parent_user_id,
              parent_user_type
            },
            {
              new: true,     
              upsert: true, 
              setDefaultsOnInsert: true
            }
        );
        
        await logActivity(req, req.body.user_id, `Configured SMS service details`, `Responce Details: ${JSON.stringify(savedConfig)}`, parent_user_id, parent_user_type, requested_by);

        dataSet = response("200", "success", savedConfig, "Configured SMS service successfully");
        res.status(200).send(dataSet);

    } catch (err) {
        console.log("Error occured : ", err.message);
        dataSet = response("500", "failed", err.message, 'Server error');
        res.status(500).send(dataSet);
    }
};



exports.creditDebitBalance = async (req, res) => {
    try {
        let schema = validate.creditWalletSchema;
        const validation = schema.validate(req.body, { abortEarly: false });
        
        if (validation.error) {
            const errorMessages = validation.error.details.map(d => d.message);
            console.log("Validation Error:", errorMessages);
            const dataSet = response("400", "failed", errorMessages, "Validation Error");
            return res.status(200).send(dataSet);
        }

        const userTokenData = req.user;
        const parent_user_id = userTokenData.parent_user_id || constant.parentId;
        const requested_by = userTokenData.requested_by;
        const parent_user_type = userTokenData.parent_user_type || constant.parentType;
        const { user_id, amount, action, channel } = req.body;

        if (amount <= 0) {
            const dataSet = response("400", "failed", {}, `Insufficient balance for ${action}`);
            return res.status(200).send(dataSet);
        }

        let walletDetails = await Wallet.findOne({ user_id, channel }).sort({ createdAt: -1 }).exec();
        let balanceBefore = walletDetails?.balance || 0;

        if (action === 'debit' && balanceBefore < amount) {
            const dataSet = response("400", "failed", {}, 'Not enough balance to debit');
            return res.status(200).send(dataSet);
        }
        let getOrdId = await generateDateTimeId();
        let transaction_id = `ORD${getOrdId}`;

        const newBalance = action === 'credit'
            ? balanceBefore + amount
            : balanceBefore - amount;

        const wallet = new Wallet({
            user_id,
            transaction_id,
            amount,
            action,
            channel,
            requested_by : requested_by,
            balance: newBalance,
            parent_user_id,
            parent_user_type
        });

        const savedWallet = await wallet.save();

        const responseBalance = {
            user_id: savedWallet.user_id,
            balance: savedWallet.balance,
            transaction_id: savedWallet.transaction_id,
            channel: savedWallet.channel,
            action: savedWallet.action,
        };

        await logActivity(req, user_id, `Balance ${action}d successfully`, `Response Details: ${JSON.stringify(wallet)}`, parent_user_id, parent_user_type, requested_by);

        const dataSet = response("200", "success", responseBalance, `Balance ${action}ed successfully`);
        return res.status(200).send(dataSet);

    } catch (err) {
        console.error('Error in /creditDebitBalance:', err.message);
        const dataSet = response("500", "failed", err.message, 'Internal Server Error');
        return res.status(500).send(dataSet);
    }
};



exports.getWalletsByUserId = async (req, res) => {
    try {
        const { user_id, channel } = req.body;

        if (!user_id) {
            const dataSet = response("400", "failed", {}, 'user_id is required');
            return res.status(200).send(dataSet);
        }

        if (!channel) {
            const dataSet = response("400", "failed", {}, 'channel is required');
            return res.status(200).send(dataSet);
        }

        const wallets = await Wallet.find({ user_id, channel }).sort({ createdAt: -1 });
        const dataSet = response("200", "success", wallets, `Balance fetched successfully`);
        return res.status(200).send(dataSet);
    } catch (err) {
        console.error('Error in /getWalletsByUserId:', err.message);
        const dataSet = response("500", "failed", err.message, 'Internal Server Error');
        return res.status(500).send(dataSet);
    }
};




exports.downloadLedger = async (req, res) => {
  try {
    const { fromDate, toDate, user_id, channel } = req.body;

    if (!fromDate || !toDate) {
      return res.status(400).send('Missing date range');
    }

    if (!user_id || !channel) {
      return res.status(400).json({ message: 'user_id and channel are required' });
    }

    const query = {
      user_id,
      channel,
    };

    if (fromDate && toDate) {
      query.createdAt = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate),
      };
    }

    const ledgerData = await Wallet.find(query).sort({ createdAt: -1 });

    const fields = ['transaction_id', 'user_id', 'action', 'amount', 'createdAt'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(ledgerData);

    //res.header('Content-Type', 'text/csv');
    // res.attachment(`ledger_${fromDate}_to_${toDate}.csv`);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=ledger_${fromDate}_to_${toDate}.csv`);
    return res.send(csv);
  } 
  catch (err) {
        console.error('Error in CSV Ledger generation:', err.message);
        const dataSet = response("500", "failed", err.message, 'Internal Server Error');
        return res.status(500).send(dataSet);
    }
};



exports.channelConfiguration = async (req, res) => {
  try {
    console.log(`********* Channel Configuration Function Started.... ********** \n`);
    let congigDetails = {};
    const { _id, access_key, action, peid, tmid, short_url, webhook_url, status, user_id, channel, waba_number, waba_id, phone_number_id, access_token } = req.body;
    const userTokenData = req.user;
    console.log(`userTokenData : ${JSON.stringify(userTokenData)}`);
    const requested_by = userTokenData.user_id;

    const userData = await User.findOne({ user_id });
    const parent_user_id = userData.parent_user_id || constant.parentId;
    const parent_user_type = userData.parent_user_type || constant.parentType;

    if(channel.toLowerCase() === 'sms'){
        congigDetails = {
            "peid" : peid,
            "tmid" : tmid,
        }
    }
    if(channel.toLowerCase() === 'whatsapp'){
        congigDetails = {
            "waba_number" : waba_number,
            "waba_id" : waba_id,
            "phone_number_id" : phone_number_id,
            "access_token" : access_token,
        }
    }
    let payload = {
        channel : channel,
        user_id : user_id,
        config_details : congigDetails,
        short_url : short_url??"",
        webhook_url : webhook_url??"",
        access_key : access_key??"",
        status : status??"Inactive",
        parent_user_id : parent_user_id,
        parent_user_type : parent_user_type,
        requested_by : requested_by

    }
    if(action === 'create'){
        const channelConfig = new ChannelConfig(payload);
        await channelConfig.save();
  
        dataSet = response("200", "success", channelConfig, "Channel configuration saved successfully");
    }

    if (action === 'update') {
        const updatedConfig = await ChannelConfig.findOneAndUpdate(
            { user_id: user_id, channel: channel },
            { $set: payload },
            { new: true }
        );

        if (updatedConfig) {
            dataSet = response("200", "success", updatedConfig, "Channel configuration updated successfully");
        } else {
            dataSet = response("404", "error", null, "Channel configuration not found");
        }
    }
    
    res.status(200).send(dataSet);
    } 
    catch (err) {
        console.error('Error in /channelConfiguration:', err.message);
        const dataSet = response("500", "failed", err.message, 'Internal Server Error');
        return res.status(500).send(dataSet);
    }
}



exports.fetchChannelConfiguration = async (req, res) => {
  try {
    console.log(`********* Fetch Channel Configuration Function Started.... ********** \n`);
    const { user_id, channel, page = 1, pageSize = 10 } = req.body;

    if (!user_id || !channel) {
      return res.status(400).json({ status: 'failed', message: 'Missing user_id or channel' });
    }

    const pageNum = parseInt(page) || 1;
    const limit = parseInt(pageSize) || 10;
    const skip = (pageNum - 1) * limit;
    const query = { user_id, channel };


    const config = await ChannelConfig.find(query)
        .select(constant.get_channel_config_details_fields)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

    if (!config) {
      return res.status(404).json({ status: 'failed', message: 'No configuration found' });
    }
    console.log("### config Details : ", config);
    dataSet = response("200", "success", config, "Channel configuration fetched successfully");
    
    res.status(200).send(dataSet);
    } 
    catch (err) {
        console.error('Error in /fetchChannelConfiguration:', err.message);
        const dataSet = response("500", "failed", err.message, 'Internal Server Error');
        return res.status(500).send(dataSet);
    }
}