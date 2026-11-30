import {
  Addresses,
  DEFAULT_IDENTITY_API_VERSION,
  DEFAULT_MANAGEMENT_API_VERSION,
} from "./entities";

export type ManagementJsonLdContext =
  string | string[] | Record<string, unknown>;

export class EdcConnectorClientContext implements Addresses {
  #authorization: Record<string, string> | undefined;
  #addresses: Addresses;
  #managementApiVersion: string;
  #identityApiVersion: string;
  #managementJsonLdContext: ManagementJsonLdContext | undefined;
  #cachedJsonLdContexts: Record<string, object>;
  #participantContextId: string | undefined;

  constructor(
    addresses: Addresses,
    managementApiVersion = DEFAULT_MANAGEMENT_API_VERSION,
    identityApiVersion = DEFAULT_IDENTITY_API_VERSION,
    authorization?: Record<string, string>,
    managementJsonLdContext?: ManagementJsonLdContext,
    cachedJsonLdContexts: Record<string, object> = {},
    participantContextId?: string,
  ) {
    this.#authorization = authorization;
    this.#addresses = addresses;
    this.#managementApiVersion = managementApiVersion;
    this.#identityApiVersion = identityApiVersion;
    this.#managementJsonLdContext = managementJsonLdContext;
    this.#cachedJsonLdContexts = cachedJsonLdContexts;
    this.#participantContextId = participantContextId;
  }

  get default(): string {
    return this.getOrError(this.#addresses.default, "default address");
  }

  get identity(): string {
    return this.getOrError(this.#addresses.identity, "identity address");
  }

  get presentation(): string {
    return this.getOrError(
      this.#addresses.presentation,
      "presentation address",
    );
  }

  get management(): string {
    return this.getOrError(this.#addresses.management, "management address");
  }

  get authorization(): Record<string, string> | undefined {
    return this.#authorization;
  }

  get managementApiVersion(): string {
    return this.#managementApiVersion;
  }

  get identityApiVersion(): string {
    return this.#identityApiVersion;
  }

  get managementJsonLdContext(): ManagementJsonLdContext | undefined {
    return this.#managementJsonLdContext;
  }

  get cachedJsonLdContexts(): Record<string, object> {
    return this.#cachedJsonLdContexts;
  }

  /**
   * The participant context the management API v5 (and later) calls are
   * scoped to (`/v5/participants/{participantContextId}/...`).
   */
  get participantContextId(): string | undefined {
    return this.#participantContextId;
  }

  get addresses() {
    return { ...this.#addresses };
  }

  private getOrError(
    property: string | undefined,
    propertyName: string,
  ): string {
    if (property) {
      return property!;
    } else {
      throw new Error(`'${propertyName}' has not been set on the client`);
    }
  }
}
