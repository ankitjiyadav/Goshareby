require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const httpContext = require('express-http-context');
const connectMongo = require('./src/config/mongodb'); // MongoDB connection
const connectMySQL = require('./src/config/mysqldb'); // MySQL connection (optional)
const userRoute = require('./src/routes/v1/user_account.route');
const serviceRoute = require('./src/routes/v1/service.route');
const fileUploadRoutes = require('./src/routes/v1/file_upload.routes');
const walletLedgerRoutes = require('./src/routes/v1/wallet_Ledger.routes');
const userwalletroutes = require('./src/routes/v1/wallet_Routes');

const { envoriment, api_url } = require('./envConfig');
const port = process.env.PORT || 3004;
const app = express();
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
console.log(`******************************************************************
NODE_ENV = ${envoriment} && APIPath = ${api_url} 
******************************************************************`);
app.use(express.json({limit: '250mb'}));
app.use(express.urlencoded({limit: '250mb', extended: true}));
app.use(bodyParser.json({limit: '250mb'}));
app.use(bodyParser.urlencoded({limit: '250mb', extended: true}));
//global._basedir = "../"+_dirname;
app.use(httpContext.middleware);



  const corsOpts = {
    origin: '*',
    methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE',
        'OPTIONS'
   ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'x-api-key'
    ],
  };

app.use(cors(corsOpts));
app.use("/api/v1/user", userRoute);
app.use("/api/v1/service", serviceRoute);
app.use('/api/v1/files', fileUploadRoutes);
app.use("/api/wallet-ledger", walletLedgerRoutes);
app.use("/api/wallets",userwalletroutes)


const start = async () => {
  try {
    await connectMongo();
    //await connectMySQL();

    app.listen(port, () => {
      console.log(`📲 User Service Started on PORT ${port}`);
    });
  } catch (error) {
    console.error('❌ Error starting the server:', error);
    process.exit(1);
  }
};

start();
