<div align="center">
  <h1>EDC Connector Client 👩‍🚀</h1>
  <p>
    <b>
      A HTTP client to communicate with the <a href="https://github.com/eclipse-edc/Connector">EDC Connector</a> for Node.js and the browser.
    </b>
  </p>
  <sub>
    Built with ❤️ at <a href="https://think-it.io">Think-it</a>.
  </sub>
</div>

## Abstract

[**Eclipse Dataspace Components (EDC)**](https://github.com/eclipse-edc) is a set of modular components for building
dataspaces, where participants share data in a sovereign, interoperable way.

Components like the [**Connector**](https://github.com/eclipse-edc/Connector) and the
[**Identity Hub**](https://github.com/eclipse-edc/IdentityHub) expose JSON-LD HTTP APIs to manage them.
This library wraps those APIs in a tested, fully type-safe HTTP client for Node.js and the browser. Response bodies
are returned as the connector sends them (compacted JSON-LD, described by the API JSON schemas) and typed accordingly;
JSON-LD expansion is available on demand.

> The library tracks the latest EDC releases. See the [compatibility matrix](#compatibility-matrix) for supported API
> versions. API specifications are published on the
> [Management API OpenAPI UI](https://eclipse-edc.github.io/Connector/openapi/management-api/).

## Compatibility matrix
| Client         | API                                                                    |
|----------------|------------------------------------------------------------------------|
| 0.12.x         | **Management** v4/v5<br>**Identity Hub** v1                            |
| 0.11.x         | **Management** v4<br>**Identity Hub** v1                               |
| 0.10.x         | **Management** v3/v4<br>**Identity Hub** v1-beta                       |
| 0.10.x         | **Management** v3/v4<br>**Identity Hub** v1-beta                       |
| 0.9.x          | **Management** v3<br>**Catalog** v1-alpha<br>**Identity Hub** v1-alpha |
| older versions | shouldn't be used anymore                                              |

## Usage

Install via `npm` or `yarn`

```sh
npm install @think-it-labs/edc-connector-client
```

```sh
yarn add @think-it-labs/edc-connector-client
```

Once installed, clients can be instanciated by construcing a `EdcConnectorClient`.

### With internal context

The standard way of using the client would be associating it with a connector,
for doing that it can be instantiated through the `EdcConnectorClient.Builder`

```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client"

const client = new EdcConnectorClient.Builder()
  .authorization("X-Api-Key", "123456")
  .managementUrl("https://edc.think-it.io/management")
  .build();
```

The `authorization(key, value)` method sets the HTTP header used to authenticate requests (e.g. `"X-Api-Key"`, `"Authorization"`).

> **Note** `apiToken(token)` is deprecated. It is equivalent to calling `.authorization("X-Api-Key", token)`.

At this point the calls can be made against the specified connector:
```ts
const result = await client.management.assets.create({
  properties: {
      "name": "asset name",
      "key": "any value"
  },
  dataAddress: {
    name: "An HTTP address",
    baseUrl: "https://example.com/",
    type: "HttpData",
    path: "/some-data",
    contentType: "application/json",
    method: "GET",
  },
});
```

### Without internal context

A single connector instance can be used to call multiple connectors, just creating
different contexts and passing them to the specific call.

The connector can be instantiated directly without the builder:
```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client"

const client = new EdcConnectorClient();
```

Context objects can be created with a `createContext` call:

```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client";

const context = EdcConnectorClient.createContext({
  authorization: { "X-Api-Key": "123456" },
  addresses: {
    default: "https://edc.think-it.io/api",
    management: "https://edc.think-it.io/management",
    protocol: "https://edc.think-it.io/protocol"
  },
});
```

And the context can be passed to every call as latest argument:
```ts
const result = await client.management.assets.create(context, {
  asset: {
    properties: {
      "name": "asset name",
      "key": "any value"
    },
    dataAddress: {
      name: "An HTTP address",
      baseUrl: "https://example.com/",
      type: "HttpData",
      path: "/some-data",
      contentType: "application/json",
      method: "GET",
    },
  }
});
```

### Management API v5

Management API v5 scopes every resource to a participant context
(`/v5/participants/{participantContextId}/...`), so the participant context id has to be set together with the
version:

```ts
const client = new EdcConnectorClient.Builder()
  .authorization("Authorization", "Bearer <token>")
  .managementUrl("https://edc.think-it.io/management")
  .managementApiVersion("v5")
  .participantContextId("participant-context-id")
  .build();

await client.management.assets.queryAll(); // POST /v5/participants/participant-context-id/assets/request
```

The participant context id can also be passed with `createContext`, to address different participants with the same
client:

```ts
const context = EdcConnectorClient.createContext({
  addresses: { management: "https://edc.think-it.io/management" },
  managementApiVersion: "v5",
  participantContextId: "another-participant-context-id",
});

await client.management.assets.queryAll(undefined, context);
```

Differences from v4:

- `dataplanes.list()` uses the v5 query endpoint, and `dataplanes.queryAll(query)` is available (v5 only);
- the secrets API does not exist in v5: `secrets` calls fail when the client is configured for v5.

### Customizing the JSON-LD Context

Management request bodies include an `@context` field whose value defaults to a URL array (the management v4 context). When a connector requires a different context value, it can be overridden with `managementJsonLdContext`.

The option accepts a plain URL string, an array of URLs, or a full JSON-LD context object:

**Via the builder:**
```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client";

// string URL
const client = new EdcConnectorClient.Builder()
  .managementUrl("https://edc.think-it.io/management")
  .managementJsonLdContext("https://custom.example.com/context/v1")
  .build();

// JSON-LD context object
const client = new EdcConnectorClient.Builder()
  .managementUrl("https://edc.think-it.io/management")
  .managementJsonLdContext({ "@vocab": "https://custom.example.com/ns/" })
  .build();

// array of context URLs
const client = new EdcConnectorClient.Builder()
  .managementUrl("https://edc.think-it.io/management")
  .managementJsonLdContext(["https://ctx1.example.com", "https://ctx2.example.com"])
  .build();
```

**Via `createContext`:**
```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client";

const context = EdcConnectorClient.createContext({
  addresses: { management: "https://edc.think-it.io/management" },
  managementJsonLdContext: "https://custom.example.com/context/v1",
});
```

When `managementJsonLdContext` is set it takes precedence over the version-based default for every management request made with that client or context.

### Response bodies

Response bodies are returned as plain objects, exactly as the connector sends them: the management API v4 answers with
compacted JSON-LD that conforms to its JSON schemas, so properties are read by their compacted term:

```ts
const negotiation = await client.management.contractNegotiations.get("negotiation-id");

negotiation["@id"];               // "negotiation-id"
negotiation.state;                // "FINALIZED"
negotiation.counterPartyAddress;  // "http://provider/api/dsp/2025-1"
```

No JSON-LD processing happens on responses, so no context document is fetched to read them.

#### Expanding responses

When the expanded JSON-LD form is needed (e.g. to work with full IRIs), any response body can be expanded with
`client.expand` (or `client.expandArray` for arrays). The result is a `JsonLdObject`, that exposes helpers to read
values by namespace prefix and term name:

```ts
const negotiation = await client.management.contractNegotiations.get("negotiation-id");
const expanded = await client.expand(negotiation);

expanded["@id"];                            // "negotiation-id"
expanded.mandatoryValue("edc", "state");    // "FINALIZED"
expanded.array("edc", "callbackAddresses"); // JsonLdObject[]
```

A custom class extending `JsonLdObject` can be passed as second argument: `client.expand(body, () => new MyClass())`.

> **Note** expansion relies on [`jsonld`](https://github.com/digitalbazaar/jsonld.js), which is affected by a
> [context cache bug](https://github.com/digitalbazaar/jsonld.js/issues/537): expanding documents whose type-scoped
> contexts `@import` the same context (e.g. `ContractNegotiation` and `ContractAgreement`) in the same runtime can
> drop properties. Prefer reading the response bodies directly.

#### Migrating from 0.11.x

Response entities are now TypeScript interfaces describing the compacted JSON, instead of classes reading expanded
JSON-LD. Most of the former getters have the same name as the JSON term (`negotiation.state`, `asset.properties`,
`agreement.assetId`, ...), so they keep working.

The getters whose name differs from the JSON term are kept as deprecated accessors, and will be removed in a future
release:

| 0.11.x                 | now                              |
|------------------------|----------------------------------|
| `entity.id`            | `entity["@id"]`                  |
| `catalog.datasets`     | `catalog.dataset ?? []`          |
| `dataset.offers`       | `dataset.hasPolicy`              |
| `policy.permissions`   | `policy.permission ?? []`        |
| `policy.prohibitions`  | `policy.prohibition ?? []`       |
| `policy.obligations`   | `policy.obligation ?? []`        |

These accessors are not enumerable: they are not part of `JSON.stringify` output nor of object spreads.

Breaking changes:

- nested objects are plain objects: `asset.properties.name` instead of `asset.properties.mandatoryValue("edc", "name")`;
- the `JsonLdObject` helpers (`mandatoryValue`, `optionalValue`, `nested`, `array`, ...) are only available on the
  result of `client.expand`, which provides the previous behaviour.

### Caching JSON-LD Context Documents

When the client expands JSON-LD documents (see [Expanding responses](#expanding-responses)), it resolves any `@context`
URLs using a document loader. Context documents are fetched from the network and then kept in an in-memory cache, so each context URL is only fetched once per client instance; subsequent lookups are served from memory.

If you want to avoid the network fetch entirely (for example in offline environments, or for contexts you already have at hand), you can pre-seed the cache with the context documents. A pre-seeded context is served from memory and is never fetched over the network.

Use `.cachedJsonLdContext(url, document)` on the builder to register a context URL together with its JSON-LD context document:

```ts
import { EdcConnectorClient } from "@think-it-labs/edc-connector-client";

const myCustomContext = {
  "@context": {
    "ex": "https://example.com/ns/",
    "customProperty": "ex:customProperty"
  }
};

const client = new EdcConnectorClient.Builder()
  .authorization("X-Api-Key", "123456")
  .managementUrl("https://edc.think-it.io/management")
  .cachedJsonLdContext("https://example.com/contexts/custom.jsonld", myCustomContext)
  .build();
```

Multiple contexts can be cached by chaining the method:

```ts
const client = new EdcConnectorClient.Builder()
  .managementUrl("https://edc.think-it.io/management")
  .cachedJsonLdContext("https://example.com/contexts/v1.jsonld", contextV1)
  .cachedJsonLdContext("https://example.com/contexts/v2.jsonld", contextV2)
  .build();
```

Pre-seeded documents take precedence over any network fetch. Context URLs not found in the cache fall back to the default network loader, and their resolved documents are then cached in memory for the lifetime of the client.

### Extending the Client with Custom Controllers

The client can be extended with custom controllers using the `use` method. This feature allows you to add your own functionality while maintaining type safety through the `EdcController` base class. The extension system is designed to be middleware-like, where each controller is lazily instantiated when accessed.

Here's how to use it:

```ts
import { EdcConnectorClient, EdcController } from "@think-it-labs/edc-connector-client"

// Define your custom controller by extending EdcController
class CustomController extends EdcController {
  constructor(inner: any, context: any) {
    super(inner, context);
  }

  async customMethod() {
    // Your custom implementation
    // You have access to this.inner and this.context
  }
}

// Extend the client with your custom controller
const client = new EdcConnectorClient.Builder()
  .apiToken("123456")
  .managementUrl("https://edc.think-it.io/management")
  .use("custom", CustomController)  // Add your custom controller
  .build();

// Use your custom controller
await client.custom.customMethod();
```

The `use` method takes two parameters:
1. A string property name that will be used to access your controller
2. A class that extends `EdcController`

The `EdcController` base class provides:
- A standardized way to construct controllers
- Access to the client's `inner` functionality
- Access to the client's `context` for making API calls

TypeScript will properly type your custom controller and its methods, ensuring type safety throughout your application. You can also explicitly type your extended client:

```ts
type MyExtendedClient = EdcConnectorClientType<{
  custom: CustomController;
}>;

const client: MyExtendedClient = new EdcConnectorClient.Builder()
  .use("custom", CustomController)
  .build();
```

## Error handling

All API methods are _type, and error-safe_, which means arguments are fully typed
with [TypeScript](https://www.typescriptlang.org/), and thrown errors are always
`EdcConnectorClientError` instances. This error safety level is achieved using the
[`TypedError`](https://github.com/Think-iT-Labs/typed-error) library.

```ts

import { EdcConnectorClientError, EdcConnectorClientErrorType } from "@think-it-labs/edc-connector-client"

try {

  // perform async EdcConnectorClient actions

} catch(error) {
  if (error instanceof EdcConnectorClientError) {
    switch (error.type) {
      case EdcConnectorClientErrorType.Duplicate: {
        // handle duplicate error
      }

      // ...

      case EdcConnectorClientErrorType.Unknown:
      default: {
        // red alert: unknown behaviour
      }
    }
  }
}

```

> **Note** if you encounter an `Unknown` error you should report this behavior
> along steps to reproduce it. `Unknown` behaviors are unwanted and must be fixed asap.

## Development

`docker compose` is used to run the development environment. It runs two
connectors with capabilities described in the
[gradle configuration](connector/build.gradle.kts) file.

Please, adhere to the [CONTRIBUTING](CONTRIBUTING.md) guidelines when suggesting
changes in this repository.

### Release
The [`release`](./.github/workflows/release.yml) GitHub action workflow takes care of release.

## License

Copyright 2022-2025 Think.iT GmbH.

Licensed under the [Apache License, Version 2.0](LICENSE). Files in the project
may not be copied, modified, or distributed except according to those terms.
