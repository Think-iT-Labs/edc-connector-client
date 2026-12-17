import { JsonLdIdNode } from "./jsonld";

/**
 * A partner of a participant context (management API v5).
 */
export interface Partner extends JsonLdIdNode {
  identity: string;
  name?: string;
  properties?: Record<string, any>;
  groupIds?: string[];
}

export interface PartnerInput {
  "@type": "Partner";
  "@id"?: string;
  identity: string;
  name?: string;
  properties?: Record<string, any>;
  groupIds?: string[];
}
