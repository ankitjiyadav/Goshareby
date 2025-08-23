//standard respose for all apis
     const response = (code, msg, data, desc='') => {
         return {code: code, status: msg, data: data, description : desc };
     };
    

     const delay = async (time) => {
         return new Promise(resolve => setTimeout(resolve, time));
     };


     const generateDateTimeId = async () => {
          const now = new Date();

          const yyyy = now.getFullYear();
          const MM = String(now.getMonth() + 1).padStart(2, '0');
          const dd = String(now.getDate()).padStart(2, '0');
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          const ss = String(now.getSeconds()).padStart(2, '0');
          const ms = String(now.getMilliseconds()).padStart(3, '0');

          return `${yyyy}${MM}${dd}${hh}${mm}${ss}${ms}`;
     };
    

     module.exports ={
         delay,
         response,
         generateDateTimeId
     }