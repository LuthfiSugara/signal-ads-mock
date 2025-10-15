import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ScatterChart, Scatter, CartesianGrid, ZAxis, PieChart, Pie, Cell } from "recharts";

// ===== Helper utils (JS only; removed TS types to avoid syntax errors) =====
const formatRp = (n) => `Rp ${Math.round(Number(n || 0)).toLocaleString()}`;
const formatRatio = (x) => (x ? `${x.toFixed(2)}x` : "-");
const ratioClass = (x) => {
  const v = Number(x || 0);
  if (!v || isNaN(v)) return "text-gray-700";
  if (v < 1) return "text-red-600";      // rugi
  if (v < 3) return "text-yellow-600";   // perlu perbaikan
  return "text-green-600";               // siap scale
};
const deltaClass = (p, invert = false) => {
  const val = isFinite(p) ? p : 0;
  const good = invert ? val > 0 : val < 0;
  if (Math.abs(val) < 0.01) return "text-gray-600";
  return good ? "text-green-600" : "text-red-600";
};
const formatPct = (x) => `${(x * 100).toFixed(1)}%`;

// NOTE: Mock data is used for layout. Replace with live data from Signalix backend endpoints.
export default function SignalixAdsDashboardMockup() {
  // ===== FILTER STATE =====
  const [dateFrom, setDateFrom] = useState("2025-09-15");
  const [dateTo, setDateTo] = useState("2025-10-14");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [objectiveFilter, setObjectiveFilter] = useState("all");
  const [showCostDetails, setShowCostDetails] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // useEffect(() => {
  //   (async () => {
  //     try {
  //       setLoading(true);
  //       const qs = `start=${dateFrom}&end=${dateTo}` + (platformFilter!=="all"?`&platform=${platformFilter}`:'') + (objectiveFilter!=="all"?`&objective=${objectiveFilter}`:'');
  //       const [deltaRes, corrRes] = await Promise.all([
  //         fetch(`/kpis/delta?${qs}`),
  //         fetch(`/kpis/depth_ltv_correlation?${qs}`),
  //       ]);
  //       // TODO: map responses to panels below
  //     } catch (e) { setError(e?.message || "Failed to load KPIs"); }
  //     finally { setLoading(false); }
  //   })();
  // }, [dateFrom, dateTo, platformFilter, objectiveFilter]);

  // ===== Per-platform topline (mock) =====
  const summaryData = [
    { platform: "Meta Ads", spend: 5948254, leads: 55, cpl: 108150, clicks: 22122, impressions: 1548242, depth3: 4, landingViews: 201, newPayers90: 18, ltv90Avg: 250000, newPayers180: 26, ltv180Avg: 360000, newPayers365: 33, ltv365Avg: 520000 },
    { platform: "Google Ads", spend: 4825123, leads: 63, cpl: 76510, clicks: 28000, impressions: 1200000, depth3: 7, landingViews: 1800, newPayers90: 24, ltv90Avg: 320000, newPayers180: 36, ltv180Avg: 480000, newPayers365: 44, ltv365Avg: 690000 },
    { platform: "TikTok Ads", spend: 3519200, leads: 48, cpl: 73200, clicks: 24088, impressions: 830000, depth3: 7, landingViews: 1419, newPayers90: 12, ltv90Avg: 180000, newPayers180: 17, ltv180Avg: 260000, newPayers365: 22, ltv365Avg: 370000 },
  ];

  // ===== Example campaign-level mock (90d) =====
  const campaignData = [
    { platform: "Meta Ads", campaign: "Uji - WB1050 | ANDRE", spend: 1948254, newPayers90: 8, ltv90Avg: 240000 },
    { platform: "Meta Ads", campaign: "Retargeting - Traders 7d", spend: 1300000, newPayers90: 6, ltv90Avg: 270000 },
    { platform: "Google Ads", campaign: "Search - Brand", spend: 2025123, newPayers90: 13, ltv90Avg: 330000 },
    { platform: "TikTok Ads", campaign: "In-App WA Click", spend: 1519200, newPayers90: 6, ltv90Avg: 170000 },
  ].map((c) => ({ ...c, cac90: c.newPayers90 ? c.spend / c.newPayers90 : 0, ltvCac90: c.newPayers90 ? c.ltv90Avg / (c.spend / c.newPayers90) : 0 }));

  // ===== Audience insight mock (Top 3 only → anti-noise) =====
  const ageData = [
    { age: "18-24", leads: 45, cpl: 95000 },
    { age: "25-34", leads: 88, cpl: 78000 },
    { age: "35-44", leads: 62, cpl: 81000 },
  ];
  const genderData = [ { name: "Male", value: 120 }, { name: "Female", value: 75 } ];
  const regionData = [
    { region: "Jakarta", leads: 72, cpl: 74000 },
    { region: "Surabaya", leads: 38, cpl: 88000 },
    { region: "Bandung", leads: 31, cpl: 82000 },
  ];

  // ===== Lead detail mock (for drilldown) =====
  const leadRows = [
    { date: "2025-10-10 12:21", name: "Rizky", platform: "Meta", campaign: "Uji - WB1050 | ANDRE", utm_source: "facebook", utm_medium: "cpc", utm_campaign: "wb1050_andre", deposit: 1500000, status: "new" },
    { date: "2025-10-10 13:02", name: "Sari", platform: "Google", campaign: "Search - Brand", utm_source: "google", utm_medium: "cpc", utm_campaign: "brand_search", deposit: 0, status: "qualified" },
    { date: "2025-10-11 09:44", name: "Andi", platform: "TikTok", campaign: "In-App WA Click", utm_source: "tiktok", utm_medium: "cpc", utm_campaign: "wa_click", deposit: 750000, status: "paid" },
  ];

  // ===== Cross-objective rollup =====
  const crossObjectiveData = [
    { objective: "Awareness", impressions: 2100000, reach: 1350000, cpm: 3850 },
    { objective: "Leads", impressions: 980000, reach: 642000, cpm: 4500 },
    { objective: "App Install", impressions: 450000, reach: 312000, cpm: 4120 },
  ];

  // ===== Objective × Platform =====
  const objectivePlatformData = [
    { objective: "Awareness", meta: 1100000, google: 700000, tiktok: 300000 },
    { objective: "Leads", meta: 520000, google: 300000, tiktok: 160000 },
    { objective: "App Install", meta: 180000, google: 170000, tiktok: 100000 },
  ];

  // ===== Mock previous-period for delta panel =====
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

  // ===== Global efficiency + quality =====
  const globalRatios = {
    impressions: summaryData.reduce((a, b) => a + b.impressions, 0),
    clicks: summaryData.reduce((a, b) => a + b.clicks, 0),
    spend: current.spend,
    leads: summaryData.reduce((a, b) => a + b.leads, 0),
    depth3: summaryData.reduce((a, b) => a + b.depth3, 0),
    landingViews: summaryData.reduce((a, b) => a + b.landingViews, 0),
    newPayers90: summaryData.reduce((a, b) => a + (b.newPayers90 || 0), 0),
    newPayers180: summaryData.reduce((a, b) => a + (b.newPayers180 || 0), 0),
    newPayers365: summaryData.reduce((a, b) => a + (b.newPayers365 || 0), 0),
    ltv90WeightedTotal: summaryData.reduce((a, b) => a + (b.ltv90Avg || 0) * (b.newPayers90 || 0), 0),
    ltv180WeightedTotal: summaryData.reduce((a, b) => a + (b.ltv180Avg || 0) * (b.newPayers180 || 0), 0),
    ltv365WeightedTotal: summaryData.reduce((a, b) => a + (b.ltv365Avg || 0) * (b.newPayers365 || 0), 0),
  };

  // ===== Derived KPIs (global) =====
  const cpl = globalRatios.leads ? globalRatios.spend / globalRatios.leads : 0;
  const cpm = globalRatios.impressions ? (globalRatios.spend / globalRatios.impressions) * 1000 : 0;
  const depth3Ratio = globalRatios.leads ? (globalRatios.depth3 / globalRatios.leads) * 100 : 0;
  const lpvRate = globalRatios.clicks ? (globalRatios.landingViews / globalRatios.clicks) * 100 : 0;

  const globalCAC90 = globalRatios.newPayers90 ? globalRatios.spend / globalRatios.newPayers90 : 0;
  const globalLTV90 = globalRatios.newPayers90 ? globalRatios.ltv90WeightedTotal / globalRatios.newPayers90 : 0;
  const globalLtvToCac90 = globalCAC90 > 0 ? globalLTV90 / globalCAC90 : 0;
  const globalCAC180 = globalRatios.newPayers180 ? globalRatios.spend / globalRatios.newPayers180 : 0;
  const globalLTV180 = globalRatios.newPayers180 ? globalRatios.ltv180WeightedTotal / globalRatios.newPayers180 : 0;
  const globalLtvToCac180 = globalCAC180 > 0 ? globalLTV180 / globalCAC180 : 0;
  const globalCAC365 = globalRatios.newPayers365 ? globalRatios.spend / globalRatios.newPayers365 : 0;
  const globalLTV365 = globalRatios.newPayers365 ? globalRatios.ltv365WeightedTotal / globalRatios.newPayers365 : 0;
  const globalLtvToCac365 = globalCAC365 > 0 ? globalLTV365 / globalCAC365 : 0;

  // ===== Time-series (mock) =====
  const efficiencySeries = [
    { date: "2025-09-30", cpc: 230, cpl: 98000, cpm: 3600 },
    { date: "2025-10-03", cpc: 255, cpl: 91000, cpm: 3720 },
    { date: "2025-10-07", cpc: 275, cpl: 112000, cpm: 4010 },
    { date: "2025-10-10", cpc: 268, cpl: 100500, cpm: 3840 },
  ];
  const roiData = [
    { date: "2025-09-30", spend: 10, revenue: 23 },
    { date: "2025-10-03", spend: 14, revenue: 26 },
    { date: "2025-10-07", spend: 9,  revenue: 19 },
    { date: "2025-10-10", spend: 12, revenue: 25 },
  ];
  const paybackSeries = roiData.map(d => ({ date: d.date, payback: d.revenue / Math.max(0.0001, d.spend) }));

  // ===== Derived per-platform metrics (for reuse) =====
  const perPlatform = summaryData.map((p) => {
    const cpcP = p.clicks ? p.spend / p.clicks : 0;
    const cpmP = p.impressions ? (p.spend / p.impressions) * 1000 : 0;
    const depth3Pct = p.leads ? (p.depth3 / p.leads) * 100 : 0;
    const lpvPct = p.clicks ? (p.landingViews / p.clicks) * 100 : 0;
    const cac90 = p.newPayers90 ? p.spend / p.newPayers90 : 0;
    const cac180 = p.newPayers180 ? p.spend / p.newPayers180 : 0;
    const cac365 = p.newPayers365 ? p.spend / p.newPayers365 : 0;
    const ltvCac90 = cac90 > 0 ? (p.ltv90Avg || 0) / cac90 : 0;
    const ltvCac180 = cac180 > 0 ? (p.ltv180Avg || 0) / cac180 : 0;
    const ltvCac365 = cac365 > 0 ? (p.ltv365Avg || 0) / cac365 : 0;
    return { ...p, cpcP, cpmP, depth3Pct, lpvPct, cac90, cac180, cac365, ltvCac90, ltvCac180, ltvCac365 };
  });

  // ===== Correlation: Depth-3% vs LTV:CAC =====
  const corrData = perPlatform.map((p) => ({ platform: p.platform, depth3Pct: p.depth3Pct, ltvCac90: p.ltvCac90 }));
  const corrStrength = (() => {
    const xs = corrData.map(d => d.depth3Pct);
    const ys = corrData.map(d => d.ltvCac90);
    const n = xs.length;
    if (n < 2) return { r: 0, label: "Low" };
    const mean = (arr) => arr.reduce((a,b)=>a+b,0)/arr.length;
    const mx = mean(xs), my = mean(ys);
    const sx = Math.sqrt(xs.reduce((a,x)=>a+(x-mx)*(x-mx),0)/(n-1));
    const sy = Math.sqrt(ys.reduce((a,y)=>a+(y-my)*(y-my),0)/(n-1));
    if (sx===0 || sy===0) return { r: 0, label: "Low" };
    const cov = xs.reduce((a,_,i)=>a+((xs[i]-mx)*(ys[i]-my)),0)/(n-1);
    const r = cov/(sx*sy);
    const abs = Math.abs(r);
    const label = abs>0.6?"High":abs>0.3?"Medium":"Low";
    return { r, label };
  })();

  // ===== Campaign-level recommendations (text-only) =====
  const MIN_PAYERS = 5;
  const pauseCandidates = campaignData
    .filter(c => (c.newPayers90 || 0) >= MIN_PAYERS && c.ltvCac90 > 0 && c.ltvCac90 < 1.5)
    .sort((a,b)=> a.ltvCac90 - b.ltvCac90);
  const scaleCandidates = campaignData
    .filter(c => (c.newPayers90 || 0) >= MIN_PAYERS && c.ltvCac90 >= 3)
    .sort((a,b)=> b.ltvCac90 - a.ltvCac90);

  const PIE_COLORS = ["#60a5fa", "#f472b6", "#34d399"]; // pie fallback

  return (
    <div className="p-6 space-y-6">
      {/* ===== Filter Bar ===== */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-end">
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">From</label>
          <input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="border rounded-md px-2 py-1" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">To</label>
          <input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="border rounded-md px-2 py-1" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">Platform</label>
          <select value={platformFilter} onChange={(e)=>setPlatformFilter(e.target.value)} className="border rounded-md px-2 py-1">
            <option value="all">All</option>
            <option value="meta">Meta</option>
            <option value="google">Google</option>
            <option value="tiktok">TikTok</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500">Objective</label>
          <select value={objectiveFilter} onChange={(e)=>setObjectiveFilter(e.target.value)} className="border rounded-md px-2 py-1">
            <option value="all">All</option>
            <option value="awareness">Awareness</option>
            <option value="leads">Leads</option>
            <option value="conversion">Conversion</option>
          </select>
        </div>
        <Button className="ml-auto">Apply</Button>
      </div>

      {/* ===== Business Impact Panel (delta vs previous 30d) ===== */}
      <Card>
        <CardHeader><CardTitle>Business Impact (vs 30 hari sebelumnya)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">Spend</div><div className="text-lg font-semibold">{formatRp(current.spend)}</div><div className={`text-sm ${deltaClass(delta.spend)}`}>{delta.spend>=0?"▲":"▼"} {formatPct(Math.abs(delta.spend))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">CPL</div><div className="text-lg font-semibold">{formatRp(cpl)}</div><div className={`text-sm ${deltaClass(delta.cpl)}`}>{delta.cpl>=0?"▲":"▼"} {formatPct(Math.abs(delta.cpl))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">CAC 90d</div><div className="text-lg font-semibold">{formatRp(current.cac90)}</div><div className={`text-sm ${deltaClass(delta.cac90)}`}>{delta.cac90>=0?"▲":"▼"} {formatPct(Math.abs(delta.cac90))}</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-xs text-gray-500">LTV:CAC 90d</div><div className={`text-lg font-semibold ${ratioClass(current.ltvCac90)}`}>{formatRatio(current.ltvCac90)}</div><div className={`text-sm ${deltaClass(delta.ltvCac90, true)}`}>{delta.ltvCac90>=0?"▲":"▼"} {formatPct(Math.abs(delta.ltvCac90))}</div></div>
        </CardContent>
      </Card>

      {/* ===== Topline Overview ===== */}
      <Card>
        <CardHeader>
          <CardTitle>Global Marketing Performance</CardTitle>
        </CardHeader>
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

      {/* ===== Global Cost & Quality Ratios ===== */}
      <Card>
        <CardHeader><CardTitle>Global Cost & Quality Ratios</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPC</div><div className="text-2xl font-semibold">{formatRp(globalRatios.spend / Math.max(1, globalRatios.clicks))}</div><div className="text-xs text-gray-500">Spend / Click</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPL</div><div className="text-2xl font-semibold">{formatRp(cpl)}</div><div className="text-xs text-gray-500">Spend / Lead</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Avg CPM</div><div className="text-2xl font-semibold">{formatRp(cpm)}</div><div className="text-xs text-gray-500">Spend per 1,000 Impr.</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">Depth‑3 Ratio</div><div className="text-2xl font-semibold">{depth3Ratio.toFixed(1)}%</div><div className="text-xs text-gray-500">Depth‑3 / Leads</div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500">LPV Rate</div><div className="text-2xl font-semibold">{lpvRate.toFixed(1)}%</div><div className="text-xs text-gray-500">LPV = Landing Page View · LPV / Click</div></div>
        </CardContent>
      </Card>

      {/* ===== Unit Economics Global (90/180/365) ===== */}
      <Card>
        <CardHeader><CardTitle>Unit Economics — All Platforms</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">90 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(globalCAC90)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(globalLTV90)}</b></div><div className={`text-sm ${ratioClass(globalLtvToCac90)}`}>LTV:CAC: <b>{formatRatio(globalLtvToCac90)}</b></div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">180 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(globalCAC180)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(globalLTV180)}</b></div><div className={`text-sm ${ratioClass(globalLtvToCac180)}`}>LTV:CAC: <b>{formatRatio(globalLtvToCac180)}</b></div></div>
          <div className="p-4 bg-gray-50 rounded-xl shadow-sm"><div className="text-sm text-gray-500 mb-1">365 hari</div><div className="text-sm">Avg CAC: <b>{formatRp(globalCAC365)}</b></div><div className="text-sm">Avg LTV: <b>{formatRp(globalLTV365)}</b></div><div className={`text-sm ${ratioClass(globalLtvToCac365)}`}>LTV:CAC: <b>{formatRatio(globalLtvToCac365)}</b></div></div>
        </CardContent>

        {/* ROAS (Payback Ratio) Trend */}
        <div className="px-6 pb-6">
          <div className="text-sm font-medium mb-2">ROAS (Payback Ratio) Trend</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={paybackSeries}><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="payback" name="ROAS" strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
          <div className="text-xs text-gray-600 mt-2">Cara baca: ROAS = Revenue/Ad Spend. ROAS &gt; 1 = revenue &gt; spend. ROI = ROAS − 1. <i>Payback period</i> = hari hingga ROAS kumulatif ≥ 1. Kombinasikan dengan LTV:CAC (90/180/365) untuk keputusan scale.</div>
        </div>
      </Card>

      <Tabs defaultValue="unit">
        <TabsList className="grid grid-cols-8 w-full">
          <TabsTrigger value="objective">By Objective</TabsTrigger>
          <TabsTrigger value="objective-platform">Objective × Platform</TabsTrigger>
          <TabsTrigger value="platform">By Platform</TabsTrigger>
          <TabsTrigger value="unit">Unit Economics</TabsTrigger>
          <TabsTrigger value="efficiency">Cost Drivers</TabsTrigger>
          <TabsTrigger value="correlation">Advanced</TabsTrigger>
          <TabsTrigger value="audience">Audience Insight</TabsTrigger>
          <TabsTrigger value="leads">Lead Details</TabsTrigger>
        </TabsList>

        {/* Objective Tab */}
        <TabsContent value="objective">
          <Card>
            <CardHeader><CardTitle>Cross-Objective Summary</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={crossObjectiveData}><XAxis dataKey="objective" /><YAxis /><Tooltip /><Legend /><Bar dataKey="impressions" name="Impressions" /><Bar dataKey="reach" name="Reach" /></BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Objective × Platform */}
        <TabsContent value="objective-platform">
          <Card>
            <CardHeader><CardTitle>Objective × Platform (Grouped)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={objectivePlatformData}><XAxis dataKey="objective" /><YAxis /><Tooltip /><Legend /><Bar dataKey="meta" name="Meta" /><Bar dataKey="google" name="Google" /><Bar dataKey="tiktok" name="TikTok" /></BarChart>
              </ResponsiveContainer>
              <div className="text-xs text-gray-600 mt-2">Pilih objective, lihat kontribusi tiap platform untuk deteksi anomali alokasi.</div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Platform Tab */}
        <TabsContent value="platform">
          <Card>
            <CardHeader><CardTitle>Platform Comparison & Ratios</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={summaryData}><XAxis dataKey="platform" /><YAxis /><Tooltip /><Legend /><Bar dataKey="leads" name="Leads" /><Bar dataKey="spend" name="Spend" /></BarChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {perPlatform.map((p) => (
                  <div key={p.platform} className="p-4 bg-gray-50 rounded-xl shadow-sm">
                    <div className="text-sm font-medium text-gray-700">{p.platform}</div>
                    <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                      <div><div className="text-gray-500">CPC</div><div className="font-semibold">{formatRp(p.cpcP)}</div></div>
                      <div><div className="text-gray-500">CPM</div><div className="font-semibold">{formatRp(p.cpmP)}</div></div>
                      <div><div className="text-gray-500">CPL</div><div className="font-semibold">{formatRp(p.cpl)}</div></div>
                      <div><div className="text-gray-500">Depth‑3%</div><div className="font-semibold">{p.depth3Pct.toFixed(1)}%</div></div>
                      <div><div className="text-gray-500">LPV%</div><div className="font-semibold">{p.lpvPct.toFixed(1)}%</div></div>
                      <div className="col-span-2 border-t pt-2 text-gray-700 font-medium">Unit Economics</div>
                      <div><div className="text-gray-500">CAC 90d</div><div className="font-semibold">{formatRp(p.cac90)}</div></div>
                      <div><div className="text-gray-500">LTV 90d</div><div className="font-semibold">{formatRp(p.ltv90Avg || 0)}</div></div>
                      <div><div className="text-gray-500">LTV:CAC 90d</div><div className={`font-semibold ${ratioClass(p.ltvCac90)}`}>{formatRatio(p.ltvCac90)}</div></div>
                      <div><div className="text-gray-500">CAC 180d</div><div className="font-semibold">{formatRp(p.cac180)}</div></div>
                      <div><div className="text-gray-500">LTV 180d</div><div className="font-semibold">{formatRp(p.ltv180Avg || 0)}</div></div>
                      <div><div className="text-gray-500">LTV:CAC 180d</div><div className={`font-semibold ${ratioClass(p.ltvCac180)}`}>{formatRatio(p.ltvCac180)}</div></div>
                      <div><div className="text-gray-500">CAC 365d</div><div className="font-semibold">{formatRp(p.cac365)}</div></div>
                      <div><div className="text-gray-500">LTV 365d</div><div className="font-semibold">{formatRp(p.ltv365Avg || 0)}</div></div>
                      <div><div className="text-gray-500">LTV:CAC 365d</div><div className={`font-semibold ${ratioClass(p.ltvCac365)}`}>{formatRatio(p.ltvCac365)}</div></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Unit Economics Tab */}
        <TabsContent value="unit">
          <Card>
            <CardHeader><CardTitle>Unit Economics — Platform & Campaign</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="text-sm font-medium mb-2">LTV:CAC per Platform (90/180/365)</div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={perPlatform.map(p=>({ platform:p.platform, ltvCac90:p.ltvCac90, ltvCac180:p.ltvCac180, ltvCac365:p.ltvCac365 }))}>
                    <XAxis dataKey="platform" /><YAxis /><Tooltip /><Legend />
                    <Bar dataKey="ltvCac90" name="90d" />
                    <Bar dataKey="ltvCac180" name="180d" />
                    <Bar dataKey="ltvCac365" name="365d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="text-sm font-medium">Top Campaigns (90d Unit Economics)</div>
              <div className="grid grid-cols-5 gap-2 text-sm p-3 bg-gray-50 rounded-xl">
                <div className="font-medium">Platform</div>
                <div className="font-medium">Campaign</div>
                <div className="font-medium">Spend</div>
                <div className="font-medium">CAC 90d</div>
                <div className="font-medium">LTV:CAC 90d</div>
                {campaignData.map((c, i) => (
                  <div key={`row-${i}`} className="contents">
                    <div>{c.platform}</div>
                    <div>{c.campaign}</div>
                    <div>{formatRp(c.spend)}</div>
                    <div>{formatRp(c.cac90)}</div>
                    <div className={ratioClass(c.ltvCac90)}>{formatRatio(c.ltvCac90)}</div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-gray-600">Catatan: rekomendasi bersifat <b>teks</b> saja (tidak ada auto‑pause/auto‑reallocate); aksi operasional dilakukan manual oleh tim. Drill‑down 180/365 hari tersedia di halaman campaign detail.</div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Drivers (simplified) */}
        <TabsContent value="efficiency">
          <Card>
            <CardHeader><CardTitle>Cost Drivers</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl shadow-sm">
                  <div className="text-xs text-gray-500">Market Cost</div>
                  <div className="text-2xl font-semibold">{formatRp(cpm)} <span className="text-sm text-gray-500">CPM</span></div>
                  <div className="text-xs text-gray-600">Interpretasi: CPM naik → kompetisi iklan meningkat/auction mahal.</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl shadow-sm">
                  <div className="text-xs text-gray-500">Funnel Health</div>
                  <div className="text-2xl font-semibold">{lpvRate.toFixed(1)}% <span className="text-sm text-gray-500">LPV%</span></div>
                  <div className="text-xs text-gray-600">Interpretasi: LPV% turun → masalah kecepatan LP/UX/CTA.</div>
                </div>
              </div>

              {/* NEW: Funnel Quality by Platform (LPV% & Depth‑3%) */}
              <div className="p-4 bg-white rounded-xl border">
                <div className="text-sm font-medium mb-2">Funnel Quality by Platform</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  {perPlatform.map(p => (
                    <div key={`fq-${p.platform}`} className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-700">{p.platform}</div>
                      <div className="mt-1 flex items-center justify-between"><span className="text-gray-500">LPV%</span><span className="font-semibold">{p.lpvPct.toFixed(1)}%</span></div>
                      <div className="mt-1 flex items-center justify-between"><span className="text-gray-500">Depth‑3%</span><span className="font-semibold">{p.depth3Pct.toFixed(1)}%</span></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md text-sm">
                <b>Recommendations (text only)</b>:
                <ul className="list-disc ml-5 mt-1 space-y-1">
                  <li>Identifikasi <b>bottom 10% ad sets</b> berdasarkan LTV:CAC 90d terendah → <i>pertimbangkan</i> untuk dipause/manual review.</li>
                  <li>Realokasi <b>~15%</b> budget dari kampanye LTV:CAC &lt; 1.5x ke platform/kampanye LTV:CAC ≥ 3x.</li>
                  <li>Jika CPM naik & CTR turun, siapkan 2–3 creative baru (hook berbeda) dan uji geo/time‑slot termurah.</li>
                </ul>
                <div className="text-xs text-gray-600 mt-2">Catatan: karena bukan Meta Partner, sistem <b>tidak</b> mengubah campaign secara otomatis.</div>
              </div>

              <Button variant="outline" onClick={()=>setShowCostDetails(!showCostDetails)}>{showCostDetails?"Hide details":"View details"}</Button>

              {showCostDetails && (
                <div className="space-y-6">
                  <div>
                    <div className="text-sm font-medium mb-1">Trend CPC / CPL / CPM</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={efficiencySeries}><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="cpc" name="CPC" strokeWidth={2} /><Line type="monotone" dataKey="cpl" name="CPL" strokeWidth={2} /><Line type="monotone" dataKey="cpm" name="CPM" strokeWidth={2} /></LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <div className="text-sm font-medium mb-1">Funnel Quality (All Platforms)</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={[{ label: "Leads", v: summaryData.reduce((a,b)=>a+b.leads,0) }, { label: "Depth‑3", v: summaryData.reduce((a,b)=>a+b.depth3,0) }, { label: "LPV", v: summaryData.reduce((a,b)=>a+b.landingViews,0) }]}><XAxis dataKey="label" /><YAxis /><Tooltip /><Bar dataKey="v" name="Count" /></BarChart>
                    </ResponsiveContainer>
                    <div className="text-xs text-gray-600 mt-2">Depth‑3 Ratio = {(depth3Ratio).toFixed(1)}% · LPV Rate = {(lpvRate).toFixed(1)}%</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced (Correlation) */}
        <TabsContent value="correlation">
          <Card>
            <CardHeader><CardTitle>Advanced — Depth‑3% vs LTV:CAC (90d)</CardTitle></CardHeader>
            <CardContent>
              <div className="text-sm mb-2">Signal Strength: <span className="px-2 py-0.5 rounded-full bg-gray-100">{corrStrength.label} (r={corrStrength.r.toFixed(2)})</span></div>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart>
                  <CartesianGrid />
                  <XAxis dataKey="depth3Pct" name="Depth‑3%" unit="%" />
                  <YAxis dataKey="ltvCac90" name="LTV:CAC" />
                  <ZAxis range={[100, 400]} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Legend />
                  <Scatter data={corrData.filter(d=>d.platform==='Meta Ads')} name="Meta Ads" fill="#3b82f6" />
                  <Scatter data={corrData.filter(d=>d.platform==='Google Ads')} name="Google Ads" fill="#10b981" />
                  <Scatter data={corrData.filter(d=>d.platform==='TikTok Ads')} name="TikTok Ads" fill="#f59e0b" />
                </ScatterChart>
              </ResponsiveContainer>
              <div className="text-xs text-gray-600 mt-2">Setiap titik merepresentasikan <b>1 platform teragregasi</b> (Meta Ads, Google Ads, TikTok Ads) pada periode terpilih—bukan ad set. Ke kanan = percakapan makin dalam; ke atas = unit economics makin bagus.</div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audience Insight Tab (Top 3 only) */}
        <TabsContent value="audience">
          <Card>
            <CardHeader><CardTitle>Audience Insight (Top 3 — Anti‑Noise)</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm font-medium mb-2">Top Age (Leads & CPL)</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={ageData}><XAxis dataKey="age" /><YAxis /><Tooltip /><Legend /><Bar dataKey="leads" name="Leads" /><Bar dataKey="cpl" name="CPL" /></BarChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2">Gender Share</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={genderData} dataKey="value" nameKey="name" outerRadius={80} label>
                        {genderData.map((entry, index) => (<Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />))}
                      </Pie>
                      <Tooltip /><Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium mb-2">Top Region by Efficiency</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={regionData}><XAxis dataKey="region" /><YAxis /><Tooltip /><Legend /><Bar dataKey="leads" name="Leads" /><Bar dataKey="cpl" name="CPL" /></BarChart>
                </ResponsiveContainer>
                <div className="text-xs text-gray-600 mt-2">Rekomendasi: scale 10–20% pada segmen CPL termurah (cek *sample size* ≥ 50 leads) & test creative khusus region top‑performer.</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lead Details Tab (CRM Drilldown) */}
        <TabsContent value="leads">
          <Card>
            <CardHeader><CardTitle>Lead Details & UTM Drilldown</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {/* Mini filters */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                <input className="border rounded-md px-2 py-1" placeholder="Search name/campaign" />
                <select className="border rounded-md px-2 py-1"><option>All Status</option><option>new</option><option>qualified</option><option>paid</option></select>
                <select className="border rounded-md px-2 py-1"><option>All Platform</option><option>Meta</option><option>Google</option><option>TikTok</option></select>
                <input className="border rounded-md px-2 py-1" placeholder="UTM Source" />
                <input className="border rounded-md px-2 py-1" placeholder="UTM Campaign" />
              </div>

              {/* Table */}
              <div className="grid grid-cols-8 gap-2 text-sm p-3 bg-gray-50 rounded-xl">
                <div className="font-medium">Date</div>
                <div className="font-medium">Name</div>
                <div className="font-medium">Platform</div>
                <div className="font-medium">Campaign</div>
                <div className="font-medium">UTM Source</div>
                <div className="font-medium">UTM Medium</div>
                <div className="font-medium">UTM Campaign</div>
                <div className="font-medium">Deposit</div>
                {leadRows.map((r, i) => (
                  <div key={`lead-${i}`} className="contents">
                    <div>{r.date}</div>
                    <div>{r.name}</div>
                    <div>{r.platform}</div>
                    <div>{r.campaign}</div>
                    <div>{r.utm_source}</div>
                    <div>{r.utm_medium}</div>
                    <div>{r.utm_campaign}</div>
                    <div>{formatRp(r.deposit)}</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2"><Button variant="outline">Export CSV</Button><Button>Open in CRM</Button></div>
              <div className="text-xs text-gray-600">Catatan: data ini berasal dari <b>CRM database</b>, bukan Ads API. Sistem tidak melakukan perubahan campaign (pause/reallocate) secara otomatis.</div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* ===== How to Read ===== */}
      <Card>
        <CardHeader><CardTitle>How to Read This Dashboard</CardTitle></CardHeader>
        <CardContent className="text-sm text-gray-700 space-y-2">
          <div><b>Business Impact</b>: panel ini menyorot perubahan metrik yang paling berdampak profit (Spend, CPL, CAC, LTV:CAC). Fokus pada kotak merah lebih dulu.</div>
          <div><b>ROAS (Payback Ratio)</b>: garis Revenue/Spend di Unit Economics menggantikan tab ROI terpisah. ROI = ROAS − 1; <i>Payback period</i> = hari sampai ROAS kumulatif ≥ 1.</div>
          <div><b>Cost Drivers</b>: lihat CPM (pasar) & LPV% (funnel) terlebih dulu. Grafik detail tersedia via tombol <i>View details</i>.</div>
          <div><b>Advanced</b>: Depth‑3% vs LTV:CAC menampilkan kekuatan sinyal (Low/Medium/High) sebagai panduan investasi chat/follow‑up.</div>
          <div><b>Compliance</b>: Rekomendasi bersifat teks; tidak ada auto‑pause/auto‑reallocate campaign.</div>
        </CardContent>
      </Card>

      {/* ===== AI Summary (Recommendations only) ===== */}
      <Card>
        <CardHeader><CardTitle>AI Summary Recommendations</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-md">⚠️ CPM global naik; <b>rekomendasi</b>: uji 2–3 creative baru & kurangi jam tayang mahal (peak hours).</div>
          <div className="p-3 bg-green-50 border-l-4 border-green-500 rounded-md">🎯 Pertimbangkan realokasi ~15% budget ke kanal/campaign dengan <b>LTV:CAC ≥ 3x</b>.</div>
          <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md">💬 Depth‑3 Ratio {depth3Ratio.toFixed(1)}%: <b>rekomendasi</b> aktifkan auto‑prompt WhatsApp (FAQ + CTA demo) untuk menaikkan kualitas percakapan.</div>

          {/* Named campaign suggestions */}
          <div className="p-3 bg-white rounded-md border text-sm">
            <div className="font-medium mb-1">Named Recommendations</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-gray-700 font-medium">Pause candidates (LTV:CAC &lt; 1.5x)</div>
                <ul className="list-disc ml-5 mt-1">
                  {pauseCandidates.length>0 ? pauseCandidates.map((c, i)=>(
                    <li key={`pause-${i}`}>{c.platform} — <b>{c.campaign}
                    </b> · LTV:CAC {c.ltvCac90.toFixed(2)}x · CAC {formatRp(c.cac90)} · Spend {formatRp(c.spend)}</li>
                  )) : <li className="text-gray-500">Tidak ada kandidat (data periode ini).</li>}
                </ul>
              </div>
              <div>
                <div className="text-gray-700 font-medium">Scale candidates (LTV:CAC ≥ 3x)</div>
                <ul className="list-disc ml-5 mt-1">
                  {scaleCandidates.length>0 ? scaleCandidates.map((c, i)=>(
                    <li key={`scale-${i}`}>{c.platform} — <b>{c.campaign}
                    </b> · LTV:CAC {c.ltvCac90.toFixed(2)}x · CAC {formatRp(c.cac90)} · Spend {formatRp(c.spend)}</li>
                  )) : (
                    <li className="text-gray-500">Belum ada yang ≥3x. Top performer saat ini: {campaignData.sort((a,b)=>b.ltvCac90-a.ltvCac90)[0]?.campaign} ({campaignData.sort((a,b)=>b.ltvCac90-a.ltvCac90)[0]?.ltvCac90.toFixed(2)}x) — <i>monitor atau optimalkan CAC</i>.</li>
                  )}
                </ul>
              </div>
            </div>
            <div className="text-xs text-gray-600 mt-2">Syarat: min payers 90d ≥ {MIN_PAYERS} untuk menghindari keputusan dari sample kecil.</div>
          </div>

          <div className="text-xs text-gray-600">Catatan: Semua rekomendasi tidak mengubah ads secara otomatis; implementasi dilakukan manual oleh tim Anda.</div>
        </CardContent>
      </Card>
    </div>
  );
}
