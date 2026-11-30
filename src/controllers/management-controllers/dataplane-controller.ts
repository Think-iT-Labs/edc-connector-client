import { DEFAULT_QUERY_SPEC } from "../../constants";
import { EdcConnectorClientContext } from "../../context";
import {
  Dataplane,
  DataplaneRegistrationInput,
  QuerySpec,
} from "../../entities";
import { Inner } from "../../inner";
import { ManagementBaseController } from "./management-base-controller";

export class DataplaneController extends ManagementBaseController {
  constructor(inner: Inner, context?: EdcConnectorClientContext) {
    super("dataplanes", inner, context);
  }

  /**
   * Lists the registered data plane instances.
   *
   * On management API v5 the instances are listed through the query endpoint
   * (`POST /v5/participants/{participantContextId}/dataplanes/request`) with
   * the default query spec.
   */
  async list(context?: EdcConnectorClientContext): Promise<Dataplane[]> {
    const actualContext = this.management.getActualContext(context);

    if (this.management.isParticipantScoped(actualContext)) {
      return this.queryAll(DEFAULT_QUERY_SPEC, actualContext);
    }

    return this.fetch<Dataplane[]>(actualContext.management, {
      path: this.management.getBasePath(actualContext),
      method: "GET",
      authorization: actualContext.authorization,
    });
  }

  /**
   * Queries the registered data plane instances
   * (`POST /{version}/participants/{participantContextId}/dataplanes/request`).
   *
   * Only available since management API v5.
   */
  async queryAll(
    query: QuerySpec = DEFAULT_QUERY_SPEC,
    context?: EdcConnectorClientContext,
  ): Promise<Dataplane[]> {
    const actualContext = this.management.getActualContext(context);

    if (!this.management.isParticipantScoped(actualContext)) {
      throw new Error(
        `querying data planes is not supported by management API ${actualContext.managementApiVersion}, use 'list' instead`,
      );
    }

    return this.fetch<Dataplane[]>(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/request`,
      method: "POST",
      authorization: actualContext.authorization,
      body: {
        ...query,
        "@context": this.management.getContextUrl(actualContext),
      },
    });
  }

  /**
   * Registers (or updates) a data plane instance through the V4 Data Plane
   * Signaling registration endpoint (`PUT /{version}/dataplanes`).
   */
  async register(
    input: DataplaneRegistrationInput,
    context?: EdcConnectorClientContext,
  ): Promise<void> {
    const actualContext = this.management.getActualContext(context);

    return this.fetch(actualContext.management, {
      path: this.management.getBasePath(actualContext),
      method: "PUT",
      authorization: actualContext.authorization,
      body: input,
    });
  }

  /**
   * Deletes (unregisters) a data plane instance through the V4 Data Plane
   * Signaling registration endpoint (`DELETE /{version}/dataplanes/{id}`).
   */
  async delete(id: string, context?: EdcConnectorClientContext): Promise<void> {
    const actualContext = this.management.getActualContext(context);

    return this.fetch(actualContext.management, {
      path: `${this.management.getBasePath(actualContext)}/${id}`,
      method: "DELETE",
      authorization: actualContext.authorization,
    });
  }
}
