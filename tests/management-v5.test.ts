import nock from "nock";
import { EdcConnectorClient, MANAGEMENT_V2_CONTEXT } from "../src";

describe("management API v5", () => {
  const connector = "http://connector.test";
  const participantContextId = "participant-1";
  const base = `/management/v5/participants/${participantContextId}`;

  const v5Client = () =>
    new EdcConnectorClient.Builder()
      .apiToken("123456")
      .managementUrl(`${connector}/management`)
      .managementApiVersion("v5")
      .participantContextId(participantContextId)
      .build();

  beforeEach(() => {
    if (!nock.isActive()) {
      nock.activate();
    }
    nock.disableNetConnect();
  });

  afterEach(() => {
    nock.cleanAll();
    nock.enableNetConnect();
    nock.restore();
  });

  type Method = "get" | "post" | "put" | "delete";
  type Case = [
    string,
    Method,
    string,
    (management: EdcConnectorClient["management"]) => Promise<unknown>,
  ];

  const anyInput = {} as any;

  const cases: Case[] = [
    ["assets.create", "post", "/assets", (m) => m.assets.create(anyInput)],
    ["assets.get", "get", "/assets/a1", (m) => m.assets.get("a1")],
    ["assets.update", "put", "/assets", (m) => m.assets.update(anyInput)],
    ["assets.delete", "delete", "/assets/a1", (m) => m.assets.delete("a1")],
    ["assets.queryAll", "post", "/assets/request", (m) => m.assets.queryAll()],
    [
      "catalog.request",
      "post",
      "/catalog/request",
      (m) => m.catalog.request(anyInput),
    ],
    [
      "catalog.requestDataset",
      "post",
      "/catalog/dataset/request",
      (m) => m.catalog.requestDataset(anyInput),
    ],
    [
      "catalogs.queryAll",
      "post",
      "/catalogs/request",
      (m) => m.catalogs.queryAll(),
    ],
    [
      "contractAgreements.queryAll",
      "post",
      "/contractagreements/request",
      (m) => m.contractAgreements.queryAll(),
    ],
    [
      "contractAgreements.get",
      "get",
      "/contractagreements/ca1",
      (m) => m.contractAgreements.get("ca1"),
    ],
    [
      "contractAgreements.getNegotiation",
      "get",
      "/contractagreements/ca1/negotiation",
      (m) => m.contractAgreements.getNegotiation("ca1"),
    ],
    [
      "contractAgreements.retire",
      "post",
      "/contractagreements/ca1/retire",
      (m) => m.contractAgreements.retire("ca1", "reason"),
    ],
    [
      "contractAgreements.unretire",
      "post",
      "/contractagreements/ca1/unretire",
      (m) => m.contractAgreements.unretire("ca1"),
    ],
    [
      "contractDefinitions.create",
      "post",
      "/contractdefinitions",
      (m) => m.contractDefinitions.create(anyInput),
    ],
    [
      "contractDefinitions.get",
      "get",
      "/contractdefinitions/cd1",
      (m) => m.contractDefinitions.get("cd1"),
    ],
    [
      "contractDefinitions.update",
      "put",
      "/contractdefinitions",
      (m) => m.contractDefinitions.update(anyInput),
    ],
    [
      "contractDefinitions.delete",
      "delete",
      "/contractdefinitions/cd1",
      (m) => m.contractDefinitions.delete("cd1"),
    ],
    [
      "contractDefinitions.queryAll",
      "post",
      "/contractdefinitions/request",
      (m) => m.contractDefinitions.queryAll(),
    ],
    [
      "contractNegotiations.initiate",
      "post",
      "/contractnegotiations",
      (m) => m.contractNegotiations.initiate(anyInput),
    ],
    [
      "contractNegotiations.queryAll",
      "post",
      "/contractnegotiations/request",
      (m) => m.contractNegotiations.queryAll(),
    ],
    [
      "contractNegotiations.get",
      "get",
      "/contractnegotiations/cn1",
      (m) => m.contractNegotiations.get("cn1"),
    ],
    [
      "contractNegotiations.getState",
      "get",
      "/contractnegotiations/cn1/state",
      (m) => m.contractNegotiations.getState("cn1"),
    ],
    [
      "contractNegotiations.getAgreement",
      "get",
      "/contractnegotiations/cn1/agreement",
      (m) => m.contractNegotiations.getAgreement("cn1"),
    ],
    [
      "contractNegotiations.terminate",
      "post",
      "/contractnegotiations/cn1/terminate",
      (m) => m.contractNegotiations.terminate("cn1", "reason"),
    ],
    [
      "contractNegotiations.approve",
      "post",
      "/contractnegotiations/cn1/approve",
      (m) => m.contractNegotiations.approve("cn1"),
    ],
    [
      "contractNegotiations.reject",
      "post",
      "/contractnegotiations/cn1/reject",
      (m) => m.contractNegotiations.reject("cn1"),
    ],
    [
      "contractNegotiations.delete",
      "delete",
      "/contractnegotiations/cn1",
      (m) => m.contractNegotiations.delete("cn1"),
    ],
    [
      "dataplanes.list",
      "post",
      "/dataplanes/request",
      (m) => m.dataplanes.list(),
    ],
    [
      "dataplanes.queryAll",
      "post",
      "/dataplanes/request",
      (m) => m.dataplanes.queryAll(),
    ],
    [
      "dataplanes.register",
      "put",
      "/dataplanes",
      (m) => m.dataplanes.register(anyInput),
    ],
    [
      "dataplanes.delete",
      "delete",
      "/dataplanes/dp1",
      (m) => m.dataplanes.delete("dp1"),
    ],
    [
      "partners.create",
      "post",
      "/partners",
      (m) => m.partners.create(anyInput),
    ],
    [
      "partners.queryAll",
      "post",
      "/partners/request",
      (m) => m.partners.queryAll(),
    ],
    ["partners.get", "get", "/partners/p1", (m) => m.partners.get("p1")],
    [
      "partners.update",
      "put",
      "/partners/p1",
      (m) => m.partners.update("p1", anyInput),
    ],
    [
      "partners.delete",
      "delete",
      "/partners/p1",
      (m) => m.partners.delete("p1"),
    ],
    [
      "policyDefinitions.create",
      "post",
      "/policydefinitions",
      (m) => m.policyDefinitions.create(anyInput),
    ],
    [
      "policyDefinitions.update",
      "put",
      "/policydefinitions/pd1",
      (m) => m.policyDefinitions.update("pd1", anyInput),
    ],
    [
      "policyDefinitions.delete",
      "delete",
      "/policydefinitions/pd1",
      (m) => m.policyDefinitions.delete("pd1"),
    ],
    [
      "policyDefinitions.get",
      "get",
      "/policydefinitions/pd1",
      (m) => m.policyDefinitions.get("pd1"),
    ],
    [
      "policyDefinitions.queryAll",
      "post",
      "/policydefinitions/request",
      (m) => m.policyDefinitions.queryAll(),
    ],
    [
      "policyDefinitions.validate",
      "post",
      "/policydefinitions/pd1/validate",
      (m) => m.policyDefinitions.validate("pd1"),
    ],
    [
      "policyDefinitions.evaluationPlan",
      "post",
      "/policydefinitions/pd1/evaluationplan",
      (m) => m.policyDefinitions.evaluationPlan("pd1", anyInput),
    ],
    [
      "transferProcesses.initiate",
      "post",
      "/transferprocesses",
      (m) => m.transferProcesses.initiate(anyInput),
    ],
    [
      "transferProcesses.get",
      "get",
      "/transferprocesses/tp1",
      (m) => m.transferProcesses.get("tp1"),
    ],
    [
      "transferProcesses.queryAll",
      "post",
      "/transferprocesses/request",
      (m) => m.transferProcesses.queryAll(),
    ],
    [
      "transferProcesses.getState",
      "get",
      "/transferprocesses/tp1/state",
      (m) => m.transferProcesses.getState("tp1"),
    ],
    [
      "transferProcesses.terminate",
      "post",
      "/transferprocesses/tp1/terminate",
      (m) => m.transferProcesses.terminate("tp1", "reason"),
    ],
    [
      "transferProcesses.suspend",
      "post",
      "/transferprocesses/tp1/suspend",
      (m) => m.transferProcesses.suspend("tp1", "reason"),
    ],
    [
      "transferProcesses.resume",
      "post",
      "/transferprocesses/tp1/resume",
      (m) => m.transferProcesses.resume("tp1"),
    ],
  ];

  it.each(cases)(
    "%s calls %s on the participant scoped path %s",
    async (_name, method, path, call) => {
      const scope = nock(connector)
        [method](`${base}${path}`)
        .matchHeader("X-Api-Key", "123456")
        .reply(200, {});

      await call(v5Client().management);

      expect(scope.isDone()).toBe(true);
    },
  );

  it("sends the management JSON-LD context in request bodies", async () => {
    let requestBody: any;
    nock(connector)
      .post(`${base}/dataplanes/request`, (body) => {
        requestBody = body;
        return true;
      })
      .reply(200, []);

    await v5Client().management.dataplanes.queryAll({
      "@type": "QuerySpec",
      limit: 5,
    });

    expect(requestBody).toStrictEqual({
      "@context": [MANAGEMENT_V2_CONTEXT],
      "@type": "QuerySpec",
      limit: 5,
    });
  });

  it("encodes the participant context id in the path", async () => {
    const scope = nock(connector)
      .get("/management/v5/participants/did%3Aweb%3Aexample.com/assets/a1")
      .reply(200, {});

    const client = new EdcConnectorClient.Builder()
      .managementUrl(`${connector}/management`)
      .managementApiVersion("v5")
      .participantContextId("did:web:example.com")
      .build();

    await client.management.assets.get("a1");

    expect(scope.isDone()).toBe(true);
  });

  it("uses the participant context id of the context passed to the call", async () => {
    const scope = nock(connector)
      .get("/management/v5/participants/other/assets/a1")
      .reply(200, {});

    const client = new EdcConnectorClient();
    const context = EdcConnectorClient.createContext({
      addresses: { management: `${connector}/management` },
      managementApiVersion: "v5",
      participantContextId: "other",
    });

    await client.management.assets.get("a1", context);

    expect(scope.isDone()).toBe(true);
  });

  it("fails when the participant context id is not set", async () => {
    const client = new EdcConnectorClient.Builder()
      .managementUrl(`${connector}/management`)
      .managementApiVersion("v5")
      .build();

    await expect(client.management.assets.get("a1")).rejects.toThrow(
      "'participantContextId' has not been set on the client",
    );
  });

  it("fails on the secrets API, that is not available on v5", async () => {
    await expect(v5Client().management.secrets.get("s1")).rejects.toThrow(
      "the secrets API is not available in management API v5",
    );
  });

  it("sends the partner with the management JSON-LD context", async () => {
    let requestBody: any;
    nock(connector)
      .put(`${base}/partners/p1`, (body) => {
        requestBody = body;
        return true;
      })
      .reply(204);

    await v5Client().management.partners.update("p1", {
      "@type": "Partner",
      "@id": "p1",
      identity: "did:web:partner",
      name: "Partner",
      properties: { businessId: "BID-0001" },
      groupIds: ["g1"],
    });

    expect(requestBody).toStrictEqual({
      "@context": [MANAGEMENT_V2_CONTEXT],
      "@type": "Partner",
      "@id": "p1",
      identity: "did:web:partner",
      name: "Partner",
      properties: { businessId: "BID-0001" },
      groupIds: ["g1"],
    });
  });

  describe("v4", () => {
    const v4Client = () =>
      new EdcConnectorClient.Builder()
        .managementUrl(`${connector}/management`)
        .participantContextId(participantContextId)
        .build();

    it("ignores the participant context id", async () => {
      const scope = nock(connector)
        .get("/management/v4/assets/a1")
        .reply(200, {});

      await v4Client().management.assets.get("a1");

      expect(scope.isDone()).toBe(true);
    });

    it("lists data planes through GET", async () => {
      const scope = nock(connector)
        .get("/management/v4/dataplanes")
        .reply(200, []);

      await v4Client().management.dataplanes.list();

      expect(scope.isDone()).toBe(true);
    });

    it("does not support the partners API", async () => {
      await expect(v4Client().management.partners.get("p1")).rejects.toThrow(
        "the partners API is not available in management API v4",
      );
    });

    it("does not support querying data planes", async () => {
      await expect(v4Client().management.dataplanes.queryAll()).rejects.toThrow(
        "querying data planes is not supported",
      );
    });
  });
});
