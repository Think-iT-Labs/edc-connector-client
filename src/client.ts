import { Class } from "type-fest";
import { version } from "../package.json";
import { EdcConnectorClientContext, ManagementJsonLdContext } from "./context";
import { ObservabilityController } from "./controllers";
import { PresentationController } from "./controllers/presentation-controller";
import { EdcController } from "./edc-controller";
import { Addresses, JsonLdObject, JsonLdService } from "./entities";
import { IdentityController } from "./facades/identity";
import { ManagementController } from "./facades/management";
import { Inner } from "./inner";

export type EdcConnectorClientType<T extends Record<string, EdcController>> =
  EdcConnectorClient & T;

export type ContextInput = {
  token?: string;
  addresses: Addresses;
  managementApiVersion?: string;
  identityApiVersion?: string;
  authorization?: Record<string, string> | undefined;
  managementJsonLdContext?: ManagementJsonLdContext;
  cachedJsonLdContexts?: Record<string, object>;
  participantContextId?: string;
};

const apiTokenSymbol = Symbol("[#apiToken]");
const addressesSymbol = Symbol("[#addressesToken]");
const innerSymbol = Symbol("[#innerToken]");
const managementApiVersionSymbol = Symbol("[#managementApiVersion]");
const identityApiVersionSymbol = Symbol("[#identityApiVersion]");
const authorization = Symbol("[#authorization]");
const managementJsonLdContextSymbol = Symbol("[#managementJsonLdContext]");
const cachedJsonLdContextsSymbol = Symbol("[#cachedJsonLdContexts]");
const participantContextIdSymbol = Symbol("[#participantContextId]");

class Builder<T extends Record<string, EdcController> = {}> {
  #instance = new EdcConnectorClient();
  [apiTokenSymbol]?: string;
  [addressesSymbol]: Addresses = {};
  [managementApiVersionSymbol]?: string;
  [identityApiVersionSymbol]?: string;
  [authorization]?: Record<string, string>;
  [managementJsonLdContextSymbol]?: ManagementJsonLdContext;
  [cachedJsonLdContextsSymbol]: Record<string, object> = {};
  [participantContextIdSymbol]?: string;

  /**
   * @deprecated use authorization instead
   */
  apiToken(apiToken: string): this {
    this.authorization("X-Api-Key", apiToken);
    return this;
  }

  authorization(key: string, value: string): this {
    this[authorization] = { [key]: value };
    return this;
  }

  managementUrl(managementUrl: string): this {
    this[addressesSymbol].management = managementUrl;
    return this;
  }

  identityUrl(identityUrl: string): this {
    this[addressesSymbol].identity = identityUrl;
    return this;
  }

  presentationUrl(presentationUrl: string): this {
    this[addressesSymbol].presentation = presentationUrl;
    return this;
  }

  defaultUrl(defaultUrl: string): this {
    this[addressesSymbol].default = defaultUrl;
    return this;
  }

  managementApiVersion(version: string): this {
    this[managementApiVersionSymbol] = version;
    return this;
  }

  identityApiVersion(version: string): this {
    this[identityApiVersionSymbol] = version;
    return this;
  }

  /**
   * Sets the participant context the management API calls are scoped to.
   * Required by management API v5, where every resource lives under
   * `/v5/participants/{participantContextId}`.
   */
  participantContextId(participantContextId: string): this {
    this[participantContextIdSymbol] = participantContextId;
    return this;
  }

  managementJsonLdContext(contextUrl: ManagementJsonLdContext): this {
    this[managementJsonLdContextSymbol] = contextUrl;
    return this;
  }

  cachedJsonLdContext(url: string, context: object): this {
    this[cachedJsonLdContextsSymbol] = {
      ...this[cachedJsonLdContextsSymbol],
      [url]: context,
    };
    return this;
  }

  use<K extends string, C extends EdcController>(
    key: K,
    Controller: Class<C>,
  ): Builder<T & Record<K, C>> {
    Object.defineProperty(this.#instance, key, {
      get() {
        return new Controller(this[innerSymbol], this.context);
      },
      enumerable: true,
      configurable: false,
    });

    // SAFETY: we use `Object.defineProperty` above to extend the `EdcConnectorClient` instance.
    return this as any;
  }

  build(): EdcConnectorClientType<T> {
    this.#instance.context = EdcConnectorClient.createContext({
      token: this[apiTokenSymbol],
      authorization: this[authorization],
      addresses: this[addressesSymbol],
      managementApiVersion: this[managementApiVersionSymbol],
      identityApiVersion: this[identityApiVersionSymbol],
      managementJsonLdContext: this[managementJsonLdContextSymbol],
      cachedJsonLdContexts: this[cachedJsonLdContextsSymbol],
      participantContextId: this[participantContextIdSymbol],
    });

    return this.#instance as EdcConnectorClient & T;
  }
}

export class EdcConnectorClient {
  [innerSymbol] = new Inner();
  context: EdcConnectorClientContext;
  #jsonLdService?: JsonLdService;
  #jsonLdServiceContexts?: Record<string, object>;

  constructor(input: ContextInput = { addresses: {} }) {
    this.context = EdcConnectorClient.createContext(input);
  }

  get management() {
    return new ManagementController(this[innerSymbol], this.context);
  }

  /**
   * Expands a JSON-LD document (e.g. a response body returned by any of the
   * management API calls) and wraps the first expanded node into the instance
   * created by `newInstance` (a `JsonLdObject` by default).
   *
   * Context URLs are resolved through the client's document loader, so
   * contexts registered with `cachedJsonLdContext` are served from memory.
   */
  async expand<T extends object = JsonLdObject>(
    body: unknown,
    newInstance?: () => T,
  ): Promise<T> {
    return this.#getJsonLdService().expand(body, newInstance);
  }

  /**
   * Same as `expand`, but returns every expanded node, e.g. for the response
   * body of a `queryAll` call.
   */
  async expandArray<T extends object = JsonLdObject>(
    body: unknown,
    newInstance?: () => T,
  ): Promise<T[]> {
    return this.#getJsonLdService().expandArray(body, newInstance);
  }

  #getJsonLdService(): JsonLdService {
    const cachedJsonLdContexts = this.context.cachedJsonLdContexts;
    if (
      !this.#jsonLdService ||
      this.#jsonLdServiceContexts !== cachedJsonLdContexts
    ) {
      this.#jsonLdService = new JsonLdService(cachedJsonLdContexts);
      this.#jsonLdServiceContexts = cachedJsonLdContexts;
    }
    return this.#jsonLdService;
  }

  get identity() {
    return new IdentityController(this[innerSymbol], this.context);
  }

  get presentation() {
    return new PresentationController(this[innerSymbol], this.context);
  }

  get observability() {
    return new ObservabilityController(this[innerSymbol], this.context);
  }

  get addresses(): Addresses {
    return this.context.addresses;
  }

  static createContext(
    {
      addresses,
      managementApiVersion,
      identityApiVersion,
      authorization,
      managementJsonLdContext,
      cachedJsonLdContexts,
      participantContextId,
    }: ContextInput = {
      addresses: {},
    },
  ): EdcConnectorClientContext {
    return new EdcConnectorClientContext(
      addresses,
      managementApiVersion,
      identityApiVersion,
      authorization,
      managementJsonLdContext,
      cachedJsonLdContexts,
      participantContextId,
    );
  }

  static version(): string {
    return version;
  }

  static Builder = Builder;
}
