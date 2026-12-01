const axios = require("axios");
const { hcNumbers, lmNumbers, prosNumbers, phs2Numbers, hcBookNumbers, tpNumbers } = require("../data/phoneNumbers");
const Snapshot = require("../models/Snapshot");
const PROS_BASE = "https://pros.tldcrm.com/api/public/dialer/ready";

// NEW LM360 API
const LM_BASE =
  "https://lm360.tldcrm.com/api/vendor/ping/34065/5762d5a82f65730fdcb0200688d17b4b";

// LM-Medicare (originally named PHS-2) — same lm360.tldcrm.com
// ping-by-phone style as LM360, different vendor id/key.
const PHS2_BASE =
  "https://lm360.tldcrm.com/api/vendor/ping/36771/e1da98524b376c045c294e54cdf9cd0a";

// NEW HC API — same ping-by-phone style as LM360, replaces the old
// query-string + x-vendor-api-key endpoint.
const HC_BASE =
  "https://api.nextgeninsurancesolutionsinc.com/api/vendor/ping/26637d03-2495-4b48-94ce-9338c514e43c";

// HC-Book — same vendor as Health Connect, different ping id/campaign.
// Its tag is InboundNumberNoCountry, so the leading country code "1" is
// stripped before pinging (see fetchHCBook).
const HCBOOK_BASE =
  "https://api.nextgeninsurancesolutionsinc.com/api/vendor/ping/c4660f88-6967-496a-b93c-8052cdedd481";

// TP (TOPSHELF) — entirely different vendor/API (engagecloud.ai DNC +
// agent-stats check). POST with a JSON body and an x-api-key header,
// unlike every other integration here which is a plain GET ping.
const TP_BASE = "https://proxy.engagecloud.ai/utilityservice/dnc/getdncagentstats";
const TP_API_KEY = process.env.TP_API_KEY;
const TP_ORGANIZATION = "65904";
const TP_CAMPAIGN_DID = "2542493225";

async function fetchHC(entry) {
  try {
    const res = await axios.get(`${HC_BASE}/${entry.phone}`, {
      timeout: 8000,
    });

    const data = res.data;

    return {
      state: data.state || entry.state,
      phone: entry.phone,
      // state_available_now / state_licensed are scoped to the requested
      // state. agents.available / agents.total are NOT — they're a
      // company-wide snapshot identical across every state's request, which
      // is why using them here made every row in the breakdown show the same
      // Ready/Active numbers.
      ready: Number(
        data.state_available_now ??
        data.agents?.state_available ??
        data.ready ??
        0
      ),
      active: Number(
        data.state_licensed ??
        data.agents?.state_licensed ??
        0
      ),
      reason: data.message || "",
      cause: data.vendor || "",
      hasError: false,
      agents: {
        total: Number(data.agents?.total ?? 0),
        available: Number(data.agents?.available ?? 0),
      },
    };
  } catch (err) {
    console.error("HC ERROR");
    console.error("State:", entry.state);
    console.error("Status:", err.response?.status);
    console.error("Response:", err.response?.data || err.message);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.response?.data?.message || err.message,
      cause: "",
      hasError: true,
    };
  }
}
// ─── HC-Book ───────────────────────────────────────────────────────

async function fetchHCBook(entry) {
  try {
    const noCountryPhone = entry.phone.replace(/^1(\d{10})$/, "$1");

    const res = await axios.get(`${HCBOOK_BASE}/${noCountryPhone}`, {
      timeout: 8000,
    });

    const data = res.data;

    return {
      state: data.state || entry.state,
      phone: entry.phone,
      ready: Number(
        data.state_available_now ??
        data.agents?.state_available ??
        data.ready ??
        0
      ),
      active: Number(
        data.state_licensed ??
        data.agents?.state_licensed ??
        0
      ),
      reason: data.message || "",
      cause: data.vendor || "",
      hasError: false,
      agents: {
        total: Number(data.agents?.total ?? 0),
        available: Number(data.agents?.available ?? 0),
      },
    };
  } catch (err) {
    console.error("HC-Book ERROR");
    console.error("State:", entry.state);
    console.error("Status:", err.response?.status);
    console.error("Response:", err.response?.data || err.message);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.response?.data?.message || err.message,
      cause: "",
      hasError: true,
    };
  }
}

// ─── TP (TOPSHELF) ─────────────────────────────────────────────────

async function fetchTP(entry) {
  try {
    const noCountryPhone = entry.phone.replace(/^1(\d{10})$/, "$1");

    const res = await axios.post(
      TP_BASE,
      {
        phoneNumber: noCountryPhone,
        organization: TP_ORGANIZATION,
        campaignDid: TP_CAMPAIGN_DID,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": TP_API_KEY,
        },
        timeout: 8000,
      }
    );

    const data = res.data;

    console.log(`TP [${entry.state}] availableAgents:`, data.availableAgents);

    const dncFlags = [];
    if (data.globalDNCStatus === "Yes") dncFlags.push("Global DNC");
    if (data.localDNCStatus === "Yes") dncFlags.push("Local DNC");
    if (data.blockedStatus === "Yes") dncFlags.push("Blocked");
    if (data.blackListedStatus === "Yes") dncFlags.push("Blacklisted");

    return {
      state: entry.state,
      phone: entry.phone,
      ready: Number(data.availableAgents ?? 0),
      active: 0,
      reason: dncFlags.length ? dncFlags.join(", ") : "Clear",
      cause: `Voice:${data.allowVoice ?? "-"} Text:${data.allowText ?? "-"}`,
      hasError: false,
    };
  } catch (err) {
    console.error("TP ERROR:", entry.phone, err.response?.data || err.message);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.response?.data?.message || err.message,
      cause: "",
      hasError: true,
    };
  }
}

// ─── NEW LM360 ─────────────────────────────────────────────────────

async function fetchLM(entry) {
  try {
    const res = await axios.get(`${LM_BASE}/${entry.phone}`);

    return {
      state: entry.state,
      phone: entry.phone,

      // IMPORTANT
      ready: Number(res.data.ready || 0),
      active: Number(res.data.active || 0),

      reason: res.data.reason || "",
      cause: res.data.cause || "",

      hasError: false,
    };
  } catch (err) {
    console.log("LM ERROR:", entry.phone, err.message);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.message || "Request failed",
      cause: "",
      hasError: true,
    };
  }
}

// ─── LM-Medicare (PHS-2) ───────────────────────────────────────────

async function fetchPHS2(entry) {
  try {
    const res = await axios.get(`${PHS2_BASE}/${entry.phone}`);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: Number(res.data.ready || 0),
      active: Number(res.data.active || 0),
      reason: res.data.reason || "",
      cause: res.data.cause || "",
      hasError: false,
    };
  } catch (err) {
    console.log("PHS2 ERROR:", entry.phone, err.message);

    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.message || "Request failed",
      cause: "",
      hasError: true,
    };
  }
}

// ─── PROS ──────────────────────────────────────────────────────────

async function fetchPros(entry) {
  try {
    const res = await axios.get(
      `${PROS_BASE}/${entry.phone}?ava=1&sta=true&adg=true&cnt=true&act=true&rsn=true&ing=SRI_`
    );

    return {
      state: entry.state,
      phone: entry.phone,
      ready: Number(res.data.ready || 0),
      active: Number(res.data.active || 0),
      reason: res.data.reason || "",
      cause: res.data.cause || "",
      hasError: false,
    };
  } catch (err) {
    return {
      state: entry.state,
      phone: entry.phone,
      ready: 0,
      active: 0,
      reason: err.message || "Request failed",
      cause: "",
      hasError: true,
    };
  }
}

function getTxCount(entries) {
  const tx = entries.find(
    (e) => e.state === "TX" && !e.hasError
  );

  return tx
    ? {
      ready: Number(tx.ready || 0),
      active: Number(tx.active || 0),
    }
    : {
      ready: 0,
      active: 0,
    };
}

// TP pings the same number for every "state" and availableAgents reflects
// the whole organization/campaignDid, not anything state-scoped — a
// single TX-style pick is meaningless here. Concurrent requests to the
// vendor's proxy can come back 0 for some and the real count for others,
// so the max across all valid entries is the most trustworthy read of
// actual capacity at that moment.
function getMaxReadyCount(entries) {
  const valid = entries.filter((e) => !e.hasError);
  const maxReady = valid.reduce(
    (max, e) => Math.max(max, Number(e.ready || 0)),
    0
  );

  return { ready: maxReady, active: 0 };
}

// ─── MAIN FETCH ────────────────────────────────────────────────────

async function fetchSystem(systemType) {
  let entries = [];

  if (systemType === "hc") {
    entries = await Promise.all(hcNumbers.map(fetchHC));
  } else if (systemType === "lm") {
    entries = await Promise.all(lmNumbers.map(fetchLM));
  } else if (systemType === "phs2new") {
    entries = await Promise.all(phs2Numbers.map(fetchPHS2));
  } else if (systemType === "hcbook") {
    entries = await Promise.all(hcBookNumbers.map(fetchHCBook));
  } else if (systemType === "tp") {
    entries = await Promise.all(tpNumbers.map(fetchTP));
  } else if (systemType === "publisher") {
    return fetchPublisher();
  }

  const valid = entries.filter((e) => !e.hasError);
  const errors = entries.filter((e) => e.hasError);

  // TX used as master count, except TP which isn't state-scoped at all
  const { ready: totalReady, active: totalActive } =
    systemType === "tp" ? getMaxReadyCount(entries) : getTxCount(entries);

  // Sort highest ready first for TP (active is always 0 there),
  // highest active first for everything else
  entries.sort((a, b) =>
    systemType === "tp"
      ? Number(b.ready || 0) - Number(a.ready || 0)
      : Number(b.active || 0) - Number(a.active || 0)
  );

  return {
    systemType,
    entries,
    totalReady,
    totalActive,
    meta: {
      successCount: valid.length,
      errorCount: errors.length,
    },
  };
}

// ─── PUBLISHER COMBINED ───────────────────────────────────────────

async function fetchPublisher() {
  const hcPromises = hcNumbers.map(fetchHC);
  const lmPromises = lmNumbers.map(fetchLM);
  const prosPromises = prosNumbers.map(fetchPros);

  const [hcData, lmData, prosData] = await Promise.all([
    Promise.all(hcPromises),
    Promise.all(lmPromises),
    Promise.all(prosPromises),
  ]);

  // Combine by state
  const combined = {};

  [...hcData, ...lmData, ...prosData].forEach((row) => {
    if (!combined[row.state]) {
      combined[row.state] = {
        state: row.state,
        phone: "",
        ready: 0,
        active: 0,
        reason: "",
        cause: "",
        hasError: false,
      };
    }

    combined[row.state].ready += Number(row.ready || 0);
    combined[row.state].active += Number(row.active || 0);
  });

  const entries = Object.values(combined).sort(
    (a, b) => b.active - a.active
  );

  // TX totals
  const hcTx = getTxCount(hcData);
  const lmTx = getTxCount(lmData);
  const prosTx = getTxCount(prosData);

  const totalReady =
    hcTx.ready + lmTx.ready + prosTx.ready;

  const totalActive =
    hcTx.active + lmTx.active + prosTx.active;

  return {
    systemType: "publisher",
    entries,
    totalReady,
    totalActive,
    meta: {
      successCount: entries.length,
      errorCount: 0,
    },
  };
}

// ─── SAVE SNAPSHOT ────────────────────────────────────────────────

async function fetchAndSave(systemType) {
  const data = await fetchSystem(systemType);

  const snapshot = new Snapshot({
    systemType: data.systemType,
    checkedAt: new Date(),
    totalReady: data.totalReady,
    totalActive: data.totalActive,
    entries: data.entries,
    meta: data.meta,
  });

  await snapshot.save();

  return snapshot;
}

module.exports = {
  fetchSystem,
  fetchAndSave,
};
