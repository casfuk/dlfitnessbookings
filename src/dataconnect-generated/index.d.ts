import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface BookClassSessionData {
  booking_insert: Booking_Key;
}

export interface BookClassSessionVariables {
  classSessionId: UUIDString;
}

export interface Booking_Key {
  userId: UUIDString;
  classSessionId: UUIDString;
  __typename?: 'Booking_Key';
}

export interface ClassSession_Key {
  id: UUIDString;
  __typename?: 'ClassSession_Key';
}

export interface ClassType_Key {
  id: UUIDString;
  __typename?: 'ClassType_Key';
}

export interface CreateGymData {
  gym_insert: Gym_Key;
}

export interface CreateGymVariables {
  name: string;
  address: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
}

export interface Gym_Key {
  id: UUIDString;
  __typename?: 'Gym_Key';
}

export interface ListGymsData {
  gyms: ({
    id: UUIDString;
    name: string;
    address: string;
    contactEmail?: string | null;
    contactPhone?: string | null;
  } & Gym_Key)[];
}

export interface ListMyBookingsData {
  bookings: ({
    classSession: {
      id: UUIDString;
      classType: {
        name: string;
        description: string;
      };
        gym: {
          name: string;
          address: string;
        };
          startTime: TimestampString;
          endTime: TimestampString;
          date: DateString;
    } & ClassSession_Key;
      bookedAt: TimestampString;
  })[];
}

export interface Referral_Key {
  id: UUIDString;
  __typename?: 'Referral_Key';
}

export interface SubscriptionType_Key {
  id: UUIDString;
  __typename?: 'SubscriptionType_Key';
}

export interface UserSubscription_Key {
  userId: UUIDString;
  subscriptionTypeId: UUIDString;
  __typename?: 'UserSubscription_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateGymRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateGymVariables): MutationRef<CreateGymData, CreateGymVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateGymVariables): MutationRef<CreateGymData, CreateGymVariables>;
  operationName: string;
}
export const createGymRef: CreateGymRef;

export function createGym(vars: CreateGymVariables): MutationPromise<CreateGymData, CreateGymVariables>;
export function createGym(dc: DataConnect, vars: CreateGymVariables): MutationPromise<CreateGymData, CreateGymVariables>;

interface ListGymsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListGymsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListGymsData, undefined>;
  operationName: string;
}
export const listGymsRef: ListGymsRef;

export function listGyms(): QueryPromise<ListGymsData, undefined>;
export function listGyms(dc: DataConnect): QueryPromise<ListGymsData, undefined>;

interface BookClassSessionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: BookClassSessionVariables): MutationRef<BookClassSessionData, BookClassSessionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: BookClassSessionVariables): MutationRef<BookClassSessionData, BookClassSessionVariables>;
  operationName: string;
}
export const bookClassSessionRef: BookClassSessionRef;

export function bookClassSession(vars: BookClassSessionVariables): MutationPromise<BookClassSessionData, BookClassSessionVariables>;
export function bookClassSession(dc: DataConnect, vars: BookClassSessionVariables): MutationPromise<BookClassSessionData, BookClassSessionVariables>;

interface ListMyBookingsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyBookingsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyBookingsData, undefined>;
  operationName: string;
}
export const listMyBookingsRef: ListMyBookingsRef;

export function listMyBookings(): QueryPromise<ListMyBookingsData, undefined>;
export function listMyBookings(dc: DataConnect): QueryPromise<ListMyBookingsData, undefined>;

