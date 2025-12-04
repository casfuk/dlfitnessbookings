# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListGyms*](#listgyms)
  - [*ListMyBookings*](#listmybookings)
- [**Mutations**](#mutations)
  - [*CreateGym*](#creategym)
  - [*BookClassSession*](#bookclasssession)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListGyms
You can execute the `ListGyms` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listGyms(): QueryPromise<ListGymsData, undefined>;

interface ListGymsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListGymsData, undefined>;
}
export const listGymsRef: ListGymsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listGyms(dc: DataConnect): QueryPromise<ListGymsData, undefined>;

interface ListGymsRef {
  ...
  (dc: DataConnect): QueryRef<ListGymsData, undefined>;
}
export const listGymsRef: ListGymsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listGymsRef:
```typescript
const name = listGymsRef.operationName;
console.log(name);
```

### Variables
The `ListGyms` query has no variables.
### Return Type
Recall that executing the `ListGyms` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListGymsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListGymsData {
  gyms: ({
    id: UUIDString;
    name: string;
    address: string;
    contactEmail?: string | null;
    contactPhone?: string | null;
  } & Gym_Key)[];
}
```
### Using `ListGyms`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listGyms } from '@dataconnect/generated';


// Call the `listGyms()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listGyms();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listGyms(dataConnect);

console.log(data.gyms);

// Or, you can use the `Promise` API.
listGyms().then((response) => {
  const data = response.data;
  console.log(data.gyms);
});
```

### Using `ListGyms`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listGymsRef } from '@dataconnect/generated';


// Call the `listGymsRef()` function to get a reference to the query.
const ref = listGymsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listGymsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.gyms);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.gyms);
});
```

## ListMyBookings
You can execute the `ListMyBookings` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMyBookings(): QueryPromise<ListMyBookingsData, undefined>;

interface ListMyBookingsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyBookingsData, undefined>;
}
export const listMyBookingsRef: ListMyBookingsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMyBookings(dc: DataConnect): QueryPromise<ListMyBookingsData, undefined>;

interface ListMyBookingsRef {
  ...
  (dc: DataConnect): QueryRef<ListMyBookingsData, undefined>;
}
export const listMyBookingsRef: ListMyBookingsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMyBookingsRef:
```typescript
const name = listMyBookingsRef.operationName;
console.log(name);
```

### Variables
The `ListMyBookings` query has no variables.
### Return Type
Recall that executing the `ListMyBookings` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMyBookingsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListMyBookings`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMyBookings } from '@dataconnect/generated';


// Call the `listMyBookings()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMyBookings();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMyBookings(dataConnect);

console.log(data.bookings);

// Or, you can use the `Promise` API.
listMyBookings().then((response) => {
  const data = response.data;
  console.log(data.bookings);
});
```

### Using `ListMyBookings`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMyBookingsRef } from '@dataconnect/generated';


// Call the `listMyBookingsRef()` function to get a reference to the query.
const ref = listMyBookingsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMyBookingsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.bookings);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.bookings);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateGym
You can execute the `CreateGym` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createGym(vars: CreateGymVariables): MutationPromise<CreateGymData, CreateGymVariables>;

interface CreateGymRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateGymVariables): MutationRef<CreateGymData, CreateGymVariables>;
}
export const createGymRef: CreateGymRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createGym(dc: DataConnect, vars: CreateGymVariables): MutationPromise<CreateGymData, CreateGymVariables>;

interface CreateGymRef {
  ...
  (dc: DataConnect, vars: CreateGymVariables): MutationRef<CreateGymData, CreateGymVariables>;
}
export const createGymRef: CreateGymRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createGymRef:
```typescript
const name = createGymRef.operationName;
console.log(name);
```

### Variables
The `CreateGym` mutation requires an argument of type `CreateGymVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateGymVariables {
  name: string;
  address: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
}
```
### Return Type
Recall that executing the `CreateGym` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateGymData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateGymData {
  gym_insert: Gym_Key;
}
```
### Using `CreateGym`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createGym, CreateGymVariables } from '@dataconnect/generated';

// The `CreateGym` mutation requires an argument of type `CreateGymVariables`:
const createGymVars: CreateGymVariables = {
  name: ..., 
  address: ..., 
  contactEmail: ..., // optional
  contactPhone: ..., // optional
};

// Call the `createGym()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createGym(createGymVars);
// Variables can be defined inline as well.
const { data } = await createGym({ name: ..., address: ..., contactEmail: ..., contactPhone: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createGym(dataConnect, createGymVars);

console.log(data.gym_insert);

// Or, you can use the `Promise` API.
createGym(createGymVars).then((response) => {
  const data = response.data;
  console.log(data.gym_insert);
});
```

### Using `CreateGym`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createGymRef, CreateGymVariables } from '@dataconnect/generated';

// The `CreateGym` mutation requires an argument of type `CreateGymVariables`:
const createGymVars: CreateGymVariables = {
  name: ..., 
  address: ..., 
  contactEmail: ..., // optional
  contactPhone: ..., // optional
};

// Call the `createGymRef()` function to get a reference to the mutation.
const ref = createGymRef(createGymVars);
// Variables can be defined inline as well.
const ref = createGymRef({ name: ..., address: ..., contactEmail: ..., contactPhone: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createGymRef(dataConnect, createGymVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.gym_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.gym_insert);
});
```

## BookClassSession
You can execute the `BookClassSession` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
bookClassSession(vars: BookClassSessionVariables): MutationPromise<BookClassSessionData, BookClassSessionVariables>;

interface BookClassSessionRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: BookClassSessionVariables): MutationRef<BookClassSessionData, BookClassSessionVariables>;
}
export const bookClassSessionRef: BookClassSessionRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
bookClassSession(dc: DataConnect, vars: BookClassSessionVariables): MutationPromise<BookClassSessionData, BookClassSessionVariables>;

interface BookClassSessionRef {
  ...
  (dc: DataConnect, vars: BookClassSessionVariables): MutationRef<BookClassSessionData, BookClassSessionVariables>;
}
export const bookClassSessionRef: BookClassSessionRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the bookClassSessionRef:
```typescript
const name = bookClassSessionRef.operationName;
console.log(name);
```

### Variables
The `BookClassSession` mutation requires an argument of type `BookClassSessionVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface BookClassSessionVariables {
  classSessionId: UUIDString;
}
```
### Return Type
Recall that executing the `BookClassSession` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `BookClassSessionData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface BookClassSessionData {
  booking_insert: Booking_Key;
}
```
### Using `BookClassSession`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, bookClassSession, BookClassSessionVariables } from '@dataconnect/generated';

// The `BookClassSession` mutation requires an argument of type `BookClassSessionVariables`:
const bookClassSessionVars: BookClassSessionVariables = {
  classSessionId: ..., 
};

// Call the `bookClassSession()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await bookClassSession(bookClassSessionVars);
// Variables can be defined inline as well.
const { data } = await bookClassSession({ classSessionId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await bookClassSession(dataConnect, bookClassSessionVars);

console.log(data.booking_insert);

// Or, you can use the `Promise` API.
bookClassSession(bookClassSessionVars).then((response) => {
  const data = response.data;
  console.log(data.booking_insert);
});
```

### Using `BookClassSession`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, bookClassSessionRef, BookClassSessionVariables } from '@dataconnect/generated';

// The `BookClassSession` mutation requires an argument of type `BookClassSessionVariables`:
const bookClassSessionVars: BookClassSessionVariables = {
  classSessionId: ..., 
};

// Call the `bookClassSessionRef()` function to get a reference to the mutation.
const ref = bookClassSessionRef(bookClassSessionVars);
// Variables can be defined inline as well.
const ref = bookClassSessionRef({ classSessionId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = bookClassSessionRef(dataConnect, bookClassSessionVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.booking_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.booking_insert);
});
```

