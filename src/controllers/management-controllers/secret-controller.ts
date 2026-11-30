import { EdcConnectorClientContext } from "../../context";
import { IdResponse, Secret } from "../../entities";
import { Inner } from "../../inner";
import { ManagementBaseController } from "./management-base-controller";

/**
 * Secrets management API. Not available in management API v5, where secrets
 * are not exposed through the management API.
 */
export class SecretController extends ManagementBaseController {
  constructor(inner: Inner, context?: EdcConnectorClientContext) {
    super("secrets", inner, context);
  }

  private getSecretsContext(
    context?: EdcConnectorClientContext,
  ): EdcConnectorClientContext {
    const actualContext = this.management.getActualContext(context);
    if (this.management.isParticipantScoped(actualContext)) {
      throw new Error(
        `the secrets API is not available in management API ${actualContext.managementApiVersion}`,
      );
    }
    return actualContext;
  }

  async create(
    input: Secret,
    context?: EdcConnectorClientContext,
  ): Promise<IdResponse> {
    const actualContext = this.getSecretsContext(context);

    const body = this.buildBody(input, actualContext);

    return this.fetch<IdResponse>(actualContext.management, {
      path: this.management.getBasePath(actualContext),
      method: "POST",
      authorization: actualContext.authorization,
      body,
    });
  }

  async get(id: string, context?: EdcConnectorClientContext): Promise<Secret> {
    const actualContext = this.getSecretsContext(context);

    return this.fetch<Secret>(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${id}`,
      method: "GET",
      authorization: actualContext.authorization,
    });
  }

  async update(
    input: Secret,
    context?: EdcConnectorClientContext,
  ): Promise<void> {
    const actualContext = this.getSecretsContext(context);

    const body = this.buildBody(input, actualContext);

    return this.fetch(actualContext.management, {
      path: this.management.getBasePath(actualContext),
      method: "PUT",
      authorization: actualContext.authorization,
      body,
    });
  }

  private buildBody(input: Secret, context: EdcConnectorClientContext): object {
    return {
      ...input,
      "@context": this.management.getContextUrl(context),
      "@type": "Secret",
    };
  }

  async delete(id: string, context?: EdcConnectorClientContext): Promise<void> {
    const actualContext = this.getSecretsContext(context);

    return this.fetch(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${id}`,
      method: "DELETE",
      authorization: actualContext.authorization,
    });
  }
}
