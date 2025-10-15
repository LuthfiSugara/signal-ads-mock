import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, ScatterChart, Scatter, CartesianGrid, ZAxis, PieChart, Pie, Cell
} from "recharts";

// Reuse minimal utils (copy from shell if needed)
const formatRp = (n) => `Rp ${Math.round(Number(n || 0)).toLocaleString()}`;
const formatRatio = (x) => (x ? `${x.toFixed(2)}x` : "-");
const ratioClass = (x) => {
  const v = Number(x || 0);
  if (!v || isNaN(v)) return "text-gray-700";
  if (v < 1) return "text-red-600";
  if (v < 3) return "text-yellow-600";
  return "text-green-600";
};

export default function SignalixTabs({
  summaryData = [],
  campaignData = [],
  crossObjectiveData = [
    { objective: "Awareness", impressions: 2100000, reach: 1350000, cpm: 3850 },
    { objective: "Leads", impressions: 980000, reach: 642000, cpm: 4500 },
    { objective: "App Install", impressions: 450000, reach: 312000, cpm: 4120 },
  ],
  objectivePlatformData = [
    { objective: "Awareness", meta: 1100000, google: 700000, tiktok: 300000 },
    { objective: "Leads", meta: 520000, google: 300000, tiktok: 160000 },
    { objective: "App Install", meta: 180000, google: 170000, tiktok: 100000 },
  ],
  efficiencySeries = [
    { date: "2025-09-30", cpc: 230, cpl: 98000, cpm: 3600 },
    { date: "2025-10-03", cpc: 255, cpl: 91000, cpm: 3720 },
    { date: "2025-10-07", cpc: 275, cpl: 112000, cpm: 4010 },
    { date: "2025-10-10", cpc: 268, cpl: 100500, cpm: 3840 },
  ],
  leadRows = [
    { date: "2025-10-10 12:21", name: "Rizky", platform: "Meta", campaign: "Uji - WB1050 | ANDRE", utm_source: "facebook", utm_medium: "cpc", utm_campaign: "wb1050_andre", deposit: 1500000, status: "new" },
    { date: "2025-10-10 13:02", name: "Sari", platform: "Google", campaign: "Search - Brand", utm_source: "google", utm_medium: "cpc", utm_campaign: "brand_search", deposit: 0, status: "qualified" },
    { date: "2025-10-11 09:44", name: "Andi", platform: "TikTok", campaign: "In-App WA Click", utm_source: "tiktok", utm_medium: "cpc", utm_campaign: "wa_click", deposit: 750000, status: "paid" },
  ],
  ageData = [{ age: "18-24", leads: 45, cpl: 95000 }, { age: "25-34", leads: 88, cpl: 78000 }, { age: "35-44", leads: 62, cpl: 81000 }],
  genderData = [{ name: "Male", value: 120 }, { name: "Female", value: 75 }],
  regionData = [{ region: "Jakarta", leads: 72, cpl: 74000 }, { region: "Surabaya", leads: 38, cpl: 88000 }, { region: "Bandung", leads: 31, cpl: 82000 }],
}) {
  // Derived per platform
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

  // Correlation data
  const corrData = perPlatform.map((p) => ({ platform: p.platform, depth3Pct: p.depth3Pct, ltvCac90: p.ltvCac90 }));

  const PIE_COLORS = ["#60a5fa", "#f472b6", "#34d399"];

  return (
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

      {/* Objective */}
      <TabsContent value="objective">
        <Card>
          <CardHeader><CardTitle>Cross-Objective Summary</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={crossObjectiveData}>
                <XAxis dataKey="objective" /><YAxis /><Tooltip /><Legend />
                <Bar dataKey="impressions" name="Impressions" /><Bar dataKey="reach" name="Reach" />
              </BarChart>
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
              <BarChart data={objectivePlatformData}>
                <XAxis dataKey="objective" /><YAxis /><Tooltip /><Legend />
                <Bar dataKey="meta" name="Meta" /><Bar dataKey="google" name="Google" /><Bar dataKey="tiktok" name="TikTok" />
              </BarChart>
            </ResponsiveContainer>
            <div className="text-xs text-gray-600 mt-2">Bandingkan kontribusi tiap platform per objective untuk deteksi anomali alokasi.</div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Platform */}
      <TabsContent value="platform">
        <Card>
          <CardHeader><CardTitle>Platform Comparison & Ratios</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={summaryData}>
                <XAxis dataKey="platform" /><YAxis /><Tooltip /><Legend />
                <Bar dataKey="leads" name="Leads" /><Bar dataKey="spend" name="Spend" />
              </BarChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {perPlatform.map((p) => (
                <div key={p.platform} className="p-4 bg-gray-50 rounded-xl shadow-sm">
                  <div className="text-sm font-medium text-gray-700">{p.platform}</div>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                    <div><div className="text-gray-500">CPC</div><div className="font-semibold">{formatRp(p.cpcP)}</div></div>
                    <div><div className="text-gray-500">CPM</div><div className="font-semibold">{formatRp(p.cpmP)}</div></div>
                    <div><div className="text-gray-500">CPL</div><div className="font-semibold">{formatRp(p.cpl)}</div></div>
                    <div><div className="text-gray-500">Depth-3%</div><div className="font-semibold">{p.depth3Pct.toFixed(1)}%</div></div>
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

      {/* Unit Economics (platform & campaign) */}
      <TabsContent value="unit">
        <Card>
          <CardHeader><CardTitle>Unit Economics — Platform & Campaign</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="text-sm font-medium mb-2">LTV:CAC per Platform (90/180/365)</div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={perPlatform.map(p=>({ platform:p.platform, ltvCac90:p.ltvCac90, ltvCac180:p.ltvCac180, ltvCac365:p.ltvCac365 }))}>
                  <XAxis dataKey="platform" /><YAxis /><Tooltip /><Legend />
                  <Bar dataKey="ltvCac90" name="90d" /><Bar dataKey="ltvCac180" name="180d" /><Bar dataKey="ltvCac365" name="365d" />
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
              {campaignData.map((c, i) => {
                const cac90 = c.newPayers90 ? c.spend / c.newPayers90 : 0;
                const ltvCac90 = cac90 ? (c.ltv90Avg || 0) / cac90 : 0;
                return (
                  <div key={`row-${i}`} className="contents">
                    <div>{c.platform}</div>
                    <div>{c.campaign}</div>
                    <div>{formatRp(c.spend)}</div>
                    <div>{formatRp(cac90)}</div>
                    <div className={ratioClass(ltvCac90)}>{formatRatio(ltvCac90)}</div>
                  </div>
                );
              })}
            </div>
            <div className="text-xs text-gray-600">Catatan: rekomendasi bersifat <b>teks</b> saja; aksi operasional dilakukan manual.</div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Cost Drivers */}
      <TabsContent value="efficiency">
        <Card>
          <CardHeader><CardTitle>Cost Drivers</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 text-xs text-gray-600">Gunakan panel ini untuk cek CPM (pasar) & LPV% (funnel) per platform pada implementasi data live Anda.</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={efficiencySeries}>
                <XAxis dataKey="date" /><YAxis /><Tooltip /><Legend />
                <Line type="monotone" dataKey="cpc" name="CPC" strokeWidth={2} />
                <Line type="monotone" dataKey="cpl" name="CPL" strokeWidth={2} />
                <Line type="monotone" dataKey="cpm" name="CPM" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Advanced — correlation */}
      <TabsContent value="correlation">
        <Card>
          <CardHeader><CardTitle>Advanced — Depth-3% vs LTV:CAC (90d)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid />
                <XAxis dataKey="depth3Pct" name="Depth-3%" unit="%" />
                <YAxis dataKey="ltvCac90" name="LTV:CAC" />
                <ZAxis range={[100, 400]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Legend />
                <Scatter data={corrData.filter(d=>d.platform==='Meta Ads')} name="Meta Ads" fill="#3b82f6" />
                <Scatter data={corrData.filter(d=>d.platform==='Google Ads')} name="Google Ads" fill="#10b981" />
                <Scatter data={corrData.filter(d=>d.platform==='TikTok Ads')} name="TikTok Ads" fill="#f59e0b" />
              </ScatterChart>
            </ResponsiveContainer>
            <div className="text-xs text-gray-600 mt-2">Tiap titik = 1 platform agregat. Kanan = percakapan makin dalam; atas = unit economics makin bagus.</div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Audience Insight */}
      <TabsContent value="audience">
        <Card>
          <CardHeader><CardTitle>Audience Insight (Top 3 — Anti-Noise)</CardTitle></CardHeader>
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
                      {genderData.map((entry, index) => (<Cell key={`cell-${index}`} fill={["#60a5fa","#f472b6","#34d399"][index % 3]} />))}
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
              <div className="text-xs text-gray-600 mt-2">Rekomendasi: scale 10–20% pada segmen CPL termurah (cek sample ≥ 50 leads).</div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Lead Details */}
      <TabsContent value="leads">
        <Card>
          <CardHeader><CardTitle>Lead Details & UTM Drilldown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <input className="border rounded-md px-2 py-1" placeholder="Search name/campaign" />
              <select className="border rounded-md px-2 py-1"><option>All Status</option><option>new</option><option>qualified</option><option>paid</option></select>
              <select className="border rounded-md px-2 py-1"><option>All Platform</option><option>Meta</option><option>Google</option><option>TikTok</option></select>
              <input className="border rounded-md px-2 py-1" placeholder="UTM Source" />
              <input className="border rounded-md px-2 py-1" placeholder="UTM Campaign" />
            </div>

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
                  <div>{r.date}</div><div>{r.name}</div><div>{r.platform}</div><div>{r.campaign}</div>
                  <div>{r.utm_source}</div><div>{r.utm_medium}</div><div>{r.utm_campaign}</div><div>{formatRp(r.deposit)}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2"><Button variant="outline">Export CSV</Button><Button>Open in CRM</Button></div>
            <div className="text-xs text-gray-600">Catatan: data ini dari <b>CRM</b>, bukan Ads API.</div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
