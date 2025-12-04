import { CreateGymData, CreateGymVariables, ListGymsData, BookClassSessionData, BookClassSessionVariables, ListMyBookingsData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateGym(options?: useDataConnectMutationOptions<CreateGymData, FirebaseError, CreateGymVariables>): UseDataConnectMutationResult<CreateGymData, CreateGymVariables>;
export function useCreateGym(dc: DataConnect, options?: useDataConnectMutationOptions<CreateGymData, FirebaseError, CreateGymVariables>): UseDataConnectMutationResult<CreateGymData, CreateGymVariables>;

export function useListGyms(options?: useDataConnectQueryOptions<ListGymsData>): UseDataConnectQueryResult<ListGymsData, undefined>;
export function useListGyms(dc: DataConnect, options?: useDataConnectQueryOptions<ListGymsData>): UseDataConnectQueryResult<ListGymsData, undefined>;

export function useBookClassSession(options?: useDataConnectMutationOptions<BookClassSessionData, FirebaseError, BookClassSessionVariables>): UseDataConnectMutationResult<BookClassSessionData, BookClassSessionVariables>;
export function useBookClassSession(dc: DataConnect, options?: useDataConnectMutationOptions<BookClassSessionData, FirebaseError, BookClassSessionVariables>): UseDataConnectMutationResult<BookClassSessionData, BookClassSessionVariables>;

export function useListMyBookings(options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;
export function useListMyBookings(dc: DataConnect, options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;
