import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const formatRp = (n) => `Rp ${Math.round(Number(n || 0)).toLocaleString()}`;
const ratioClass = (x) => {
  const v = Number(x || 0);
  if (!v || isNaN(v)) return "text-gray-700";
  if (v < 1) return "text-red-600";
  if (v < 3) return "text-yellow-600";
  return "text-green-600";
};
const formatRatio = (x) => (x ? `${x.toFixed(2)}x` : "-");

export default function SignalixAISummary({ campaignData = [], depth3Ratio = 0, minPayers = 5 }) {
  const pauseCandidates = campaignData
    .map(c => {
      const cac90 = c.newPayers90 ? c.spend / c.newPayers90 : 0;
      const ltvCac90 = cac90 ? (c.ltv90Avg || 0) / cac90 : 0;
      return { ...c, cac90, ltvCac90 };
    })
    .filter(c => (c.newPayers90 || 0) >= minPayers && c.ltvCac90 > 0 && c.ltvCac90 < 1.5)
    .sort((a,b)=> a.ltvCac90 - b.ltvCac90);

  const scaleCandidates = campaignData
    .map(c => {
      const cac90 = c.newPayers90 ? c.spend / c.newPayers90 : 0;
      const ltvCac90 = cac90 ? (c.ltv90Avg || 0) / cac90 : 0;
      return { ...c, cac90, ltvCac90 };
    })
    .filter(c => (c.newPayers90 || 0) >= minPayers && c.ltvCac90 >= 3)
    .sort((a,b)=> b.ltvCac90 - a.ltvCac90);

  const top = [...campaignData]
    .map(c => {
      const cac90 = c.newPayers90 ? c.spend / c.newPayers90 : 0;
      const ltvCac90 = cac90 ? (c.ltv90Avg || 0) / cac90 : 0;
      return { ...c, cac90, ltvCac90 };
    })
    .sort((a,b)=> b.ltvCac90 - a.ltvCac90)[0];

  return (
    <Card>
      <CardHeader><CardTitle>AI Summary Recommendations</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-md">
          ⚠️ Perhatikan kampanye dengan CTR rendah & CPM naik — siapkan 2–3 creative baru dan uji jam tayang murah.
        </div>
        <div className="p-3 bg-green-50 border-l-4 border-green-500 rounded-md">
          🎯 Pertimbangkan realokasi ~15% budget ke kanal/campaign dengan <b>LTV:CAC ≥ 3x</b>.
        </div>
        <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md">
          💬 Depth-3 Ratio {depth3Ratio.toFixed(1)}%: aktifkan auto-prompt WhatsApp (FAQ + CTA demo) untuk menaikkan kualitas percakapan.
        </div>

        <div className="p-3 bg-white rounded-md border text-sm">
          <div className="font-medium mb-1">Named Recommendations</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="text-gray-700 font-medium">Pause candidates (LTV:CAC &lt; 1.5x)</div>
              <ul className="list-disc ml-5 mt-1">
                {pauseCandidates.length>0 ? pauseCandidates.map((c, i)=>(
                  <li key={`pause-${i}`}>{c.platform} — <b>{c.campaign}</b> · LTV:CAC {c.ltvCac90.toFixed(2)}x · CAC {formatRp(c.cac90)} · Spend {formatRp(c.spend)}</li>
                )) : <li className="text-gray-500">Tidak ada kandidat (data periode ini).</li>}
              </ul>
            </div>
            <div>
              <div className="text-gray-700 font-medium">Scale candidates (LTV:CAC ≥ 3x)</div>
              <ul className="list-disc ml-5 mt-1">
                {scaleCandidates.length>0 ? scaleCandidates.map((c, i)=>(
                  <li key={`scale-${i}`}>{c.platform} — <b>{c.campaign}</b> · LTV:CAC {c.ltvCac90.toFixed(2)}x · CAC {formatRp(c.cac90)} · Spend {formatRp(c.spend)}</li>
                )) : (
                  <li className="text-gray-500">
                    Belum ada yang ≥3x. Top performer: {top?.campaign} ({top ? top.ltvCac90.toFixed(2) : "-"}x) — <i>monitor/optimalkan CAC</i>.
                  </li>
                )}
              </ul>
            </div>
          </div>
          <div className="text-xs text-gray-600 mt-2">Syarat: min payers 90d ≥ {minPayers} untuk menghindari keputusan dari sample kecil. Rekomendasi bersifat teks (no auto-pause/reallocate).</div>
        </div>
      </CardContent>
    </Card>
  );
}
