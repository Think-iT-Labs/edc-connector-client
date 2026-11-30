import { EdcConnectorClientContext } from "../../context";
import { MANAGEMENT_V2_CONTEXT } from "../../entities";
import { withLegacyAccessors } from "../../entities/jsonld/legacy-accessors";
import { Inner, InnerRequest } from "../../inner";

/**
 * First management API version whose resources are scoped to a participant
 * context (`/v5/participants/{participantContextId}/...`).
 */
const PARTICIPANT_SCOPED_MANAGEMENT_API_VERSION = 5;

/**
 * Tells whether the given management API version (e.g. `"v5"`) scopes its
 * resources to a participant context.
 */
export function isParticipantScopedManagementApi(
  managementApiVersion: string,
): boolean {
  const match = /^v(\d+)/.exec(managementApiVersion);
  return (
    match !== null &&
    Number(match[1]) >= PARTICIPANT_SCOPED_MANAGEMENT_API_VERSION
  );
}

class ManagementRequestHelper {
  constructor(
    private readonly resourcePath: string,
    private readonly defaultContext?: EdcConnectorClientContext,
  ) {}

  getBasePath({
    managementApiVersion,
    participantContextId,
  }: EdcConnectorClientContext): string {
    if (!isParticipantScopedManagementApi(managementApiVersion)) {
      return `/${managementApiVersion}/${this.resourcePath}`;
    }

    if (!participantContextId) {
      throw new Error(
        `'participantContextId' has not been set on the client, but it is required by management API ${managementApiVersion}`,
      );
    }

    return `/${managementApiVersion}/participants/${encodeURIComponent(participantContextId)}/${this.resourcePath}`;
  }

  isParticipantScoped({
    managementApiVersion,
  }: EdcConnectorClientContext): boolean {
    return isParticipantScopedManagementApi(managementApiVersion);
  }

  getActualContext(
    context?: EdcConnectorClientContext,
  ): EdcConnectorClientContext {
    const actualContext = context || this.defaultContext;
    if (!actualContext) {
      throw new Error("No context available for request");
    }
    return actualContext;
  }

  getContextUrl({ managementJsonLdContext }: EdcConnectorClientContext) {
    if (managementJsonLdContext !== undefined) {
      return managementJsonLdContext;
    }

    return [MANAGEMENT_V2_CONTEXT];
  }
}

export abstract class ManagementBaseController {
  protected inner: Inner;
  protected context?: EdcConnectorClientContext;
  protected management: ManagementRequestHelper;

  constructor(
    resourcePath: string,
    inner: Inner,
    context?: EdcConnectorClientContext,
  ) {
    this.inner = inner;
    this.context = context;
    this.management = new ManagementRequestHelper(resourcePath, context);
  }

  /**
   * Performs a request, returning the response body as sent by the connector,
   * with the accessors kept for compatibility with 0.11.x.
   */
  protected async fetch<T>(
    baseUrl: string,
    innerRequest: InnerRequest,
  ): Promise<T> {
    return withLegacyAccessors(
      await this.inner.request<T>(baseUrl, innerRequest),
    );
  }
}
