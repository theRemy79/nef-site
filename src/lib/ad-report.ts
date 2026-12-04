import { database, ensureAdvertising } from "./ad-store";
export async function advertisingReport(payload: any) {
  const db = await database();
  await ensureAdvertising(db);
  const since = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const [metrics, rotations, campaigns, flights] = await Promise.all([
    db
      .prepare(
        `SELECT campaign,placement,scope,demo,SUM(served) served,SUM(viewable) viewable,SUM(clicks) clicks FROM ad_daily WHERE day>=? GROUP BY campaign,placement,scope,demo ORDER BY campaign,placement,scope`,
      )
      .bind(since)
      .all(),
    db
      .prepare(`SELECT key,seq FROM ad_rotation WHERE substr(key,-10)>=?`)
      .bind(since)
      .all(),
    payload.find({
      collection: "campaigns",
      limit: 1000,
      depth: 1,
      overrideAccess: true,
      sort: "id",
    }),
    db.prepare("SELECT id,active FROM ad_flights").all(),
  ]);
  const opportunities: Record<string, number> = {};
  for (const r of rotations.results) {
    const [demo, placement, scope] = r.key.split(":");
    const key = [demo, placement, scope].join(":");
    opportunities[key] = (opportunities[key] || 0) + r.seq;
  }
  const rows = metrics.results.map((r: any) => {
    const c = campaigns.docs.find((c: any) => c.id === r.campaign);
    const opportunitiesCount =
      opportunities[`${r.demo}:${r.placement}:${r.scope}`] || 0;
    const allocation = c?.allocations?.find(
      (a: any) => a.placement?.key === r.placement,
    );
    return {
      ...r,
      name: c?.name || c?.businessName || `Campaign ${r.campaign}`,
      targetShare: c?.deliveryModel === "exclusive" ? 100 : allocation?.share,
      opportunities: opportunitiesCount,
      actualShare: opportunitiesCount
        ? Math.round((10000 * r.served) / opportunitiesCount) / 100
        : 0,
      ctr: r.served ? Math.round((10000 * r.clicks) / r.served) / 100 : 0,
    };
  });
  return {
    since,
    until: new Date().toISOString().slice(0, 10),
    rows,
    campaigns: campaigns.docs.map((c: any) => ({
      id: c.id,
      name: c.name || c.businessName,
      advertiser: c.advertiser?.name || c.businessName,
      status: c.status,
      eligible: !!flights.results.find((f: any) => f.id === c.id)?.active,
      demo: !!c.demo,
      model: c.deliveryModel,
      package: c.packageType,
      startsAt: c.startsAt,
      endsAt: c.endsAt,
      allocations: (c.allocations || []).map((a: any) => ({
        placement: a.placement?.name,
        share: c.deliveryModel === "exclusive" ? 100 : a.share,
      })),
    })),
    methodology:
      "Served means an ad selection response, not a person. Viewable means at least 50% of loaded artwork visible for one continuous second in a visible tab. One viewable event and click per signed delivery receipt; repeat visits count again. Basic bot/rate filtering, not independently audited measurement. Demo traffic is never commercial delivery.",
  };
}
