import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from "recharts";
import SignalixTabs from "./SignalixTabs"
import SignalixAISummary from "./SignalixAISummary"



// =====================
// Utils (plain JS)
// =====================
const formatRp = (n) => `Rp ${Math.round(Number(n || 0)).toLocaleString()}`;
const formatRatio = (x) => (x ? `${x.toFixed(2)}x` : "-");
const ratioClass = (x) => {
  const v = Number(x || 0);
  if (!v || isNaN(v)) return "text-gray-700";
  if (v < 1) return "text-red-600"; // rugi
  if (v < 3) return "text-yellow-600"; // perlu perbaikan
  return "text-green-600"; // siap scale
};
const deltaClass = (p, invert = false) => {
  const val = isFinite(p) ? p : 0;
  const good = invert ? val > 0 : val < 0;
  if (Math.abs(val) < 0.01) return "text-gray-600";
  return good ? "text-green-600" : "text-red-600";
};
const formatPct = (x) => `${(x * 100).toFixed(1)}%`;

// =====================
// Main Component (Shell)
// =====================
export default function SignalixDashboardShell() {
  // ---- Filters ----
  const [dateFrom, setDateFrom] = useState("2025-09-15");
  const [dateTo, setDateTo] = useState("2025-10-14");

  // ---- Mock Topline (per platform) ----
  const summaryData = [
    { platform: "Meta Ads", spend: 5948254, leads: 55, cpl: 108150, clicks: 22122, impressions: 1548242, depth3: 4, landingViews: 201, newPayers90: 18, ltv90Avg: 250000, newPayers180: 26, ltv180Avg: 360000, newPayers365: 33, ltv365Avg: 520000 },
    { platform: "Google Ads", spend: 4825123, leads: 63, cpl: 76510, clicks: 28000, impressions: 1200000, depth3: 7, landingViews: 1800, newPayers90: 24, ltv90Avg: 320000, newPayers180: 36, ltv180Avg: 480000, newPayers365: 44, ltv365Avg: 690000 },
    { platform: "TikTok Ads", spend: 3519200, leads: 48, cpl: 73200, clicks: 24088, impressions: 830000, depth3: 7, landingViews: 1419, newPayers90: 12, ltv90Avg: 180000, newPayers180: 17, ltv180Avg: 260000, newPayers365: 22, ltv365Avg: 370000 },
  ];

  // ---- Campaign sample (90d) for later segments ----
  const campaignData = [
    { platform: "Meta Ads", campaign: "Uji - WB1050 | ANDRE", spend: 1948254, newPayers90: 8, ltv90Avg: 240000 },
    { platform: "Meta Ads", campaign: "Retargeting - Traders 7d", spend: 1300000, newPayers90: 6, ltv90Avg: 270000 },
    { platform: "Google Ads", campaign: "Search - Brand", spend: 2025123, newPayers90: 13, ltv90Avg: 330000 },
    { platform: "TikTok Ads", campaign: "In-App WA Click", spend: 1519200, newPayers90: 6, ltv90Avg: 170000 },
  ].map((c) => ({ ...c, cac90: c.newPayers90 ? c.spend / c.newPayers90 : 0, ltvCac90: c.newPayers90 ? c.ltv90Avg / (c.spend / c.newPayers90) : 0 }));

  // ---- Previous period (mock) & deltas ----
  const prev = { spend: 14500000, cpl: 95000, cac90: 290000, ltvCac90: 2.6 };
  const current = {
    spend: summaryData.reduce((a,b)=>a+b.spend,0),
    cpl: (summaryData.reduce((a,b)=>a+b.spend,0))/(summaryData.reduce((a,b)=>a+b.leads,0)),
    cac90: (summaryData.reduce((a,b)=>a+b.spend,0))/(summaryData.reduce((a,b)=>a+(b.newPayers90||0),0)),
    ltvCac90: (summaryData.reduce((a,b)=>a+(b.ltv90Avg||0)*(b.newPayers90||0),0)/Math.max(1,summaryData.reduce((a,b)=>a+(b.newPayers90||0),0))) / ((summaryData.reduce((a,b)=>a+b.spend,0))/Math.max(1,summaryData.reduce((a,b)=>a+(b.newPayers90||0),0)))
  };
  const delta = {
    spend: (current.spend - prev.spend)/prev.spend,
    cpl: (current.cpl - prev.cpl)/prev.cpl,
    cac90: (current.cac90 - prev.cac90)/prev.cac90,
    ltvCac90: (current.ltvCac90 - prev.ltvCac90)/prev.ltvCac90,
  };

  // ---- Global rollup ----
  const global = {
    impressions: summaryData.reduce((a, b) => a + b.impressions, 0),
    clicks: summaryData.reduce((a, b) => a + b.clicks, 0),
    spend: current.spend,
    leads: summaryData.reduce((a, b) => a + b.leads, 0),
    depth3: summaryData.reduce((a, b) => a + b.depth3, 0),
    landingViews: summaryData.reduce((a, b) => a + b.landingViews, 0),
    newPayers90: summaryData.reduce((a, b) => a + (b.newPayers90 || 0), 0),
    newPayers180: summaryData.reduce((a, b) => a + (b.newPayers180 || 0), 0),
    newPayers365: summaryData.reduce((a, b) => a + (b.newPayers365 || 0), 0),
    ltv90Total: summaryData.reduce((a, b) => a + (b.ltv90Avg || 0) * (b.newPayers90 || 0), 0),
    ltv180Total: summaryData.reduce((a, b) => a + (b.ltv180Avg || 0) * (b.newPayers180 || 0), 0),
    ltv365Total: summaryData.reduce((a, b) => a + (b.ltv365Avg || 0) * (b.newPayers365 || 0), 0),
  };

  // ---- Derived KPIs ----
  const cpl = global.leads ? global.spend / global.leads : 0;
  const cpm = global.impressions ? (global.spend / global.impressions) * 1000 : 0;
  const depth3Ratio = global.leads ? (global.depth3 / global.leads) * 100 : 0;
  const lpvRate = global.clicks ? (global.landingViews / global.clicks) * 100 : 0;

  const cac90 = global.newPayers90 ? global.spend / global.newPayers90 : 0;
  const ltv90 = global.newPayers90 ? global.ltv90Total / global.newPayers90 : 0;
  const ltvCac90 = cac90 ? ltv90 / cac90 : 0;
  const cac180 = global.newPayers180 ? global.spend / global.newPayers180 : 0;
  const ltv180 = global.newPayers180 ? global.ltv180Total / global.newPayers180 : 0;
  const ltvCac180 = cac180 ? ltv180 / cac180 : 0;
  const cac365 = global.newPayers365 ? global.spend / global.newPayers365 : 0;
  const ltv365 = global.newPayers365 ? global.ltv365Total / global.newPayers365 : 0;
  const ltvCac365 = cac365 ? ltv365 / cac365 : 0;

  // ---- ROAS (Payback Ratio) ----
  const roiData = [
    { date: "2025-09-30", spend: 10, revenue: 23 },
    { date: "2025-10-03", spend: 14, revenue: 26 },
    { date: "2025-10-07", spend: 9,  revenue: 19 },
    { date: "2025-10-10", spend: 12, revenue: 25 },
  ];
  const roasSeries = roiData.map(d => ({ date: d.date, roas: d.revenue / Math.max(0.0001, d.spend) }));

  return (
    <div className="p-6 space-y-6">
      {/* ================= FILTER BAR ================ */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-end">
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">From</label>
          <input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="border rounded-md px-2 py-1" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">To</label>
          <input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="border rounded-md px-2 py-1" />
        </div>
        <Button className="ml-auto">Apply</Button>
      </div>

      {/* ================= BUSINESS IMPACT ================ */}
      <Card>
        <CardHeader><CardTitle>Business Impact (vs 30 hari sebelumnya)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">Spend</div><div className="text-lg font-semibold">{formatRp(current.spend)}</div><div className={`text-sm ${deltaClass(delta.spend)}`}>{delta.spend>=0?"▲":"▼"} {formatPct(Math.abs(delta.spend))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">CPL</div><div className="text-lg font-semibold">{formatRp(cpl)}</div><div className={`text-sm ${deltaClass(delta.cpl)}`}>{delta.cpl>=0?"▲":"▼"} {formatPct(Math.abs(delta.cpl))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">CAC 90d</div><div className="text-lg font-semibold">{formatRp(cac90)}</div><div className={`text-sm ${deltaClass((cac90 - prev.cac90)/prev.cac90)}`}>{(cac90 - prev.cac90)>=0?"▲":"▼"} {formatPct(Math.abs((cac90 - prev.cac90)/prev.cac90))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">LTV:CAC 90d</div><div className={`text-lg font-semibold ${ratioClass(ltvCac90)}`}>{formatRatio(ltvCac90)}</div><div className={`text-sm ${deltaClass((ltvCac90 - prev.ltvCac90)/prev.ltvCac90, true)}`}>{(ltvCac90 - prev.ltvCac90)>=0?"▲":"▼"} {formatPct(Math.abs((ltvCac90 - prev.ltvCac90)/prev.ltvCac90))}</div></div>
        </CardContent>
      </Card>

      {/* ================= TOPLINE OVERVIEW ================ */}
      <Card>
        <CardHeader><CardTitle>Global Marketing Performance</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {summaryData.map((item) => (
            <div key={item.platform} className="p-4 bg-gray-50 rounded-xl shadow-sm">
              <span className="text-sm font-medium text-gray-500">{item.platform}</span>
              <div className="text-2xl font-semibold mt-1">{formatRp(item.spend)}</div>
              <div className="text-sm text-gray-600 mt-1">{item.leads} Leads · CPL {formatRp(item.cpl)}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* ================= COST & QUALITY (GLOBAL) ================ */}
      <Card>
        <CardHeader><CardTitle>Global Cost & Quality Ratios</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPC</div><div className="text-2xl font-semibold">{formatRp(global.spend / Math.max(1, global.clicks))}</div><div className="text-xs text-gray-500">Spend / Click</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPL</div><div className="text-2xl font-semibold">{formatRp(cpl)}</div><div className="text-xs text-gray-500">Spend / Lead</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPM</div><div className="text-2xl font-semibold">{formatRp(cpm)}</div><div className="text-xs text-gray-500">Spend per 1,000 Impr.</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Depth‑3 Ratio</div><div className="text-2xl font-semibold">{depth3Ratio.toFixed(1)}%</div><div className="text-xs text-gray-500">Depth‑3 / Leads</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">LPV Rate</div><div className="text-2xl font-semibold">{lpvRate.toFixed(1)}%</div><div className="text-xs text-gray-500">LPV = Landing Page View · LPV / Click</div></div>
        </CardContent>
      </Card>

      {/* ================= UNIT ECONOMICS (GLOBAL) ================ */}
      <Card>
        <CardHeader><CardTitle>Unit Economics — All Platforms</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">90 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(cac90)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(ltv90)}</b></div><div className={`text-sm ${ratioClass(ltvCac90)}`}>LTV:CAC: <b>{formatRatio(ltvCac90)}</b></div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">180 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(cac180)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(ltv180)}</b></div><div className={`text-sm ${ratioClass(ltvCac180)}`}>LTV:CAC: <b>{formatRatio(ltvCac180)}</b></div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">365 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(cac365)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(ltv365)}</b></div><div className={`text-sm ${ratioClass(ltvCac365)}`}>LTV:CAC: <b>{formatRatio(ltvCac365)}</b></div></div>
        </CardContent>

        {/* ROAS (Payback Ratio) Trend */}
        <div className="px-6 pb-6">
          <div className="text-sm font-medium mb-2">ROAS (Payback Ratio) Trend</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={roasSeries}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="roas" name="ROAS" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="text-xs text-gray-600 mt-2">ROAS = Revenue/Ad Spend; ROI = ROAS − 1; <i>Payback period</i> = hari hingga ROAS kumulatif ≥ 1.</div>
        </div>
      </Card>

      {/* ================= HOW TO READ ================ */}
      <Card>
        <CardHeader><CardTitle>How to Read This (Ringkas)</CardTitle></CardHeader>
        <CardContent className="text-sm text-gray-700 space-y-2">
          <div><b>Business Impact</b>: fokus pada kotak merah (delta negatif). Perbaiki metrik itu lebih dulu.</div>
          <div><b>Cost & Quality</b>: CPM (pasar) + LPV% (funnel) → 2 tuas paling berpengaruh ke CPL/CAC.</div>
          <div><b>Unit Economics</b>: Gunakan LTV:CAC 90/180/365 untuk keputusan scale/pause.</div>
          <div><b>ROAS Trend</b>: {">"}1 artinya revenue {">"} spend; period time-to-1 adalah payback period.</div>
        </CardContent>
      </Card>

      {/* ================= PLACEHOLDERS ================= */}
        <SignalixTabs
          summaryData={summaryData}
          campaignData={campaignData}
        />

        <SignalixAISummary
          campaignData={campaignData}
          // Anda bisa juga pass depth3Ratio jika mau tampil angkanya
          depth3Ratio={ (summaryData.reduce((a,b)=>a+b.depth3,0) / Math.max(1,summaryData.reduce((a,b)=>a+b.leads,0)) ) * 100 }
        />

      {/* ================================================ */}
    </div>
  );
}
