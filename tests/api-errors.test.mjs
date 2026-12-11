import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import JustLendAPI, { NETWORK_CONFIGS, resolveNetworkConfig } from "../scripts/justlend_api.mjs";
import { classifyToolError, createToolError, createToolSuccess } from "../scripts/mcp_contract.mjs";
import { MCP_TOOLS } from "../scripts/mcp_tools.mjs";

const padWord = (n) => BigInt(n).toString(16).padStart(64, "0");

test("API failures reject so the MCP layer can classify them", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("fetch failed");
  };

  try {
    const api = new JustLendAPI();
    await assert.rejects(api.getAllMarkets(), /fetch failed/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("JL-047: NETWORK switches RPC fullHost, contracts, shortcut markets, and API host between mainnet and nile", async () => {
  const originalNetwork = process.env.NETWORK;
  const originalApiHost = process.env.JUSTLEND_API_HOST;
  const originalFetch = globalThis.fetch;
  const fetchedUrls = [];
  const calledContracts = [];

  globalThis.fetch = async (url) => {
    fetchedUrls.push(String(url));
    return {
      ok: true,
      status: 200,
      async json() {
        return { code: 0, data: { jtokenList: [] } };
      },
    };
  };

  const makeMockTronWeb = () => ({
    trx: {
      async getBalance() {
        return 1_500_000;
      },
    },
    transactionBuilder: {
      async triggerConstantContract(contractAddress, selector) {
        calledContracts.push({ contractAddress, selector });
        if (selector === "getAccountLiquidity(address)") {
          return {
            result: { result: true },
            constant_result: [padWord(0) + padWord(100n * 10n ** 18n) + padWord(0)],
          };
        }
        return {
          result: { result: true },
          constant_result: [padWord(25_000_000n)],
        };
      },
    },
  });

  try {
    delete process.env.JUSTLEND_API_HOST;
    process.env.NETWORK = "mainnet";
    const mainnetApi = new JustLendAPI({ tronWeb: makeMockTronWeb() });
    assert.equal(mainnetApi.network, "mainnet");
    assert.equal(mainnetApi.fullHost, "https://api.trongrid.io");
    assert.equal(mainnetApi.apiHost, "https://labc.ablesdxd.link");
    assert.equal(mainnetApi.contracts.COMPTROLLER, NETWORK_CONFIGS.mainnet.contracts.COMPTROLLER);
    await mainnetApi.getAllMarkets();
    await mainnetApi.getAccountSummary("TTestMainnetAddress1111111111111111");
    await mainnetApi.getTokenBalance("TTestMainnetAddress1111111111111111", "USDT");

    process.env.NETWORK = "nile";
    const nileApi = new JustLendAPI({ tronWeb: makeMockTronWeb() });
    assert.equal(nileApi.network, "nile");
    assert.equal(nileApi.fullHost, "https://nile.trongrid.io");
    assert.equal(nileApi.apiHost, "https://nileapi.justlend.org");
    assert.equal(nileApi.contracts.COMPTROLLER, NETWORK_CONFIGS.nile.contracts.COMPTROLLER);
    assert.notEqual(nileApi.contracts.COMPTROLLER, mainnetApi.contracts.COMPTROLLER);
    assert.equal(
      nileApi.getSupportedMarkets().find((m) => m.symbol === "USDT").jToken,
      NETWORK_CONFIGS.nile.markets.USDT.jToken,
    );
    await nileApi.getAllMarkets();
    await nileApi.getAccountSummary("TTestNileAddress111111111111111111");
    await nileApi.getTokenBalance("TTestNileAddress111111111111111111", "USDT");

    assert.equal(fetchedUrls[0], "https://labc.ablesdxd.link/justlend/markets");
    assert.equal(fetchedUrls[1], "https://nileapi.justlend.org/justlend/markets");

    assert.deepEqual(calledContracts, [
      { contractAddress: NETWORK_CONFIGS.mainnet.contracts.COMPTROLLER, selector: "getAccountLiquidity(address)" },
      { contractAddress: NETWORK_CONFIGS.mainnet.markets.USDT.underlying, selector: "balanceOf(address)" },
      { contractAddress: NETWORK_CONFIGS.nile.contracts.COMPTROLLER, selector: "getAccountLiquidity(address)" },
      { contractAddress: NETWORK_CONFIGS.nile.markets.USDT.underlying, selector: "balanceOf(address)" },
    ]);

    assert.throws(
      () => resolveNetworkConfig("shasta"),
      /Unsupported NETWORK: shasta/,
    );
    const classified = classifyToolError(new Error("Unsupported NETWORK: shasta"));
    assert.equal(classified.errorCode, "invalid_input");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalNetwork === undefined) delete process.env.NETWORK;
    else process.env.NETWORK = originalNetwork;
    if (originalApiHost === undefined) delete process.env.JUSTLEND_API_HOST;
    else process.env.JUSTLEND_API_HOST = originalApiHost;
  }
});

test("JL-048: getTokenBalance queries TRX only for native TRX and rejects unknown symbols as invalid_input", async () => {
  let trxCalled = 0;
  let trc20Called = 0;
  const api = new JustLendAPI({
    network: "mainnet",
    tronWeb: {
      trx: {
        async getBalance() {
          trxCalled += 1;
          return 2_500_000;
        },
      },
      transactionBuilder: {
        async triggerConstantContract() {
          trc20Called += 1;
          return {
            result: { result: true },
            constant_result: [padWord(12_340_000n)],
          };
        },
      },
    },
  });

  const trxResult = await api.getTokenBalance("TAddr1", "trx");
  assert.deepEqual(trxResult, { address: "TAddr1", balance: "2.500000 TRX" });
  assert.equal(trxCalled, 1);
  assert.equal(trc20Called, 0);

  const usdtResult = await api.getTokenBalance("TAddr1", "usdt");
  assert.deepEqual(usdtResult, { address: "TAddr1", token: "USDT", balance: "12.34" });
  assert.equal(trxCalled, 1);
  assert.equal(trc20Called, 1);

  for (const badSymbol of ["UNKNOWN_TOKEN", "DOGE", "", "   "]) {
    await assert.rejects(
      () => api.getTokenBalance("TAddr1", badSymbol),
      (err) => {
        const mcpErr = createToolError("get_token_balance", err);
        assert.equal(mcpErr.isError, true);
        assert.equal(mcpErr.structuredContent.errorCode, "invalid_input");
        return true;
      },
    );
  }
  assert.equal(trxCalled, 1, "unknown token symbols must never fall back to getTrxBalance");
});

test("JL-049: getAccountSummary rejects non-zero Comptroller errorCode and malformed payloads instead of reporting SAFE", async () => {
  const makeApi = (response) =>
    new JustLendAPI({
      network: "mainnet",
      tronWeb: {
        transactionBuilder: {
          async triggerConstantContract() {
            return response;
          },
        },
      },
    });

  // Comptroller errorCode 13 (PRICE_ERROR) with (0, 0) must reject, never return SAFE.
  const priceErrorApi = makeApi({
    result: { result: true },
    constant_result: [padWord(13) + padWord(0) + padWord(0)],
  });
  await assert.rejects(
    () => priceErrorApi.getAccountSummary("TAddr1"),
    (err) => {
      assert.match(err.message, /error code 13/);
      const mcpErr = createToolError("get_account_summary", err);
      assert.equal(mcpErr.isError, true);
      assert.equal(mcpErr.structuredContent.errorCode, "internal");
      return true;
    },
  );

  // Truncated / malformed / empty payloads must also reject.
  for (const badResponse of [
    { result: { result: false }, constant_result: [padWord(0) + padWord(0) + padWord(0)] },
    { result: { result: true }, constant_result: [] },
    { result: { result: true }, constant_result: ["0000"] },
    { result: { result: true }, constant_result: ["zzzz".repeat(48)] },
  ]) {
    await assert.rejects(() => makeApi(badResponse).getAccountSummary("TAddr1"));
  }

  // Valid errorCode=0 responses return expected business shape.
  const safeSummary = await makeApi({
    result: { result: true },
    constant_result: [padWord(0) + padWord(500n * 10n ** 18n) + padWord(0)],
  }).getAccountSummary("TAddr1");
  assert.deepEqual(safeSummary, {
    address: "TAddr1",
    liquidityUSD: "500.00",
    shortfallUSD: "0.00",
    isLiquidatable: false,
    status: "SAFE",
  });

  const atRiskSummary = await makeApi({
    result: { result: true },
    constant_result: [padWord(0) + padWord(0) + padWord(1n)],
  }).getAccountSummary("TAddr1");
  assert.equal(atRiskSummary.isLiquidatable, true);
  assert.equal(atRiskSummary.status, "AT RISK");
});

test("JL-050 & JL-051: tool metadata and Claude Code config docs align with actual output and .mcp.json", async () => {
  const summaryTool = MCP_TOOLS.find((t) => t.name === "get_account_summary");
  assert.ok(summaryTool);
  assert.doesNotMatch(summaryTool.description, /healthFactor|health factor/i);
  assert.match(summaryTool.description, /liquidityUSD/);
  assert.match(summaryTool.description, /shortfallUSD/);

  const marketsTool = MCP_TOOLS.find((t) => t.name === "get_all_markets");
  assert.ok(marketsTool);
  assert.match(marketsTool.description, /tvlUSD/);
  assert.match(marketsTool.description, /totalSupplyAPY/);

  const wrapped = createToolSuccess("get_account_summary", {
    address: "TAddr1",
    liquidityUSD: "10.00",
    shortfallUSD: "0.00",
    isLiquidatable: false,
    status: "SAFE",
  });
  assert.deepEqual(Object.keys(wrapped.structuredContent), ["schemaVersion", "tool", "result"]);
  assert.deepEqual(Object.keys(wrapped.structuredContent.result), [
    "address",
    "liquidityUSD",
    "shortfallUSD",
    "isLiquidatable",
    "status",
  ]);

  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /\.mcp\.json/);
  assert.match(readme, /claude mcp add --scope project/);
  assert.doesNotMatch(readme, /Add to `\.claude\/settings\.local\.json`/);

  const uninstall = readFileSync(new URL("../uninstall.sh", import.meta.url), "utf8");
  assert.match(uninstall, /\.mcp\.json/);
  assert.doesNotMatch(uninstall, /\.claude\/settings\.local\.json/);
});
