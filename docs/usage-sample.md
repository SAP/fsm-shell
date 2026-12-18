# Library usage sample

- ## Library initialization

  import library and available events from _fsm-shell_ package

  ```typescript
  import { ShellSdk, SHELL_EVENTS } from 'fsm-shell';
  ```

  initialize the library

  ```typescript
  const shellSdk = ShellSdk.init(parent, origin);
  ```

  where

  - _parent_ - reference to the parent window (window.parent) containing shell host application
  - _origin_ - origin for the shell host which loading your microfrontend

- ## Get Library version or build timestamp

  get the semantic version number of the shell library or the build timestamp.

  ```typescript
  console.log(ShellSdk.VERSION); // 1.2.8
  console.log(ShellSdk.BUILD_TS); // 2020-04-23T12:10:43.070Z
  ```

- ## Determine if an app runs inside Shell or not

  using the static function isInsideShell you can check at runtime

  ```typescript
  // ShellSdk.isInsideShell static class function
  console.log(ShellSdk.isInsideShell()); // true/false
  ```

  since: `1.2.6`

- ## Determine if an app runs inside Shell's modal or not

  using the function isInsideShellModal you can check at runtime

  ```typescript
  // shellSdk is an instance of ShellSdk
  console.log(shellSdk.isInsideShellModal()); // true/false
  ```

  added in `1.10.0`, fixed in `1.15.7`

- ## Sending event to the shell host application

  event to the shell host should be sent by using _emit_ method from _ShellSdk_.

  `emit()` returns an `EmitReceipt` object containing a `traceId` (UUID v4), the event type, and a send timestamp. The `traceId` can be used to correlate the response — including error responses — back to this specific call.

  ```typescript
  const { traceId } = shellSdk.emit(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, {
    clientIdentifier: '<your-app-client-identifier>',
    clientSecret: '<your-app-client-secret>',
  });
  // traceId is a UUID string, e.g. "f47ac10b-58cc-4372-a567-0e02b2c3d479"
  ```

  Existing call sites that do not capture the return value continue to work without any change.

  ```typescript
  shellSdk.emit(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, {
    clientIdentifier: '<your-app-client-identifier>',
    clientSecret: '<your-app-client-secret>',
  });
  ```

  ```mermaid
  sequenceDiagram
      participant Shell
      participant Application
      Application->>Shell: SHELL_EVENTS.Version1.REQUIRE_CONTEXT
  ```

- ## Subscribing to event coming from shell host application

  to subscribe on shell host event _on_ method from _ShellSdk_ should be used.  
  handler must be a function which receive 2 parameters:

  - context - payload which was sent with the event
  - origin - origin of the sender which should be validated inside the handler

  ```typescript
  const handler = (context, origin) => {
    // validate sender origin and handle received context
  };
  shellSdk.on(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, handler);
  ```

  ```mermaid
  sequenceDiagram
    participant Shell
    participant Application
    Shell->>Application: SHELL_EVENTS.Version1.REQUIRE_CONTEXT
  ```

- ## Subscribing to errors coming from shell host application

  We highly recommend to include error handling in your application, because it is the main way to catch errors communicated from the Shell.

  ### Basic error handling (legacy)

  `SHELL_EVENTS.ERROR` fires for any request that the Shell cannot fulfill. Its payload is a plain string. This event is unchanged and continues to work exactly as before.

  ```typescript
  shellSdk.emit(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, {
    clientIdentifier: '<your-app-client-identifier>',
    clientSecret: '<your-app-client-secret>',
  });

  shellSdk.on(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, handler);
  shellSdk.on(SHELL_EVENTS.ERROR, errorHandler);

  const handler = (context, origin) => {
    // Will not be triggered in case of an error
  };

  const errorHandler = (error) => {
    // error is a plain string — no information about which request caused it
    console.error('Shell error:', error);
  };
  ```

  ### Correlated error handling with `Version2.ERROR` (recommended)

  `SHELL_EVENTS.Version2.ERROR` carries a typed `ErrorPayload` whose `traceId` matches the `EmitReceipt` returned by the originating `emit()` call. This allows you to associate each error with the exact request that caused it — even when multiple concurrent requests of the same type are in-flight.

  Both error events are always emitted together, so migrating to `Version2.ERROR` does not require removing the existing `SHELL_EVENTS.ERROR` handler.

  ```typescript
  import { SHELL_EVENTS, ErrorPayload } from 'fsm-shell';

  // Capture the traceId when emitting the request
  const { traceId } = shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, {
    objectName: 'ServiceCall',
  });

  // Handle the success response as usual
  shellSdk.on(SHELL_EVENTS.Version1.GET_PERMISSIONS, (permissions) => {
    applyPermissions(permissions);
  });

  // Handle errors with exact correlation — only acts when this specific request failed
  shellSdk.on(SHELL_EVENTS.Version2.ERROR, (error: ErrorPayload) => {
    if (error.traceId !== traceId) {
      return; // belongs to a different request — ignore
    }
    console.error(`GET_PERMISSIONS failed: ${error.message}`);
    notifyUser('Could not load permissions. Please try again.');
  });
  ```

  When two concurrent requests of the same type are in-flight, each is fully disambiguated by its own `traceId`:

  ```typescript
  const receiptA = shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, { objectName: 'ServiceCall' });
  const receiptB = shellSdk.emit(SHELL_EVENTS.Version1.GET_PERMISSIONS, { objectName: 'Activity' });

  shellSdk.on(SHELL_EVENTS.Version2.ERROR, (error: ErrorPayload) => {
    if (error.traceId === receiptA.traceId) {
      handleServiceCallPermissionError(error);
    } else if (error.traceId === receiptB.traceId) {
      handleActivityPermissionError(error);
    }
  });
  ```

  A proper error handling should include:

  - User notification that an error happened.
  - Wait time before the same event (error causing) is sent again to Shell.
  - Limit amount of retries. When the same error happens again and again, don't continue to call the event in an infinite loop.

  Missing proper error handling can result in too many (misuse) API calls.
  In worst case such a violation can result in deactivation of the extension.

- ## Unsubscribing from event

  to unsibscribe use _off_ method from _ShellSdk_

  ```typescript
  shellSdk.off(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, handler);
  ```

- ## Reactive approach to subscribe for shell host events

  rxjs _fromEventPattern_ method can be used to create reactive stream from events coming from the ShellSdk.

  ```typescript
  import { fromEventPattern } from 'rxjs';
  ...
  const ctxStream$ = fromEventPattern<string>(
    handler => this.shellSdk.on(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, payload => handler(payload)),
    handler => this.shellSdk.off(SHELL_EVENTS.Version1.REQUIRE_CONTEXT, handler)
  );

  ctxStream$.subscribe(context => {
    // handle received context
  });
  ```
