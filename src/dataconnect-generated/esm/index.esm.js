import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'casfuk',
  location: 'europe-central2'
};

export const createGymRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateGym', inputVars);
}
createGymRef.operationName = 'CreateGym';

export function createGym(dcOrVars, vars) {
  return executeMutation(createGymRef(dcOrVars, vars));
}

export const listGymsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListGyms');
}
listGymsRef.operationName = 'ListGyms';

export function listGyms(dc) {
  return executeQuery(listGymsRef(dc));
}

export const bookClassSessionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'BookClassSession', inputVars);
}
bookClassSessionRef.operationName = 'BookClassSession';

export function bookClassSession(dcOrVars, vars) {
  return executeMutation(bookClassSessionRef(dcOrVars, vars));
}

export const listMyBookingsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMyBookings');
}
listMyBookingsRef.operationName = 'ListMyBookings';

export function listMyBookings(dc) {
  return executeQuery(listMyBookingsRef(dc));
}

