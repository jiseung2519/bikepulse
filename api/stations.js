// Relay for live Tashu bike counts.
// The browser calls /api/stations; this function calls the Tashu Open API with the key
// stored in the Vercel environment variable TASHU_KEY, so the key never reaches the browser.
// Vercel caches the answer for 60 seconds, so Tashu is asked at most once a minute
// however many people have the page open.

const URL = 'https://bikeapp.tashu.or.kr:50041/v1/openapi/station';
const AREA = new Set(["ST0373", "ST1341", "ST0375", "ST0763", "ST0764", "ST0191", "ST1058", "ST1021", "ST1024", "ST1172", "ST1434", "ST0374", "ST0376", "ST1443", "ST0447", "ST1468", "ST0448", "ST1346", "ST0444", "ST1030", "ST0017", "ST1450", "ST1342", "ST1449", "ST0188", "ST1354", "ST0190", "ST0377", "ST1347", "ST0189", "ST0018", "ST0369", "ST1549", "ST1550"]);   // the 34 stations used by the app

module.exports = async (req, res) => {
  const key = process.env.TASHU_KEY;
  if (!key) return res.status(500).json({ error: 'TASHU_KEY is not set in Vercel' });
  try {
    const r = await fetch(URL, {
      headers: { 'api-token': key.trim(), Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return res.status(502).json({ error: 'Tashu API refused the request', status: r.status });
    const body = await r.json();
    const list = Array.isArray(body) ? body : body.results || body.data || body.stations || [];
    const bikes = {};
    for (const s of list) {
      if (s && AREA.has(s.id)) bikes[s.id] = Number(s.parking_count) || 0;
    }
    if (!Object.keys(bikes).length) {
      return res.status(502).json({
        error: 'No known station in the Tashu answer',
        received: list.length,
        fields: list[0] ? Object.keys(list[0]) : Object.keys(body || {}),
      });
    }
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
    res.status(200).json({ when: new Date().toISOString(), bikes });
  } catch (e) {
    res.status(502).json({ error: 'Could not reach the Tashu API', detail: String((e.cause && e.cause.code) || e.name) });
  }
};
