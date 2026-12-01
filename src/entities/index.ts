import { CriterionInput } from "./criterion";

export * from "./addresses";
export * from "./asset";
export * from "./callback-address";
export * from "./catalog";
export * from "./context";
export * from "./contract-agreement";
export * from "./contract-definition";
export * from "./contract-negotiation";
export * from "./criterion";
export * from "./data-address";
export * from "./dataplane";
export * from "./health";
export * from "./id-response";
export * from "./jsonld";
export { JsonLdService } from "../json-ld-service";
export * from "./partner";
export * from "./policy-definition";
export * from "./policy-evaluation-plan";
export * from "./policy";
export * from "./secret";
export * from "./transfer-process";

export const EDC_NAMESPACE = "edc";

export interface ApiErrorDetail {
  invalidValue?: string;
  message?: string;
  path?: string;
  type?: string;
}

export interface QuerySpec {
  "@type": "QuerySpec";
  filterExpression?: CriterionInput[];
  limit?: number;
  offset?: number;
  sortField?: string;
  sortOrder?: "ASC" | "DESC";
}

export const DEFAULT_MANAGEMENT_API_VERSION = "v4";
export const DEFAULT_IDENTITY_API_VERSION = "v1";
export const DEFAULT_PROTOCOL = "dataspace-protocol-http:2025-1";
