# API Documentation

If this is your first time using the Shell-SDK, then we recommend to have a look at our [usage samples](./usage-sample.md).

## Events

- ### REQUIRE_CONTEXT

```
SHELL_EVENTS.Version1.REQUIRE_CONTEXT
```

Must be sent on application startup to get initial application context from the shell

- Request payload

  type: object

  ```typescript
  {
    clientIdentifier: string;
    clientSecret: string;
    cloudStorageKeys?: CloudStorageKey[];
    auth?: {
      response_type: 'token'
    }
    targetOutletName?: string;
  }
  ```

  The property `targetOutletName` is automatically added by the SAP Field Service and Asset Management Shell when the request originates from an extension within an outlet. It should not be set manually by the extension. The property `cloudStorageKeys` allows you to register user setting keys that would otherwise not be accessible (see `GET_STORAGE_ITEM` and `SET_STORAGE_ITEM` for more information).

  A `CloudStorageKey` is defined as follows:

  ```typescript
  {
    name: string;
    dataVersion: number;
    companyDependent: boolean;
  }
  ```

* Response payload

  type: object

  ```typescript
  {
    authToken?: string;
    cloudHost: string;
    account: string;
    accountId: string;
    company: string;
    companyId: string;
    selectedLocale: string;
    user: string;
    userId: string;
    userAccountFeatureFlagsEnabled: boolean;
    userAccountFeatureFlagsUserId: string;
    erpType: string;
    erpUserId: string;
    auth?: {
      access_token: string,
      token_type: string,
      expires_in: number
    },
    extension?: {
      deploymentId: string;
    }
  }
  ```

  The property `authToken` can only be accessed by applications and will not be exposed to extensions. Extensions should require an access*token using the auth value. \_Also see [REQUIRE_AUTHENTICATION](#REQUIRE_AUTHENTICATION) event*

  The property `extension` is only exposed to extensions. It contains information about the requesting extension. Currently, it only contains the property `deploymentId`.

  REQUIRE_CONTEXT will first return the response payload, then trigger individual ViewState object as described in the ViewState section.

- ### REQUIRE_AUTHENTICATION

```
SHELL_EVENTS.Version1.REQUIRE_AUTHENTICATION
```

Request restricted token for using by an extension

- Request payload

  type: object

  ```typescript
  {
    response_type: 'token';
  }
  ```

* Response payload

  type: object

  ```typescript
  {
    access_token: string,
    token_type: string,
    expires_in: number
  }
  ```

- ### GET_PERMISSIONS

  With this event you can get permission objects. You can find the available permission object types in the SAP Field Service and Asset Management Admin app in "User Groups -> select an item -> Permissions -> Object Type". [Here](https://help.sap.com/viewer/fsm_admin/Cloud/en-US/permissions-objects.html) you can also find more information about the permission objects.

<!-- tabs:start -->

#### **Version 3**

```
SHELL_EVENTS.Version3.GET_PERMISSIONS
```

Request permissions for specified object from the Shell. The version 3 uses a different permission calculation than the versions 1 and 2: If the user has the permission NONE for a CRUD operation, _false_ is provided for this CRUD operation. If the user has any other permission (ALL, OWN, ORG*LEVEL or any further permission) for a CRUD operation, \_true* is provided for this CRUD operation. Because of this, there is no need for the property _owners_.

- Request payload

  type: PermissionRequestV3

  Supports object or array of objects as request payload:

  ```typescript
  {
    objectName: string; // permission object type
  }
  ```

  or

  ```typescript
  {
    objectName: string; // permission object type
  }
  [];
  ```

- Response payload

  type: PermissionResponseV3

  In case array of objects are provided as payload, there will be a response for each object.

  ```typescript
  {
    objectName: string;
    permission: {
      CREATE: boolean;
      READ: boolean;
      UPDATE: boolean;
      DELETE: boolean;
      UI_PERMISSIONS: number[];
    };
  }

  ```

#### **Version 2**

```
SHELL_EVENTS.Version2.GET_PERMISSIONS
```

Request permissions for specified object from the Shell

- Request payload

  type: PermissionRequestV2

  Supports object or array of objects as request payload:

  ```typescript
  {
    objectName: string; // permission object type
    owners?: string[]; // person Ids
  }
  ```

  or

  ```typescript
  {
    objectName: string; // permission object type
    owners?: string[]; // person Ids
  } []
  ```

- Response payload

  type: PermissionResponse

  In case array of objects are provided as payload, there will be a response for each object.

  ```typescript
  {
    objectName: string;
    owners?: string[];
    permission: {
      CREATE: boolean;
      READ: boolean;
      UPDATE: boolean;
      DELETE: boolean;
      UI_PERMISSIONS: number[];
    };
  }

  ```

#### **Version 1 (deprecated)**

```
SHELL_EVENTS.Version1.GET_PERMISSIONS
```

Request permissions for specified object from the Shell

- Request payload

  type: PermissionRequest

  ```typescript
  {
    objectName: string;
    owners?: string[];
  }
  ```

- Response payload

  type: Permission

  ```typescript
  {
    CREATE: boolean;
    READ: boolean;
    UPDATE: boolean;
    DELETE: boolean;
    UI_PERMISSIONS: number[];
  }
  ```

<!-- tabs:end -->

> Note: Below in the table you can see some common object types.

| objectName  | Description                                              |
| ----------- | -------------------------------------------------------- |
| ACTIVITY    | Permissions about the business data object "Activity"    |
| SERVICECALL | Permissions about the business data object "ServiceCall" |

- ### GET_SETTINGS

  With this event you can get company specific settings. You can find the available settings in the SAP Field Service and Asset Management Admin app in "Companies -> select a company -> Company Settings". Here you can create your own settings and fetch them with this event. You can also fetch the existing settings, but consider that many of them are more specific to FSA applications and have an internal mapping. Therefore, you can not fetch them with the key of the company settings from the admin page. In case you need some of these settings, then please contact us. [Here](https://help.sap.com/viewer/fsm_admin/Cloud/en-US/companies.html) you can find more information about companies.

  ```
  SHELL_EVENTS.Version1.GET_SETTINGS
  ```

  Request settings value for specific key from the Shell

  - Request payload

    type: SettingsRequest  
    Key to read settings from or array of (nested) keys

    ```typescript
    string or Array<string | string[]>
    ```

    Some keys inside the company settings are organized in nested folders. The structure looks similar to the following:

    ```typescript
    {
      key_1: 'value1'
      key_2: 'value2',
      folder_1: {
        key_3: 'value3'
      },
      folder_2: {
        folder_3: {
          key_4: 'value4'
        }
      }
    }
    ```

    To fetch `key_1`, it is sufficient to provide the key as a string:

    ```typescript
    'key_1';
    ```

    To fetch multiple keys, provide them as an array:

    ```typescript
    ['key_1', 'key_2'];
    ```

    To fetch nested keys, the path must be defined as an array. To distinguish nested keys from a simple array of keys, the path is wrapped in its own array:

    ```typescript
    [['folder_1', 'key_3']];
    ```

    `Hint`: Nested keys can have any depth.

    It is also possible to fetch multiple keys and multiple nested keys in a single request:

    ```typescript
    [
      'key_1',
      'key_2',
      ['folder_1', 'key_3'],
      ['folder_2', 'folder_3', 'key_4'],
    ];
    ```

  - Response payload

    type: SettingsResponse\<T\>  
    Settings value which was read from requested key. In case an array of (nested) keys is provided as payload, there will be a response for each key.

    ```typescript
    {
      key: string;
      value: T;
    }
    ```

    **Important:** When nested keys are used, the response key is returned as a dot-separated string (combining the individual parts). This approach was chosen to simplify comparison, as working with array-based keys in responses would be less practical:

    ```typescript
    {
      key: 'folder_2.folder_3.key_4',
      value: 'value4'
    }
    ```

  - Listener

    ```typescript
    sdk.on(SHELL_EVENTS.Version1.GET_SETTINGS, (value) => {
      console.log(`item is now ${value}`);
    });
    ```

> Note: Below in the table you can see some common keys.

| Key                               | value type | Description                                                                                                                  |
| --------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| userPerson                        | object     | User specific information like name, mail and crowdType                                                                      |
| CoreSystems.FSM.StandaloneCompany | boolean    | [Here](https://help.sap.com/viewer/fsm_admin/Cloud/en-US/companies.html) you can find information about standalone companies |

- ### GET_STORAGE_ITEM

Retrieve user-specific settings from cloud storage. Available settings can be found in the SAP Field Service and Asset Management Admin app under "Users -> select a user -> User Settings". More details: [User Documentation](https://help.sap.com/viewer/fsm_admin/Cloud/en-US/users.html)

<!-- tabs:start -->

#### **Version 2**

```
SHELL_EVENTS.Version2.GET_STORAGE_ITEM
```

Requests values stored under one or more keys in cloud storage.

- Request payload

  type: GetItemRequest  
  Key(s) to read value from:

  ```typescript
  string | string[]
  ```

- Response payload

  type: GetItemResponse\<T\>  
  Returns key-value pairs for each requested key:

  ```typescript
  {
    key: string;
    value: T;
  }
  ```

- Listener

  ```typescript
  sdk.on(SHELL_EVENTS.Version2.GET_STORAGE_ITEM, (response) => {
    console.log(`${response.key} is now ${response.value}`);
  });
  ```

#### **Version 1 (deprecated)**

```
SHELL_EVENTS.Version1.GET_STORAGE_ITEM
```

Requests a value stored under a single key in cloud storage.

- Request payload

  type: string  
  Key to read value from

- Response payload
  ```typescript
  {
    value: T;
  }
  ```

<!-- tabs:end -->

Currently, the following keys are supported out of the box:

| Key                             | value type | company-dependent | Description                          |
| ------------------------------- | ---------- | ----------------- | ------------------------------------ |
| Cockpit_SelectedCompanyName     | string     | no                | Name of the current selected company |
| Cockpit_SelectedLanguage        | string     | no                | Current selected language code       |
| Cockpit_SelectedLocale          | string     | no                | Current selected locale              |
| Shell_IsSideNavigationCollapsed | boolean    | no                | Side navigation state                |
| Shell_SelectedThemeId           | string     | no                | Current selected appearance          |

The keys listed above are preloaded by the Shell, as they are also used internally. Therefore, they are immediately available.

Keys can be either **company-dependent** or **company-independent**:

- **Company-dependent keys** store a separate value for each company. The value returned depends on the currently selected company.
- **Company-independent keys** share the same value across all companies.

It is also possible to fetch values for additional keys defined for a user in the Admin app. To do so, the keys must first be **registered** via the `REQUIRE_CONTEXT` event:

- The request payload of `REQUIRE_CONTEXT` includes the optional property `cloudStorageKeys`, which allows you to register non-preloaded keys.
- Once a key has been registered, its value can be retrieved using `Version2.GET_STORAGE_ITEM`.

The event `REQUIRE_CONTEXT` also allows you to register non-existing keys, which is useful for key-value pairs created at runtime:

- After registering a non-existing key, it can be accessed via `Version2.GET_STORAGE_ITEM`.
- As long as the key-value pair has not been created, the returned value will be `null`.
- Once the key-value pair is created and becomes visible in the Admin app, the actual value will be returned.

**Upcoming Change**

> **Note:** This change is currently only active when Preview Mode is enabled.

Registering keys via the `REQUIRE_CONTEXT` event will only be required for non-existing keys. All existing keys — including those not preloaded by the Shell — can be accessed directly using `Version2.GET_STORAGE_ITEM`.

- ### SET_STORAGE_ITEM

  ```
  SHELL_EVENTS.Version1.SET_STORAGE_ITEM
  ```

  Save value in cloud storage under specified key

  - Request payload

    type: SetItemRequest\<T\>  
    object containing key name and value to store under that key

    ```typescript
    {
      key: string;
      value: T;
    }
    ```

  - Response payload

    type: boolean
    flag indicating if value was saved successfully

  Only key-value pairs that are **preloaded by the Shell** can be updated directly. Other user settings must first be registered via the `REQUIRE_CONTEXT` event before they can be updated using `SET_STORAGE_ITEM` (see `GET_STORAGE_ITEM` for more details).

  It is also possible to create new user settings:

  - Like non-preloaded settings, new keys must first be registered via `REQUIRE_CONTEXT`.
  - Once registered, they can be created and assigned a value using `SET_STORAGE_ITEM`.

  **Upcoming Change**

  > **Note:** This change is currently only active when Preview Mode is enabled.

  Registering via the `REQUIRE_CONTEXT` event will only be required for new keys. All existing keys — including those not preloaded by the Shell — can be updated directly using the `SET_STORAGE_ITEM` event.

- ### GET_FEATURE_FLAG

  Feature flags are internally used flags in SAP Field Service and Asset Management to control some new features when the preview mode is off.

  ```
  SHELL_EVENTS.Version1.GET_FEATURE_FLAG
  ```

  Request feature flag value from shell host

- Request payload

  Payload can either be an object or an array

  type: GetFeatureFlagRequest  
  object containing key name and default value for feature flag to get

  ```typescript
  {
    key: string;
    defaultValue: boolean;
  }
  ```

  type: GetFeatureFlagsRequest  
  array of objects containing key name and default value for feature flags to get

  ```typescript
  {
    key: string;
    defaultValue: boolean;
  }
  [];
  ```

- Response payload

  type: GetFeatureFlagResponse  
  Object containing key name and value for feature flag. In case array of objects are provided as payload, there will be a response for each object.

  ```typescript
  {
    key: string;
    value: boolean;
  }
  ```

- Listener

  ```typescript
  sdk.on(SHELL_EVENTS.Version1.GET_FEATURE_FLAG, (response) => {
    console.log(`${response.key} is now ${response.value}`);
  });
  ```

- ### SET_TITLE

  ```
  SHELL_EVENTS.Version1.SET_TITLE
  ```

  Set title of the shell browser window to value provided in payload.
  Previous title will be internally stored in the shell host application.

  - Request payload

    type: SetTitleRequest  
    object containing `title` key which holds value to set title to

    ```typescript
    {
      title: string;
    }
    ```

  - No response will be sent

- ### RESTORE_TITLE

  ```
  SHELL_EVENTS.Version1.RESTORE_TITLE
  ```

  Restore document title to the value internally stored during previous SET_TITLE
  event handling. If no stored title found, handling this event will do nothing.

  - No request payload needs to be provided

  - No response will be sent

## Modal specific events

Applications can request do display a modal with a specified URL. Events include opening and closing. You can also use the function `isInsideShellModal()` to know if your application is running inside a Shell modal.

- ### MODAL.OPEN

With this event you can request the Shell host to open a Modal and display the content specified using the `url` property. The `url` value must be in the `allowedOrigins` list. See [Security](./security.md). The modal is displayed on top of the currently displayed extension. You can specify a number of style settings and interaction options using the `modalSettings` property.

Additionally, you can provide identification data using the `data` property, and you will receive it back on a subsequent `Version1.MODAL.CLOSE` event when the modal closes.

The Shell Modal is powered using [Fundamental Library for Core](https://sap.github.io/fundamental-ngx/#/core/home)'s Dialog Component. See [Playground](https://sap.github.io/fundamental-ngx/#/core/dialog#playground).

<!-- tabs:start -->

#### **Version 2**

```
V2.MODAL.OPEN
```

Open a modal using `SHELL_EVENTS.Version2.MODAL.OPEN` event from your application.
In `modalSettings` you can specify the following properties:

- `title`

  type: `string`

  sets title for modal. Is displayed in Header if `showHeader` is true.

- `showHeader`

  type: `boolean`

  set to `true` to show the modal's header - displays the title and a close button

- `hasBackdrop`

  type: `boolean`

  Default is `true`. Set to `false` to disable modal backdrop.

- `backdropClickCloseable`

  type: `boolean`

  Default is `true`. Set to `false` to disable closing the modal by clicking the backdrop.

- `escKeyCloseable`

  type: `boolean`

  Default is `true`. Set to `false` to disable closing the modal by pressing the ESC key.

- `focusTrapped`

  type: `boolean`

  Default is `true`. Set to `false` to enable focus elements in the rest of the page while modal is active.

- `fullScreen`

  type: `boolean`

  Set to `true` to make the modal fullscreen.

- `mobile`

  type: `boolean`

  Set to `true` to signify modal should be displayed for mobile.
  Should not be used with `fullScreen` setting.

- `mobileOuterSpacing`

  type: `boolean`

  Set to `true` to add spacing between modal and edge of screen for mobile. Should only be used with `mobile` setting.

- `draggable`

  type: `boolean`

  Set to `true` to allow the modal to be dragged on the screen.

- `resizable`

  type: `boolean`

  Set to `true` to allow modal resizing.

- `isScrollbarHidden`

  type: `boolean`

  Set to `true` to hide scrollbars inside modal.

- `width`

  type: `string` (Size Property)

  Set exact width of modal.

- `height`

  type: `string` (Size Property)

  Set exact height of modal.

- `minWidth`

  type: `string` (Size Property)

  Set minimum width of Modal.

- `maxWidth`

  type: `string` (Size Property)

  Set maximum width of Modal.

- `minHeight`

  type: `string` (Size Property)

  Set minimum height of Modal.

- `maxHeight`

  type: `string` (Size Property)

  Set maximum height of Modal.

Size Property Examples: `'100px', '25%', '10em', '12rem', '25vh'`
NOTE: For security reasons we currently only allow fixed values for Size Properties.
If your use case requires more advanced specification (e.g using the CSS minmax function), please submit a request and we will enhance the specification.

```typescript
this.sdk.emit(SHELL_EVENTS.Version2.MODAL.OPEN, {
  url: 'https://example.com',
  modalSettings: {
    title: 'My title', // string
    showHeader: true,

    hasBackdrop: false,
    backdropClickCloseable: false,
    escKeyCloseable: true,
    focusTrapped: false,
    draggable: true,
    resizable: true,

    isScrollbarHidden: false,
    width: '25px';
    height: '25px';
  },
  data: { startTime: (new Date()).toString() } // no schema, you can pass any data relevant to your extension
});
```

#### **Version 1 (to be deprecated)**

```
V1.MODAL.OPEN
```

Open a modal using `SHELL_EVENTS.Version1.MODAL.OPEN` event from your application.
In `modalSettings` you can specify the following properties:

- `title`

  type: `string`

  sets title for modal.

- `size`

  type: `string`

  values: `'l' | 'm' | 's'`

- `backdropClickCloseable`

  type: `boolean`

  controls if the modal can be dismissed by clicking the backdrop.

- `isScrollbarHidden`

  type: `boolean`

  used to hide scrollbar inside modal

```typescript
this.sdk.emit(SHELL_EVENTS.Version1.MODAL.OPEN, {
  url: 'https://example.com',
  modalSettings: {
    title: 'My title',
    size: 'l',
    backdropClickCloseable: true,
    isScrollbarHidden: false,
  },
  data: { id: 'bc251c53-a71f-4924-bf3b-b265be96b71b' }, // no schema, you can pass any data relevant to your extension
});
```

<!-- tabs:end -->

- ### MODAL.CLOSE

Request closing of the open modal using `SHELL_EVENTS.Version1.MODAL.CLOSE` from your application or the opened modal. An object can be passed as parameter to be sent back to the application which opened the modal.

```typescript
this.sdk.emit(SHELL_EVENTS.Version1.MODAL.CLOSE);
```

An application can listen to the same event to trigger code on closing. This event is only received if the application emitted the OPEN event.

```typescript
this.sdk.on(SHELL_EVENTS.Version1.MODAL.CLOSE, (data) => {
  // React to the closing of the modal
  // If MODAL.OPEN was passed an argument, it will be provided here.
});
```

## Extension specific events

ShellSdk provide a set of features which are specifically designed to allow communications with extensions running inside an application.

- ### VIEW STATE

  View State event provides a shared context between all local instances.

  As you might need to share between your application and extensions a general context to provide consistent UI, ShellSdk lets applications share any `{ key: value }` object through the ViewState entity. You can update the using the `setViewState(key, value)` method. ViewState is not persistent and will be deleted when the user navigates outside of the application. ViewState is not allowed to use in an extension for security reasons, and will throw generic error object.

  ```typescript
  this.sdk.setViewState('TECHNICIAN', id);
  ```

  To listen on modification event, use the listener `onViewState` with the expected key.

  ```typescript
  this.sdk.onViewState('TECHNICIAN', id => {
      this.selectedId = id;
  }))
  ```

  To initialize your ViewState, make sure all `.onViewState` listeners are initialize when first emitting the `REQUIRE_CONTEXT` event. ShellSdk will first trigger `.on(SHELL_EVENTS.Version1.REQUIRE_CONTEXT` to initialize the general context, then individually receive events on `onViewState` listeners.

- ### TO_APP

  ```
  SHELL_EVENTS.Version1.TO_APP
  ```

  You can send any data from any extension to the main application using the `TO_APP` event.

  ```
  this.sdk.emit(SHELL_EVENTS.Version1.TO_APP, {
      message: 'test'
  });
  ```

  To listen in application, use the generic `on` method.

  ```typescript
  this.sdk.on(SHELL_EVENTS.Version1.TO_APP, (content) => {
    console.log(content.message); // print test in console
  });
  ```

## Generic events

- ### ERROR

  Emitted in response to any request event when an error occurs during handling. Two versions of this event exist simultaneously:

<!-- tabs:start -->

#### **Version 2 (recommended)**

```
SHELL_EVENTS.Version2.ERROR
```

Carries a typed `ErrorPayload` object that includes a `traceId` matching the `EmitReceipt` returned by the originating `emit()` call. Use this version when you need to correlate an error back to a specific request.

- Response payload

  type: `ErrorPayload`

  ```typescript
  {
    traceId?: string;   // matches the traceId in the EmitReceipt returned by emit()
    message?: string;   // human-readable error description
    errorType?: string; // optional machine-readable error classification
    [key: string]: unknown; // additional fields may be present
  }
  ```

  Example:

  ```typescript
  const { traceId } = shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, {
    objectName: 'ServiceCall',
  });

  shellSdk.on(SHELL_EVENTS.Version2.ERROR, (error: ErrorPayload) => {
    if (error.traceId === traceId) {
      // This error belongs to the GET_PERMISSIONS request above
      console.error('Permission request failed:', error.message);
    }
  });
  ```

#### **Version 1 (legacy)**

```
SHELL_EVENTS.ERROR
```

The original unversioned error event. Its payload is a plain string. This event continues to be emitted unchanged — no migration is required. It will be marked `@deprecated` in a future release once all consumers have migrated to `Version2.ERROR`.

  Example:

  ```typescript
  shellSdk.on(SHELL_EVENTS.ERROR, (error) => {
    // error is a plain string, e.g. "Error: handler not found"
    console.error('Shell error:', error);
  });
  ```

<!-- tabs:end -->

- ### EmitReceipt

  Every call to `emit()` now returns an `EmitReceipt` object. It bundles the trace ID together with the event type and a send timestamp so that callers have full context about every emit call.

  ```typescript
  export interface EmitReceipt {
    traceId: string;        // UUID v4, unique per emit() call
    eventType: EventType;   // the event type that was emitted
    sendTimestamp: Date;    // timestamp at the moment emit() was called
  }
  ```

  Callers that only need the trace ID can destructure:

  ```typescript
  const { traceId } = shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, {
    objectName: 'ServiceCall',
  });
  ```

  Callers that do not need the trace ID are unaffected — the return value can be silently ignored.

  ```typescript
  // existing call sites continue to work without any change
  shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, { objectName: 'ServiceCall' });
  ```

## Events versioning

Event name includes version part which allows maintaining backward compatibility when data formats in request or
response payload needs to be changed.

Below sample event name for the event which has version 2:

```
SHELL_EVENTS.Version2.GET_PERMISSIONS
```

Events supporting new data formats will be published under next
version, while previous data formats still available under previous version number. This way application
able to keep using previous event version without immediate need to switch to the new data formats. Switch
to the next event version can be done later when a particular application is ready for new payload data format.

Whilst previous event versions can be used in already developed applications for back compatibility, it is
recommended to use latest event versions when building new applications that use fsm-shell library.
