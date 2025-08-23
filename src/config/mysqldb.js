// const mysql = require('mysql2');
// const util = require('util');
// const { mysqlconn } = require('../../envConfig');


// const mysql_connection = mysqlconn;
// mysql_connection.connectionLimit = 10;
// mysql_connection.waitForConnections = 10;
// mysql_connection.queueLimit = 10;
// mysql_connection.flags = '-LOCAL_INFILE';


// var connection = mysql.createPool(mysql_connection);


// connection.getConnection(function(err){
//     if(err) {
//         console.log("errorResign::", err);
//         console.log("\n **** Cannot establish a connection with database...");
//         connection = reconnect(connection);
//     } else {
//         connection.query = util.promisify(connection.query);
//         console.log("\n connection established with DB ::");
//     }
// })


// function reconnect(connection){
//        console.log("\n New connection tentative...");
//         connection = mysql.createPool(mysql_connection);
//      
//         //- Try to reconnect
//         connection.getConnection(function(err){
//             if(err) {
//                 //- Try to connect every 2 seconds.
//                 setTimeout(function () {
//                     reconnect(connection);
//                 }, 2000);
//             }else {
//                 connection.query = util.promisify(connection.query);
//                 console.log("\n\t * Re- connection established with the database. *");
//                 return connection;
//             }
//         });
//     }
//      
//      
//     connection.on('error', function(err) {
//         if(err.code === "PROTOCOL_CONNECTION_LOST"){    
//             console.log("/!\\ Cannot establish a connection with the database. /!\\ ("+err.code+")");
//             return reconnect(connection);
//         }
//      
//         else if(err.code === "PROTOCOL_ENQUEUE_AFTER_QUIT"){
//             console.log("/!\\ Cannot establish a connection with the database. /!\\ ("+err.code+")");
//             return reconnect(connection);
//         }
//      
//         else if(err.code === "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR"){
//             console.log("/!\\ Cannot establish a connection with the database. /!\\ ("+err.code+")");
//             return reconnect(connection);
//         }
//      
//         else if(err.code === "PROTOCOL_ENQUEUE_HANDSHAKE_TWICE"){
//             console.log("/!\\ Cannot establish a connection with the database. /!\\ ("+err.code+")");
//         }
//      
//         else{
//             console.log("/!\\ Cannot establish a connection with the database. /!\\ ("+err.code+")");
//             return reconnect(connection);
//         }
//      
//     });
//      
//     module.exports.connection = connection;
