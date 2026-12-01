import { DEFAULT_QUERY_SPEC } from "../../constants";
import { EdcConnectorClientContext } from "../../context";
import { IdResponse, Partner, PartnerInput, QuerySpec } from "../../entities";
import { Inner } from "../../inner";
import { ManagementBaseController } from "./management-base-controller";

/**
 * Partners management API
 * (`/{version}/participants/{participantContextId}/partners`).
 *
 * Only available since management API v5.
 */
export class PartnerController extends ManagementBaseController {
  constructor(inner: Inner, context?: EdcConnectorClientContext) {
    super("partners", inner, context);
  }

  async create(
    input: PartnerInput,
    context?: EdcConnectorClientContext,
  ): Promise<IdResponse> {
    const actualContext = this.getPartnersContext(context);

    return this.fetch<IdResponse>(actualContext.management, {
      path: this.management.getBasePath(actualContext),
      method: "POST",
      authorization: actualContext.authorization,
      body: {
        ...input,
        "@context": this.management.getContextUrl(actualContext),
      },
    });
  }

  async get(
    partnerId: string,
    context?: EdcConnectorClientContext,
  ): Promise<Partner> {
    const actualContext = this.getPartnersContext(context);

    return this.fetch<Partner>(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${partnerId}`,
      method: "GET",
      authorization: actualContext.authorization,
    });
  }

  async update(
    partnerId: string,
    input: PartnerInput,
    context?: EdcConnectorClientContext,
  ): Promise<void> {
    const actualContext = this.getPartnersContext(context);

    return this.fetch(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${partnerId}`,
      method: "PUT",
      authorization: actualContext.authorization,
      body: {
        ...input,
        "@context": this.management.getContextUrl(actualContext),
      },
    });
  }

  async delete(
    partnerId: string,
    context?: EdcConnectorClientContext,
  ): Promise<void> {
    const actualContext = this.getPartnersContext(context);

    return this.fetch(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${partnerId}`,
      method: "DELETE",
      authorization: actualContext.authorization,
    });
  }

  async queryAll(
    query: QuerySpec = DEFAULT_QUERY_SPEC,
    context?: EdcConnectorClientContext,
  ): Promise<Partner[]> {
    const actualContext = this.getPartnersContext(context);

    return this.fetch<Partner[]>(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/request`,
      method: "POST",
      authorization: actualContext.authorization,
      body: {
        ...query,
        "@context": this.management.getContextUrl(actualContext),
      },
    });
  }

  private getPartnersContext(
    context?: EdcConnectorClientContext,
  ): EdcConnectorClientContext {
    const actualContext = this.management.getActualContext(context);
    if (!this.management.isParticipantScoped(actualContext)) {
      throw new Error(
        `the partners API is not available in management API ${actualContext.managementApiVersion}`,
      );
    }
    return actualContext;
  }
}
