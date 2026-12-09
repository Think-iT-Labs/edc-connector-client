export interface DIDDocument {
  "@context": {
    [key: string]: unknown;
  }[];

  authentication: string[];
  id: string;
  service: DIDService[];
  verificationMethod: {
    controller: string;
    id: string;
    publicKeyJwk: {
      [key: string]: unknown;
    };
    publicKeyMultibase: string;
    type: string;
  }[];
}

/**
 * A service entry of a DID document. As DID Core allows, `type` is a string or
 * a set of strings, and `serviceEndpoint` a string, a map, or a set of strings
 * and maps.
 */
export interface DIDService {
  id: string;
  serviceEndpoint:
    string | Record<string, unknown> | (string | Record<string, unknown>)[];
  type: string | string[];
}
