const { User, Whitelabel, MenuBar, UserType, ActivityLog} = require('../models/User');
const { Service, AssignService, SmsServiceConfig, Wallet, ChannelConfig } = require('../models/Service');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../../envConfig');
const validate = require('../common/validation');
const constant = require('../common/constant');
const response = require('../common/utils').response;


// Register A New User
exports.register = async (req, res) => {
  try {
    console.log(`**** USER creation function started.....`)
    let dataSet;
    let hash = '';
    let respData = {};
    const userTokenData = req.user;
    console.log('✅  Decoded token data:', userTokenData);

    const {
      firstName, lastName, email, mobile, country, state, city, zipcode, address, password, usertype, billingType, serviceType, whitelabel,company_name, favicon_path, logo_path, domain_name, api_domain_name,domain_ip, api_domain_ip, domain_ssl, api_domain_ssl
    } = req.body;

    if(password){
      hash = await bcrypt.hash(password, 10);
    }

    const paramData = { 
      first_name: firstName,
      last_name: lastName,
      email: email,
      mobile: mobile,
      country: country,
      state: state,
      city: city,
      pincode: zipcode,
      address: address,
      password: hash,
      parent_user_id: userTokenData.user_id ? userTokenData.user_id : "",
      parent_user_type: userTokenData.user_type ? userTokenData.user_type : "",
      user_type: usertype,
      billing_type: billingType,
      service_type: serviceType,
      whitelabel: whitelabel
    };
    console.log("=====> paramData : ", paramData);
    let schema = validate.user_accountSchema;
    const validation = schema.validate(paramData, {abortEarly : false});
    if(validation.error){
      console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
      dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Validation Error");
      res.status(200).send(dataSet);
      return;
    } 

    let existingUseremail = await User.findOne({ email  });
    if (existingUseremail){
      dataSet = response("400", "failed", {}, "User email already exists");
      res.status(200).send(dataSet);
      return;
    }

    let existingUserMobile = await User.findOne({ mobile });
    if (existingUserMobile){
      dataSet = response("400", "failed", {}, "User mobile already exists");
      res.status(200).send(dataSet);
      return;
    }
    
    const newUser = new User(paramData);
    await newUser.save();
    console.log(`USER Details Added and Data is : ${JSON.stringify(newUser)}`);

    if(whitelabel === true || whitelabel === 'true'){
      const wlabeldata = {
        company_name,
        favicon_path,
        logo_path,
        domain_name,
        api_domain_name,
        domain_ip,
        api_domain_ip,
        domain_ssl,
        api_domain_ssl
      };

      let schema = validate.whitelabelSchema;
      const validation = schema.validate(wlabeldata, {abortEarly : false});
      if(validation.error){
        console.log(`Exception occured to whitelabel validation reqiured : ${validation.error.details.map(d => d.message)}`);
        dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Whitelabel Validation Error");
        res.status(200).send(dataSet);
        return;
      }

       const paramWhitelabel = {
        userDBId: newUser._id,
        user_id: newUser.user_id,
        ...wlabeldata
      }; 

      const newWhitelabel = new Whitelabel(paramWhitelabel);
      await newWhitelabel.save();
      console.log(`USER : ${newUser.user_id} Whitelabel Details Added and data is : ${JSON.stringify(newWhitelabel)}`);
    }

    respData = {
      user_id: newUser.user_id,
      email: newUser.email
    }
    console.log("User creation responce : ", respData);
    dataSet = response("200", "success", respData, "User created successfully");
    res.status(200).send(dataSet);
  } 
  catch (err) {
    console.log("Error occured : ", err);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
};


exports.updateUserdDetails = async (req, res) => {
  try {
    let dataSet;
    const { userId } = req.params;
    const {
      firstName, lastName, email, mobile, country, state, city, zipcode, address, password, usertype, billingType, serviceType, whitelabel, company_name, favicon_path, logo_path, domain_name, api_domain_name,domain_ip, api_domain_ip, domain_ssl, api_domain_ssl
    } = req.body;

    const updateData = {
      first_name: firstName,
      last_name: lastName,
      email: email,
      mobile: mobile,
      country: country,
      state: state,
      city: city,
      pincode: zipcode,
      address: address,
      user_type: usertype,
      billing_type: billingType,
      service_type: serviceType,
      whitelabel: whitelabel
    };

    const updatedUser = await User.findOneAndUpdate(
      { user_id: userId },             
      updateData,
      { new: true }
    );

    if (!updatedUser) {
      dataSet = response("404", "failed", updatedUser, "User not found");
      res.status(200).send(dataSet);
    }

    if(whitelabel === true || whitelabel === 'true'){
      const wlabelupdate = {
        company_name,
        favicon_path,
        logo_path,
        domain_name,
        api_domain_name,
        domain_ip,
        api_domain_ip,
        domain_ssl,
        api_domain_ssl
      };
      const updatedWhitelabel = await Whitelabel.findOneAndUpdate(
        { user_id: userId },             
        wlabelupdate,
        { new: true }
      );
      console.log("updated Whitelabel : ", updatedWhitelabel);
    }

    console.log("User Updation responce : ", updatedUser);
    dataSet = response("200", "success", updatedUser, "User updated successfully");
    res.status(200).send(dataSet);

  } catch (err) {
    console.log("Error occured : ", err.message);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
};


// Login A User Account
exports.login =  async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user){
      dataSet = response("400", "failed", {}, "Invalid credentials");
      res.status(200).send(dataSet);
      return;
    }
    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      dataSet = response("400", "failed", {}, "Invalid credentials");
      res.status(200).send(dataSet);
      return;
    }
    // Create JWT payload
    const payload = {
      user_id: user.user_id,
      id: user._id,
      email: user.email,
      user_type: user.user_type,
      parent_user_id: user.parent_user_id,
      parent_user_type: user.parent_user_type,
    };

    // Sign token (valid for 1 hour)
    const token = jwt.sign(payload, jwtSecret, { expiresIn: '5h' });
    payload.first_name = user.first_name;
    payload.last_name = user.last_name;
    payload.mobile = user.mobile;
    payload.service_type = user.service_type;
    payload.token = token;
    dataSet = response("200", "success", payload, "User login successfully");
    res.status(200).send(dataSet);

  } catch (err) {
    console.log("Error occured : ", err.message);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
};


// ######  GET ALL USER LIST  ######
exports.getAllUsers = async (req, res) => {
  try{

    console.log(`*** Get User List API function is running started....`);
    const userTokenData = req.user;
    const { user_id, user_type, page = 1, pageSize = 10 } = req.body;
    // console.log('✅  Decoded token data:', userTokenData);
    const pageNum = parseInt(page) || 1;
    const limit = parseInt(pageSize) || 10;
    const skip = (pageNum - 1) * limit;
    const query = { parent_user_id: userTokenData.user_id };

    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .select(constant.get_user_details_fields)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    console.log(`Fetched ${users.length} user records`);
    console.log(`All fetched record is : ${users}`);
    // let responceUserList = {
    //   users,
    //   total: totalUsers,
    //   page: pageNum,
    //   pageSize: limit
    // }
    // dataSet = response("200", "success", responceUserList, "User details fetched successfully.");
    // res.status(200).send(dataSet);
    res.status(200).json({
      code: 200,
      success: "success",
      data: users,
      total: totalUsers
    });

  } catch (err) {
    console.error('Error occured in Fetching Profile:', err.message);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
  
};


exports.createAllMenuBar = async (req, res) => {
  let menuschema = validate.menu_barSchema;
  const validation = menuschema.validate(req.body, {abortEarly : false});
  if(validation.error){
    console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
    dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Validation Error");
    res.status(200).send(dataSet);
    return;
  }

  try {
    const { label, link, icon, class: className, order, parent_id } = req.body;

    const menuItem = new MenuBar({
      label,
      link,
      icon,
      class: className,
      order,
      parent_id: parent_id || null
    });

    const saved = await menuItem.save();
    dataSet = response("200", "success", saved, "Menu item created successfully.");
    res.status(200).send(dataSet);

  } catch (err) {
    console.error('Error occured in creating Menu Bar:', err.message);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
};


exports.userTypeMaster = async (req, res) => {
  try {
    let dataSet;
    let userTypeschema = validate.user_typeSchema;
    const validation = userTypeschema.validate(req.body, {abortEarly : false});
    if(validation.error){
      console.log(`Exception occured to validation reqiured : ${validation.error.details.map(d => d.message)}`);
      dataSet = response("401", "failed", validation.error.details.map(d => d.message), "Validation Error");
      res.status(200).send(dataSet);
      return;
    }

    const { name } = req.body;

    const existing = await UserType.findOne({ name });
    if (existing){
      dataSet = response("409", "failed", {}, "User type already exists");
      res.status(200).send(dataSet);
      return;
    }

    const userType = new UserType(req.body);
    await userType.save();

    dataSet = response("200", "success", userType, "User type created successfully");
    res.status(200).send(dataSet);
  } catch (err) {
    console.log("Error occured : ", err.message);
    dataSet = response("500", "failed", err.message, 'Server error');
    res.status(500).send(dataSet);
  }
};

exports.getActivityLogs =  async (req, res) => {
  try {
    const logs = await ActivityLog.find().sort({ timestamp: -1 });
    res.send(logs);
  } catch (err) {
    res.status(500).send(err.message);
  }
};



exports.updateStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;
    console.log(status)
    const user = await User.findOneAndUpdate(
      { user_id: userId },
      { status : status },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Status updated successfully', user });
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


module.exports.getSingleUser = async (req, res) => {
  try {

    const { error, value } = validate.validateSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        code: 400,
        status: "failed",
        errors: error.details.map((d) => d.message),
        description: "Validation error",
      });
    }

    const { user_id, channel } = value;

    const [userData, assignedServices, services, wallets] = await Promise.all([
      User.findOne({ user_id}).select(constant.get_user_details_fields).lean(),
      AssignService.find({ user_id }).select("user_id service_id status validity_from validity_to").lean(),
      Service.find({ channel: channel, status : "active"}).select("service_name service_id channel status").lean(),
      Wallet.find({ user_id, channel }).select("user_id balance channel").sort({ createdAt: -1 }).lean()
    ]);

    let respData = {
      user_id: user_id,
      parent_user_id: null,
      isUserActive: false,
      balance: 0,
      isUserHaveBal: false,
      serviceInfo: [],
    };

    // console.log("User : ", userData);
    // console.log("assignedServices : ", assignedServices);
    // console.log("services : ", services);
    // console.log("Wallet : ", wallets);

    if (!userData) {
      return res.status(200).json({
        code: 400,
        success: "failed",
        data: respData,
        description: "User not found"
      });
    }

    respData.user_id = userData?.user_id??user_id;
    respData.parent_user_id = userData?.parent_user_id??null;

    respData.isUserActive = (userData?.status === true || userData?.status === 'true');

    if (!wallets.length > 0) {
      return res.status(200).json({
        code: 400,
        success: "failed",
        data: respData,
        description: "User does not have any wallet balance record"
      });
    }
    const latestWallet = wallets?.[0];
    respData.balance = latestWallet.balance;
    respData.isUserHaveBal = latestWallet.balance >= 1;


    const now = new Date();
    const mergedServices = assignedServices.map(as => {
      const svc = services.find(s => s.service_id === as.service_id);
      if (!svc) return null;

      let isValidity = false;

      if (as.validity_from && as.validity_to) {
        const from = new Date(as.validity_from);
        const to = new Date(as.validity_to);
        isValidity = (now >= from && now <= to);
      }

      return {
        service_id: as.service_id,
        service_name: svc.service_name,
        isValidity
      };
    })
    .filter(Boolean);

    if (mergedServices.length>0) {
      respData.serviceInfo = mergedServices
    }
    

    return res.status(200).json({
      code: 200,
      status: "success",
      data: respData,
      description: "User details validation"
    });

  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(200).json({
      code: 200,
      status: "failed",
      data: error,
      description: "Internal server error"
    });
  }
};

module.exports.getallUserListbyParent=async(req, res) => {
  let dataSet;
  try {
     let userDetails = req.user;
     let userData = await User.find({parent_user_type: userDetails.user_type })
      .select(constant.get_user_detils_id)
      .sort({ createdAt: -1 });;
      console.log("userlist-----------",userData);

     if (!userData) {
      dataSet = response("200", "success", {}, "No user found with this ID");
      res.status(200).send(dataSet);
      return;
    }

    dataSet = response("200", "success", userData, "User detils fetched successfully");
    res.status(200).send(dataSet);

  } catch (error) {
    console.log("Error occured in getallUserListbyParent : ", error.message);
    dataSet = response("500", "failed", error.message, 'Server error');
    res.status(500).send(dataSet);
  }
}