const pushController = require('./push-controllerV2')
const emailController = require('./email-controllerV2')
const { NODE_ENV } = require("../../../Config/config");
const { getCompanyDataFun } = require("../../Company/controller/updateCompany");
const socketEmitter = require('../../../event/socketEventEmitter');

const logger = require('../../../Config/loggerConfig');

exports.fetchCompanies = () => {
  return new Promise((resolve, reject) => {
    try {
      getCompanyDataFun([],true)
        .then(usersDetails => {
          resolve(usersDetails)
        })
        .catch(error => {
          reject({ message: error.message })
        })
    } catch (error) {
      reject({ message: error.message })
    }
  })
}

exports.fetchNotsifications = () => {
  socketEmitter.on('insert',(value)=>{
    if (value.module === 'globalNotification') {
      getCompanyDataFun([value.data.companyId],false).then((companyData) => {
        let planfeatures = JSON.parse(JSON.stringify(companyData[0]?.planFeature || {}));
        if (value.type === 'insert') {
          const insert = value.data;
          this.manageTypeNotification(insert,planfeatures)
        } else if (value.type === 'update') {
          const update = value.data;
          this.manageTypeNotification(update,planfeatures)
        }
      })
    }
  });
}
exports.manageTypeNotification=(notificationData,planFeature)=>{
  notificationData.path = "";
  if(notificationData.notificationType == 'push' && (planFeature?.pushNotification || false)){
    pushController.sendNotificationHandler([notificationData]).catch((error)=>{
      logger.error(`Error In send notification ${error.message}`);
    })
  }
  if(notificationData.notificationType == 'email' && (planFeature?.emailNotification || false)){
    emailController.emailNotificationManage([notificationData]).catch((error)=>{
      logger.error(`Error In send notification ${error.message}`);
    })
  }
}

if(NODE_ENV === "production") {
  this.fetchNotsifications()
}

