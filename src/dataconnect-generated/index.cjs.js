const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'casfuk',
  location: 'europe-central2'
};
exports.connectorConfig = connectorConfig;

const createGymRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateGym', inputVars);
}
createGymRef.operationName = 'CreateGym';
exports.createGymRef = createGymRef;

exports.createGym = function createGym(dcOrVars, vars) {
  return executeMutation(createGymRef(dcOrVars, vars));
};

const listGymsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListGyms');
}
listGymsRef.operationName = 'ListGyms';
exports.listGymsRef = listGymsRef;

exports.listGyms = function listGyms(dc) {
  return executeQuery(listGymsRef(dc));
};

const bookClassSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'BookClassSession', inputVars);
}
bookClassSessionRef.operationName = 'BookClassSession';
exports.bookClassSessionRef = bookClassSessionRef;

exports.bookClassSession = function bookClassSession(dcOrVars, vars) {
  return executeMutation(bookClassSessionRef(dcOrVars, vars));
};

const listMyBookingsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMyBookings');
}
listMyBookingsRef.operationName = 'ListMyBookings';
exports.listMyBookingsRef = listMyBookingsRef;

exports.listMyBookings = function listMyBookings(dc) {
  return executeQuery(listMyBookingsRef(dc));
};
