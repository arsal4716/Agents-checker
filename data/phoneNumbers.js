const hcNumbers = [
  { state: "OH", phone: "14192030000" },
  { state: "MO", phone: "16602510000" },
  { state: "IN", phone: "15743030000" },
  { state: "AZ", phone: "15204060000" },
  { state: "SC", phone: "18036650000" },
  { state: "TX", phone: "14696610000" },
  { state: "AL", phone: "12562950000" },
  { state: "NE", phone: "15312190000" },
  { state: "MS", phone: "16629130000" },
  { state: "LA", phone: "13186080000" },
  { state: "TN", phone: "16153880000" },
  { state: "OK", phone: "15806700000" },
  { state: "FL", phone: "13054950000" },
  // Added to reach the full 19-state coverage. Cross-vendor numbers
  // borrowed from Pros/LM360/HC-FE — verify via Postman against the HC
  // ping id before trusting their data, same as IN earlier.
  { state: "IA", phone: "13196620000" },
  { state: "KS", phone: "17854250000" },
  { state: "MI", phone: "13135760000" },
  { state: "NC", phone: "18286870000" },
  { state: "WI", phone: "12627860000" },
  { state: "WY", phone: "13077540000" },
];

const lmNumbers = [
  { state: "TX", phone: "12108600000" },
  { state: "AZ", phone: "15204060000" },
  { state: "OH", phone: "14192030000" },
  { state: "MO", phone: "16602510000" },
  { state: "TN", phone: "18658980000" },
  { state: "FL", phone: "13529420000" },
  { state: "LA", phone: "12252260000" },
  { state: "MI", phone: "13135760000" },
  { state: "NC", phone: "18286870000" },
  { state: "IN", phone: "15743030000" },
  { state: "SC", phone: "18436240000" },
  { state: "MS", phone: "16623360000" },
  { state: "OK", phone: "15807400000" },
  { state: "NE", phone: "15312190000" },
];
const prosNumbers = [
  { state: "TN", phone: "16158960000" },
  { state: "TX", phone: "17136810000" },
  { state: "OH", phone: "13305740000" },
  { state: "OK", phone: "14055240000" },
  { state: "AZ", phone: "14808940000" },
  { state: "FL", phone: "14076540000" },
  { state: "MS", phone: "16623280000" },
  { state: "NC", phone: "18286870000" },
  { state: "IA", phone: "13196620000" },
  { state: "LA", phone: "13379840000" },
  { state: "SC", phone: "18032540000" },
  { state: "AL", phone: "13342790000" },
  { state: "AR", phone: "14796310000" },
  { state: "CA", phone: "18056760000" },
  { state: "CO", phone: "17196320000" },
  { state: "CT", phone: "18603460000" },
  { state: "DE", phone: "13026550000" },
  { state: "DC", phone: "12025370000" },
  { state: "GA", phone: "17702220000" },
  { state: "ID", phone: "12087730000" },
  { state: "IL", phone: "12172330000" },
  { state: "IN", phone: "13177690000" },
  { state: "KS", phone: "17854250000" },
  { state: "KY", phone: "18592690000" },
  { state: "MD", phone: "14102570000" },
  { state: "MO", phone: "18888430000" },
  { state: "NE", phone: "14026710000" },
  { state: "NV", phone: "17026480000" },
  { state: "NH", phone: "16038820000" },
  { state: "NJ", phone: "12014400000" },
  { state: "NM", phone: "15754370000" },
  { state: "NY", phone: "17188490000" },
  { state: "ND", phone: "17017510000" },
  { state: "OR", phone: "15034720000" },
  { state: "PA", phone: "12157230000" },
  { state: "RI", phone: "14017620000" },
  { state: "SD", phone: "16059960000" },
  { state: "UT", phone: "18019640000" },
  { state: "WV", phone: "13042520000" },
  { state: "WI", phone: "12627860000" },
  { state: "WY", phone: "13077540000" },
];

// LM-Medicare (originally named PHS-2) tag routing states (see Tag Routing
// Rules screenshot). MT and VA have no existing tracking number anywhere
// in this file — add them here once the real DIDs are known.
const phs2Numbers = [
  { state: "AL", phone: "13342790000" },
  { state: "AZ", phone: "14808940000" },
  { state: "FL", phone: "14076540000" },
  { state: "GA", phone: "17702220000" },
  { state: "IL", phone: "12172330000" },
  { state: "IN", phone: "13177690000" },
  { state: "IA", phone: "13196620000" },
  { state: "KS", phone: "17854250000" },
  { state: "LA", phone: "13379840000" },
  { state: "MI", phone: "13135760000" },
  { state: "MO", phone: "18888430000" },
  { state: "NE", phone: "14026710000" },
  { state: "NV", phone: "17026480000" },
  { state: "NC", phone: "18286870000" },
  { state: "OH", phone: "13305740000" },
  { state: "OK", phone: "14055240000" },
  { state: "SC", phone: "18032540000" },
  { state: "TN", phone: "16158960000" },
  { state: "TX", phone: "17136810000" },
];

// HC-Book — same vendor (nextgeninsurancesolutionsinc.com), different ping
// id/campaign. 16 of 19 states reuse numbers already proven to work on
// this vendor account; AR, DE, and UT borrow cross-vendor numbers from
// Pros-LM360 since no HC-native number exists for them — verify via
// Postman before trusting their data.
const hcBookNumbers = [
  { state: "AL", phone: "12562950000" },
  { state: "AZ", phone: "15204060000" },
  { state: "AR", phone: "14796310000" },
  { state: "DE", phone: "13026550000" },
  { state: "FL", phone: "13054950000" },
  { state: "IN", phone: "15743030000" },
  { state: "IA", phone: "13196620000" },
  { state: "LA", phone: "13186080000" },
  { state: "MI", phone: "13135760000" },
  { state: "MS", phone: "16629130000" },
  { state: "MO", phone: "16602510000" },
  { state: "NE", phone: "15312190000" },
  { state: "NC", phone: "18286870000" },
  { state: "OH", phone: "14192030000" },
  { state: "OK", phone: "15806700000" },
  { state: "SC", phone: "18036650000" },
  { state: "TN", phone: "16153880000" },
  { state: "TX", phone: "14696610000" },
  { state: "UT", phone: "18019640000" },
];

// TP (TOPSHELF) — different vendor/API entirely (engagecloud.ai DNC+agent
// stats, not nextgeninsurancesolutionsinc.com). States match the actual
// TOPSHELF Tag Routing Rules set up in CallGrid, but every state pings
// the SAME number (7000000001, the vendor's own documented test number,
// confirmed clean of any DNC/block/blacklist flags) — the per-state
// placeholder numbers tried earlier kept tripping Global DNC one at a
// time, and this API's availableAgents reflects the whole organization/
// campaignDid, not anything state-scoped, so a single verified-clean
// number per request is actually more correct than inventing distinct
// per-state DIDs. Replace with TOPSHELF's real per-state numbers if
// they're ever needed for a true per-state DNC check.
const tpNumbers = [
  { state: "AL", phone: "17000000001" },
  { state: "AZ", phone: "17000000001" },
  { state: "AR", phone: "17000000001" },
  { state: "DE", phone: "17000000001" },
  { state: "FL", phone: "17000000001" },
  { state: "GA", phone: "17000000001" },
  { state: "IN", phone: "17000000001" },
  { state: "IA", phone: "17000000001" },
  { state: "KS", phone: "17000000001" },
  { state: "LA", phone: "17000000001" },
  { state: "MI", phone: "17000000001" },
  { state: "MS", phone: "17000000001" },
  { state: "MO", phone: "17000000001" },
  { state: "NH", phone: "17000000001" },
  { state: "NC", phone: "17000000001" },
  { state: "OH", phone: "17000000001" },
  { state: "OK", phone: "17000000001" },
  { state: "SC", phone: "17000000001" },
  { state: "TN", phone: "17000000001" },
  { state: "TX", phone: "17000000001" },
  { state: "UT", phone: "17000000001" },
  { state: "WV", phone: "17000000001" },
  { state: "WI", phone: "17000000001" },
];

// Totals phones for publisher combined view
const publisherTotals = {
  hc: "14696610000",
  lm: "12145556666",
  pros: "17136818000",
};

module.exports = {
  hcNumbers,
  lmNumbers,
  prosNumbers,
  phs2Numbers,
  hcBookNumbers,
  tpNumbers,
  publisherTotals,
};
