// SEO landing pages generated from data/bench.json + data/competitors.json.
// Prices live in those two files only, so these pages never drift from the rest of the site.
const fs = require('fs');
const path = require('path');

const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const stars = s => '★'.repeat(Math.floor(s)) + (s % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.floor(s) - (s % 1 >= 0.5 ? 1 : 0));
const rating = s => `<span class="stars">${stars(s)}</span> <span class="rating-num">${s.toFixed(1)}/5</span>`;
const buyAttr = u => u.startsWith('mailto:') ? '' : ' rel="sponsored nofollow" target="_blank"';
// 3-year cost for n radios: hardware (smallest pack) + renewals for years 2 and 3, or 36 months of service
const threeYr = (c, n) => n * (c.hw + (c.upfrontExtra || 0)) + n * (c.renew || 0) * 2 + n * (c.monthly || 0) * 36;

const CSS = `<style>
  .vs{display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:16px;margin:20px 0 6px;}
  .vs-card{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden;display:flex;flex-direction:column;}
  .vs-card img{width:100%;height:230px!important;max-height:230px;object-fit:cover;object-position:center 35%;display:block;}
  .vs-card>div{padding:16px;display:flex;flex-direction:column;flex:1;}
  .vs-card h3{font-size:1.2rem;margin:6px 0;}
  .vs-card h3 a{color:var(--text);}
  .vs-card p{font-size:.88rem;margin:8px 0 12px;flex:1;}
  .vs-card .btn{width:100%;text-align:center;}
  .win{font:600 .82rem/1 var(--mono);color:var(--accent);}
  .tblx{overflow-x:auto;margin:14px 0;}
  .ct{width:100%;min-width:620px;font-size:.9rem;border:1px solid var(--line);border-radius:8px;background:var(--card);}
  .ct th{font:700 .88rem/1.2 var(--sans);color:var(--sub);text-align:left;padding:12px 14px;background:var(--card2);border-bottom:1px solid var(--line2);}
  .ct td{padding:11px 14px;border-bottom:1px solid var(--line);color:var(--sub);vertical-align:top;}
  .ct td:first-child{font:600 .74rem/1.4 var(--mono);color:var(--text);}
  .ct tr:last-child td{border-bottom:none;}
  .ct .w{color:var(--text);background:rgba(240,185,85,.06);}
  .ct .mono{font-family:var(--mono);color:var(--text);white-space:nowrap;}
  .updated{font:500 .72rem/1.4 var(--mono);color:var(--m2);}
  .faq-item{padding:14px 0;border-bottom:1px solid var(--line);}
  .faq-item h3{font-size:1.05rem;margin-bottom:6px;}
  .faq-item p{margin:0;}
  .facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;}
  .facts div{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:14px 16px;}
  .facts b{display:block;font:600 .82rem/1.2 var(--mono);color:var(--m2);margin-bottom:6px;}
  .facts p{margin:0;font-size:.9rem;color:var(--text);}
  .rank{display:grid;grid-template-columns:44px 150px 1fr;gap:20px;padding:26px 0;border-bottom:1px solid var(--line);}
  .rank:last-child{border-bottom:none;}
  .rank-n{font:700 1.6rem/1 var(--mono);color:var(--accent);}
  .rank img{width:150px;height:200px;object-fit:cover;border-radius:8px;border:1px solid var(--line2);}
  .rank h3{font-size:1.35rem;margin:6px 0 8px;}
  .rank h3 a{color:var(--text);}
  .rank dl{display:grid;grid-template-columns:110px 1fr;gap:6px 12px;margin:14px 0;font-size:.9rem;}
  .rank dt{font:600 .82rem/1.6 var(--mono);color:var(--m2);}
  .rank dd{margin:0;color:var(--sub);}
  .rank-cta{display:flex;gap:14px;align-items:center;flex-wrap:wrap;}
  .hub{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;}
  .hub a{display:block;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px;color:var(--sub);}
  .hub a:hover{border-color:var(--accent);}
  .hub em{display:block;font:600 .82rem/1 var(--mono);color:var(--accent);font-style:normal;margin-bottom:8px;}
  .hub strong{display:block;font:700 1.08rem/1.3 var(--disp);color:var(--text);margin-bottom:6px;}
  .hub span{font-size:.88rem;}
  .note{font-size:.86rem;color:var(--m2);}
  .pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin-top:16px;}
  .pairs > div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;}
  .pairs h3{font-size:1.02rem;margin-bottom:8px;}
  .pairs ul{list-style:none;}
  .pairs li{padding:5px 0;border-top:1px solid var(--line);font-size:.94rem;}
  .pairs li:first-child{border-top:none;}
  .gl div{display:grid;grid-template-columns:230px 1fr;gap:18px;padding:16px 0;border-bottom:1px solid var(--line);scroll-margin-top:90px;}
  .gl dt{font:700 1.02rem/1.4 var(--sans);color:var(--text);}
  .gl dd{color:var(--sub);}
  .vs-card .btn{margin-top:auto;}
  @media(max-width:620px){.gl div{grid-template-columns:1fr;gap:4px;}}
  @media(max-width:620px){.rank{grid-template-columns:1fr;}.rank img{width:120px;height:160px;}.rank dl{grid-template-columns:1fr;}}
</style>`;

const GTAG = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-QHPFB16VF4"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-QHPFB16VF4');
</script>`;

function page({ SITE, BUILD_DATE, slug, title, desc, crumb, img, faq, extraSchema = [], body }) {
  const url = `${SITE}/guides/${slug}.html`;
  const schema = [
    { "@context": "https://schema.org", "@type": "Article", "headline": title, "dateModified": BUILD_DATE, "author": { "@type": "Person", "name": "Michael Smith" }, "publisher": { "@type": "Organization", "name": "POC Radio HQ" }, "mainEntityOfPage": url },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/" },
      { "@type": "ListItem", "position": 2, "name": "Compare", "item": `${SITE}/guides/poc-radio-comparisons.html` },
      { "@type": "ListItem", "position": 3, "name": crumb, "item": url }] },
    ...(faq && faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq.map(([q, a]) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a.replace(/<[^>]+>/g, '') } })) }] : []),
    ...extraSchema
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta property="og:image" content="${SITE}/${img}">
<link rel="stylesheet" href="../styles.css">
${schema.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
${CSS}
${GTAG}
</head>
<body>
<header></header>
<div class="wrap">
  <div class="breadcrumb"><a href="../index.html">Home</a> / <a href="./poc-radio-comparisons.html">Compare</a> / ${crumb}</div>
${body}
${faq && faq.length ? `  <section class="block">
    <h2>Questions</h2>
    ${faq.map(([q, a]) => `<div class="faq-item"><h3>${q}</h3><p>${a}</p></div>`).join('\n    ')}
  </section>` : ''}
  <section class="block" style="border-bottom:none;">
    <h2>Keep comparing</h2>
    <div class="related">
      <a href="./best-poc-radios.html">Best PoC radios of 2026</a>
      <a href="./poc-radio-comparisons.html">All comparisons</a>
      <a href="./poc-radio-subscription-costs.html">Subscription costs</a>
      <a href="../index.html#bench">The Bench</a>
      <a href="../deals.html">Current deals</a>
    </div>
    <p style="font-size:.82rem;margin-top:18px;">Some links are affiliate links. <a href="../affiliate-disclosure.html">Disclosure</a>.</p>
  </section>
</div>
<footer></footer>
</body>
</html>
`;
}

function card(r, label, text) {
  return `<div class="vs-card">
        <a href="../${r.path}"><img src="../${r.img}" width="480" height="640" loading="lazy" alt="${r.name} PoC radio"></a>
        <div>
          <span class="win">${label}</span>
          <h3><a href="../${r.path}">${r.name}</a></h3>
          ${rating(r.score)}
          <p>${text}</p>
          <a class="btn" href="${r.buy}"${buyAttr(r.buy)}>${r.buyLabel} (${r.price})</a>
        </div>
      </div>`;
}

// ── "X alternatives" page for an untested brand ──
function alternativesPage(ctx, key, cfg) {
  const { bench, comp } = ctx;
  const c = comp[key];
  const by = Object.fromEntries(bench.tested.map(r => [r.slug, r]));
  const picks = cfg.picks.map(([slug, label, why]) => {
    if (!by[slug]) throw new Error(`alternatives ${key}: ${slug} is not bench tested`);
    return { r: by[slug], label, why };
  });
  const n = 4;
  const theirs = threeYr(c, n);
  const rows = picks.filter(p => p.r.cost).map(p => ({ r: p.r, y3: threeYr(p.r.cost, n) })).sort((a, b) => a.y3 - b.y3);
  const cheapest = rows[0];
  const body = `
  <div class="review-hero">
    <span class="badge">Alternatives, picks bench tested</span>
    <h1>${cfg.h1}</h1>
    <p class="updated">Updated ${c.checked || comp.checked}. By Michael Smith, KM7FMJ</p>
    <p style="max-width:65ch;margin-top:14px;">${cfg.intro}</p>
    <div class="verdict-box" style="margin-top:18px;"><p style="margin:0;"><strong>Short answer:</strong> ${cfg.short(cheapest, theirs, money)}</p></div>
  </div>

  <section class="block">
    <h2>${c.model} at a glance</h2>
    <p class="note">We haven't tested ${c.name} radios. Everything in this box comes from ${c.name}'s own product page, checked ${c.checked || comp.checked}. <a href="${c.site}" target="_blank" rel="noopener">See ${c.name}'s listing</a>${c.amazon ? ` or <a href="${c.amazon}" rel="sponsored nofollow" target="_blank">check it on Amazon</a>` : ''}.</p>
    <div class="facts">${c.facts.map(([k, v]) => `<div><b>${k}</b><p>${v}</p></div>`).join('')}</div>
  </section>

  <section class="block">
    <h2>3-year cost for ${n} radios</h2>
    <p>Hardware at the smallest pack price plus each brand's published service cost for three years. ${c.monthly ? `${c.name} bills service monthly from day one, so its total includes 36 months.` : 'Year one of service is included with every radio here.'}</p>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Radio</th><th>Hardware each</th><th>Service after purchase</th><th>3-year total, ${n} radios</th><th>Per radio / month</th></tr></thead>
      <tbody>
        <tr><td>${c.model}<br><span class="note">not tested</span></td><td class="mono">${money(c.hw + (c.upfrontExtra || 0))}</td><td>${c.renewText}</td><td class="mono">${money(theirs)}</td><td class="mono">${money(theirs / n / 36)}</td></tr>
        ${rows.map(x => `<tr><td><a href="../${x.r.path}">${x.r.name}</a></td><td class="mono">${money(x.r.cost.hw)}</td><td>${x.r.cost.renew ? `${money(x.r.cost.renew)} per radio per year after year 1` : 'No renewal (seller lists lifetime data)'}</td><td class="mono${x === cheapest ? ' w' : ''}">${money(x.y3)}</td><td class="mono">${money(x.y3 / n / 36)}</td></tr>`).join('\n        ')}
      </tbody>
    </table></div>
    <p class="note">${c.name} prices checked ${c.checked || comp.checked}; tested radio prices from our reviews. ${cfg.costNote || ''}</p>
  </section>

  <section class="block">
    <h2>The alternatives we've tested</h2>
    <div class="vs">${picks.map(p => card(p.r, p.label, p.why)).join('')}</div>
  </section>

  <section class="block">
    <h2>When to stick with ${c.name}</h2>
    <ul>${c.stayIf.map(s => `<li>${s}</li>`).join('')}</ul>
    <p>${cfg.fair}</p>
  </section>
`;
  return page({ ...ctx, slug: cfg.slug, title: cfg.title, desc: cfg.desc, crumb: cfg.crumb, img: picks[0].r.img, faq: cfg.faq(cheapest, theirs, money), body,
    extraSchema: [{ "@context": "https://schema.org", "@type": "ItemList", "name": cfg.h1, "itemListElement": picks.map((p, i) => ({ "@type": "ListItem", "position": i + 1, "name": p.r.name, "url": `${ctx.SITE}/${p.r.path}` })) }] });
}

function buildSeoPages({ distDir, bench, SITE, BUILD_DATE }) {
  const comp = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/competitors.json'), 'utf8'));
  const ctx = { bench, comp, SITE, BUILD_DATE };
  const by = Object.fromEntries(bench.tested.map(r => [r.slug, r]));
  const out = path.join(distDir, 'guides');
  fs.mkdirSync(out, { recursive: true });
  const pages = [];
  const write = (slug, html) => { fs.writeFileSync(path.join(out, slug + '.html'), html); pages.push(slug); };
  const y3 = (slug, n = 4) => money(threeYr(by[slug].cost, n));

  // 1. Rapid Radios alternatives
  const rr = comp['rapid-radios'];
  write('rapid-radios-alternatives', alternativesPage(ctx, 'rapid-radios', {
    slug: 'rapid-radios-alternatives',
    crumb: 'Rapid Radios alternatives',
    title: 'Rapid Radios Alternatives: Cheaper Walkie Talkies, Tested',
    desc: `Rapid Radios G1 costs ${rr.priceText.split(' (')[0]} and renews at $50 a radio. These hands-on tested nationwide PoC radios cost less to buy and to keep running.`,
    h1: 'Rapid Radios alternatives',
    intro: `Rapid Radios is one of the best-known names in nationwide walkie talkies, and the G1 sells for ${rr.priceText}. That's roughly three times what the cheapest radios on our bench cost, and renewal is $50 a radio a year. Below: what the G1 offers on paper, what four radios cost over three years, and the tested radios we'd look at first.`,
    short: (ch, theirs) => `four Rapid Radios G1s come to about ${money(theirs)} over three years at the 2-pack price. Four ${ch.r.name}s come to about ${money(threeYr(ch.r.cost, 4))}, and the Radtel P8, our best-sounding radio, about ${y3('radtel-p8')}. Unless you need what Rapid Radios uniquely offers (below), a tested alternative saves most of that money.`,
    costNote: 'Rapid Radios auto-pay lowers renewal to $40, which brings four G1s to about ' + money(4 * rr.hw + 4 * 40 * 2) + '. Buying the 4-pack ($699) instead of two 2-packs saves another $99.',
    picks: [
      ['radtel-p8', 'Best overall swap', 'Clear, loud audio and a solid zinc-alloy body, SIMs included for year one and about $10 a radio to renew. Measured 1 to 2 seconds of PTT delay, tied for quickest on our bench.'],
      ['alervites-at1', 'No renewal fee, 2 s delay', 'Baofeng\'s PoC radio: a 3-year data plan is included and the sellers say renewal after that costs nothing. We talked Arizona to Pennsylvania with clear audio and measured about 2 seconds of delay.'],
      ['tidradio-td-m2-pro', 'Works with no signal', 'A second PTT button talks on license-free FRS with no network, which Rapid Radios can\'t do. $9.99 a year to renew; about 3 seconds of delay.'],
      ['herda-hp1', 'Smallest and loudest for size', 'At 63 g it disappears on a neck strap, and the 2W speaker carries. Renewal is $25 a year, half of Rapid Radios, with 1 to 2 seconds of delay.']
    ],
    fair: 'Rapid Radios also lists a large 8800 mAh battery on the G1, which, if it holds up, would outlast the radios we\'ve tested, and the new R1 adds Wi-Fi backup for when towers are down. We can\'t confirm either until we test one; we\'ve asked Rapid Radios for review units.',
    faq: (ch, theirs) => [
      ['Is there a cheaper alternative to Rapid Radios?', `Yes. The radios on our bench cost about $61 to $95 a radio against about $200 for a Rapid Radios G1 at the 2-pack price. Over three years, four ${ch.r.name}s cost about ${money(threeYr(ch.r.cost, 4))} and four Radtel P8s about ${y3('radtel-p8')}, against about ${money(theirs)} for four G1s.`],
      ['How much does Rapid Radios cost per year after the first year?', `Rapid Radios lists renewal at $50 per radio per year, or $40 per radio per year with auto-pay. The first year of service is included.`],
      ['Is Rapid Radios in stock?', `When we checked on ${rr.checked}, every G1 and R1 pack showed as sold out on Rapid Radios' own site. Check their site for restock dates, or see the tested alternatives on this page.`],
      ['What is the Rapid Radios R1?', 'Rapid Radios\' newer model: $399 for one radio or $699 for two, IPX6 water resistance, LTE plus Wi-Fi backup, paging and groups up to 200 users, per Rapid Radios\' product page. Renewal is the same $50 per radio per year after year one.'],
      ['Have you tested Rapid Radios?', 'Not yet. Everything we say about Rapid Radios comes from its own product pages. Every alternative on this page was tested by hand.']
    ]
  }));

  // 2. PeakPTT alternatives
  const pk = comp.peakptt;
  write('peakptt-alternatives', alternativesPage(ctx, 'peakptt', {
    slug: 'peakptt-alternatives',
    crumb: 'PeakPTT alternatives',
    title: 'PeakPTT Alternatives: PoC Radios With No Monthly Fee (Tested)',
    desc: 'PeakPTT charges $24.95 a radio a month. These hands-on tested PoC radios include a year of service and renew for $0 to $25 a year.',
    h1: 'PeakPTT alternatives with no monthly fee',
    intro: `PeakPTT sells business push-to-talk: the PTT-84G is ${pk.priceText}. That monthly fee is the whole story. Over three years it costs far more than the radio itself. If you don't need PeakPTT's GPS portal and dispatch tools, the radios below do the talking part for a fraction of the price.`,
    short: (ch, theirs) => `four PeakPTT radios cost about ${money(theirs)} over three years once monthly service is counted. Four ${ch.r.name}s cost about ${money(threeYr(ch.r.cost, 4))}, and four Radtel P8s about ${y3('radtel-p8')}. Stay with PeakPTT only if you need live GPS tracking and a dispatch console.`,
    costNote: 'PeakPTT also offers leasing with $0 equipment up front and discounted airtime on 36-month terms, but doesn\'t publish those rates.',
    picks: [
      ['radtel-p8', 'Best overall swap', 'Loud, clear audio and a solid body, with year-one SIMs included and about $10 a radio a year after. No GPS on this version.'],
      ['carrborg-x13', 'No service fee ever', 'Lifetime free data from the seller: buy it once and that\'s it. Big, bright screen; slower to key up.'],
      ['wouxun-kg-wv9', 'Closest business feature set', 'Listed with GPS and SOS, and group or member calls run from the radio\'s own menu. Sold by quote through Wouxun, not retail.'],
      ['tidradio-td-m2-pro', 'Talks with no signal', 'FRS on a second PTT button keeps a crew talking in dead zones. $9.99 a year after year one.']
    ],
    fair: 'Most of the radios we\'ve tested have no fleet GPS map or dispatcher console. If your business runs on those, compare PeakPTT with the enterprise platforms in our spec overviews of the <a href="../reviews/hytera-pnc360s-review.html">Hytera PNC360S</a> and <a href="../reviews/motorola-wave-ptx-review.html">Motorola WAVE PTX</a>.',
    faq: (ch, theirs) => [
      ['How much does PeakPTT cost per month?', `PeakPTT lists unlimited nationwide push-to-talk at $24.95 per radio per month, month to month, plus a $19.95 activation fee per radio. The PTT-84G radio is $229.`],
      ['Are there PoC radios with no monthly fee?', `Yes. Most consumer PoC radios include the first year of service and then renew yearly: about $10 for the Radtel P8, $9.99 for the TIDRADIO TD-M2 Pro, $25 for the Herda HP1, and $0 for the CARRBORG X13, whose seller lists lifetime data.`],
      ['Is PeakPTT worth it?', `It can be if you need a GPS tracking portal, dispatch seats and one vendor handling everything. For talking alone, four PeakPTT radios cost about ${money(theirs)} over three years against about ${money(threeYr(ch.r.cost, 4))} for four ${ch.r.name}s.`],
      ['Have you tested PeakPTT?', 'No. PeakPTT figures come from its own product and pricing pages. Every alternative listed here was tested by hand.']
    ]
  }));

  // 3. Zello vs a PoC radio
  const z = comp.zello;
  const zWork = z.coreMonthly * 36 * 4;
  write('zello-vs-poc-radio', page({ ...ctx, slug: 'zello-vs-poc-radio', crumb: 'Zello vs PoC radio',
    title: 'Zello vs a PoC Radio: Phone App or Real Walkie Talkie?',
    desc: 'Zello turns a phone into a free walkie talkie. A PoC radio adds a real PTT button, a loud speaker and its own SIM. Who should use which, with costs.',
    img: by['radtel-p8'].img,
    faq: [
      ['Is Zello free?', `The personal Zello app is free. Zello's business plans, Zello Work, list at $${z.coreMonthly.toFixed(2)} per user per month for Core and $${z.plusMonthly.toFixed(2)} for Plus as of ${comp.checked}.`],
      ['Can a PoC radio run Zello?', 'Some can. Android-based PoC radios like the Inrico T320 can install apps such as Zello. Most budget PoC radios, including the ones on our bench, run their maker\'s own network and can\'t join Zello channels.'],
      ['Which is cheaper, Zello or a PoC radio?', `If everyone already has a smartphone, personal Zello costs nothing. For a business on Zello Work Core, four users cost about ${money(zWork)} over three years before phones. Four Radtel P8 radios cost about ${y3('radtel-p8')} including service.`],
      ['Do I need a license for Zello or a PoC radio?', 'No. Both run over cellular data or WiFi, so no FCC license is needed.']
    ],
    body: `
  <div class="review-hero">
    <span class="badge">Head to head: app vs radio</span>
    <h1>Zello vs a PoC radio</h1>
    <p class="updated">Updated ${comp.checked}. By Michael Smith, KM7FMJ</p>
    <p style="max-width:65ch;margin-top:14px;">Zello and a PoC radio do the same job: press a button, talk to your group anywhere there's signal. Zello does it on the phone you already own. A PoC radio does it on a dedicated walkie talkie with its own SIM. Which is right comes down to who's holding it.</p>
    <div class="verdict-box" style="margin-top:18px;"><p style="margin:0;"><strong>Short answer:</strong> use free Zello if everyone has a smartphone and only talks now and then. Buy PoC radios for kids, older relatives, crews in gloves, or anyone who needs a loud speaker and one button to press without unlocking a phone.</p></div>
  </div>

  <section class="block">
    <h2>Side by side</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th></th><th>Zello (phone app)</th><th>PoC radio (e.g. Radtel P8)</th></tr></thead>
      <tbody>
        <tr><td>Up-front cost</td><td class="w">$0 if you own a phone</td><td>${by['radtel-p8'].price} (Amazon, ${comp.checked})</td></tr>
        <tr><td>Ongoing cost</td><td>Personal: free. Zello Work Core: $${z.coreMonthly.toFixed(2)} per user per month</td><td class="w">Year one included, about $10 a radio a year after</td></tr>
        <tr><td>Talk button</td><td>On-screen, or a paired Bluetooth button</td><td class="w">Physical PTT, works through gloves</td></tr>
        <tr><td>Speaker</td><td>Phone speaker</td><td class="w">Dedicated radio speaker; the P8 was the loudest we tested</td></tr>
        <tr><td>Battery</td><td>Shared with everything else on the phone</td><td class="w">Its own battery; the phone stays free</td></tr>
        <tr><td>Who can use it</td><td>Anyone with a smartphone and an account</td><td class="w">Anyone who can press a button, kids included</td></tr>
        <tr><td>Channels</td><td class="w">Public and private channels, huge user base</td><td>Your own groups on the maker's network</td></tr>
        <tr><td>Extras</td><td class="w">Text, photos, location, message history</td><td>Voice first; extras vary by model</td></tr>
        <tr><td>3-yr cost, 4 users</td><td>Personal $0; Work Core about ${money(zWork)}</td><td>About ${y3('radtel-p8')} for four P8s</td></tr>
      </tbody>
    </table></div>
    <p class="note">Zello prices from <a href="${z.site}" target="_blank" rel="noopener">Zello's pricing page</a>, checked ${comp.checked}.</p>
  </section>

  <section class="block">
    <h2>Pick Zello if</h2>
    <ul>
      <li>Everyone already carries a smartphone and keeps it charged.</li>
      <li>You talk occasionally, not all shift.</li>
      <li>You want public channels, ham-style nets, or to talk to people you haven't met.</li>
      <li>You want text, photos and message history alongside voice.</li>
    </ul>
  </section>

  <section class="block">
    <h2>Pick a PoC radio if</h2>
    <ul>
      <li>Kids or older relatives need to reach you without a smartphone.</li>
      <li>Your crew wears gloves, works in noise, or can't stop to unlock a phone.</li>
      <li>You want phones free for calls, maps and cameras, with a separate battery for talking.</li>
      <li>You're handing out radios you can afford to lose: four P8s cost less than one mid-range phone.</li>
    </ul>
  </section>

  <section class="block">
    <h2>Tested radios to start with</h2>
    <div class="vs">
      ${card(by['radtel-p8'], 'Loudest audio', 'The radio we\'d hand someone moving from Zello: louder and clearer than a phone speaker, ready out of the box.')}
      ${card(by['herda-hp1'], 'Best for kids and grandparents', 'Tiny, on a neck strap, one button to talk. Closed groups only, which suits a family.')}
      ${card(by['choyong-wt2'], 'Most like a gadget', 'PoC plus analog UHF, shortwave and internet radio in one. For the person who\'d miss their phone\'s extras.')}
    </div>
    <p>Hams and hobbyists who live on Zello nets: see <a href="./poc-radio-for-hobbyists.html">PoC for hams and radio hobbyists</a> and our <a href="./best-poc-apps.html">PoC app comparison</a>.</p>
  </section>
`}));

  // 4. Best PoC radios (ranked, bench driven)
  const ranked = [...bench.tested].sort((a, b) => b.score - a.score);
  const listSchema = { "@context": "https://schema.org", "@type": "ItemList", "name": "Best PoC radios of 2026", "itemListElement": ranked.map((r, i) => ({ "@type": "ListItem", "position": i + 1, "name": r.name, "url": `${SITE}/${r.path}` })) };
  write('best-poc-radios', page({ ...ctx, slug: 'best-poc-radios', crumb: 'Best PoC radios',
    title: `Best PoC Radios of 2026: ${ranked.length} Nationwide Walkie Talkies Tested`,
    desc: `The best PoC radios of 2026, ranked from ${ranked.length} we've tested by hand: audio, build, PTT delay, renewal fees and real 3-year costs.`,
    img: ranked[0].img, extraSchema: [listSchema],
    faq: [
      ['What is the best PoC radio in 2026?', `Of the ${ranked.length} we've tested by hand, the ${ranked[0].name} ranks first: ${ranked[0].bestAt.toLowerCase()}. The best pick still depends on what you need: smallest size, a no-signal backup, or no renewal fee.`],
      ['What is the cheapest PoC radio to own?', `Of the radios we've tested with published pricing, four CARRBORG X13s cost about ${y3('carrborg-x13')} over three years because the seller lists lifetime free data. Four Radtel P8s cost about ${y3('radtel-p8')}.`],
      ['Do PoC radios have a monthly fee?', 'Most consumer PoC radios don\'t. They include a year of service, then renew yearly: about $10 for the Radtel P8, $9.99 for the TIDRADIO TD-M2 Pro and $25 for the Herda HP1. Business platforms such as PeakPTT bill monthly.'],
      ['How do you rank PoC radios?', 'Only radios we\'ve used by hand on live cell networks get a score. We rate audio, build, screen, PTT delay, setup and cost. Radios we haven\'t tested are listed separately as spec overviews with no score.']
    ],
    body: `
  <div class="review-hero">
    <span class="badge">Ranked, bench tested only</span>
    <h1>Best PoC radios of 2026</h1>
    <p class="updated">Updated ${comp.checked}. Tested by Michael Smith, KM7FMJ</p>
    <p style="max-width:65ch;margin-top:14px;">Every radio on this list was used by hand on live cell networks before it got a score. That's ${ranked.length} radios so far. Most "best PoC radio" lists are spec-sheet roundups or a brand ranking its own radios. This one isn't. Prices were checked ${comp.checked}.</p>
  </div>

  <section class="block">
    <h2>Quick picks</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Best for</th><th>Radio</th><th>Score</th><th>Price</th></tr></thead>
      <tbody>${ranked.map(r => `<tr><td>${r.badge}</td><td><a href="../${r.path}">${r.name}</a></td><td>${rating(r.score)}</td><td class="mono">${r.price}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>

  <section class="block">
    <h2>The ranking</h2>
    ${ranked.map((r, i) => `<div class="rank">
      <div class="rank-n">${i + 1}</div>
      <a href="../${r.path}"><img src="../${r.img}" width="150" height="200" loading="lazy" alt="${r.name} PoC radio"></a>
      <div>
        <span class="win">${r.badge}</span>
        <h3><a href="../${r.path}">${r.name}</a></h3>
        ${rating(r.score)}
        <p style="margin-top:12px;">${r.desc}</p>
        <dl><dt>Best at</dt><dd>${r.bestAt}</dd><dt>Watch out</dt><dd>${r.watchOut}</dd><dt>PTT delay</dt><dd>${r.ptt || 'Not timed yet'}</dd><dt>Price</dt><dd>${r.price}</dd></dl>
        <div class="rank-cta"><a class="btn" href="${r.buy}"${buyAttr(r.buy)}>${r.buyLabel}</a><a href="../${r.path}">Full review</a></div>
      </div>
    </div>`).join('\n    ')}
  </section>

  <section class="block">
    <h2>Not tested yet</h2>
    <p>These are on our radar. Each has a spec overview with no score until we've used one: ${bench.radar.map(r => `<a href="../${r.path}">${r.name}</a>`).join(', ')}. Shopping a big-name brand? See <a href="./rapid-radios-alternatives.html">Rapid Radios alternatives</a> and <a href="./peakptt-alternatives.html">PeakPTT alternatives</a>.</p>
  </section>
`}));

  // 4b. Pillar page: what is a PoC radio (targets "poc radio", "poc walkie talkie" and the common questions)
  const renewals = bench.tested.filter(r => r.cost).sort((a, b) => a.cost.renew - b.cost.renew);
  const cheapest = [...bench.tested].filter(r => r.cost).sort((a, b) => threeYr(a.cost, 4) - threeYr(b.cost, 4))[0];
  const topPick = [...bench.tested].sort((a, b) => b.score - a.score)[0];
  const wiFaq = [
    ['What is a PoC radio?', 'A PoC (push-to-talk over cellular) radio is a walkie talkie that sends your voice over the 4G LTE cell network or WiFi instead of radio-to-radio. Press the button and everyone in your group hears you, whether they are across the street or across the country, as long as both radios have signal.'],
    ['How far can a PoC radio reach?', 'Anywhere both radios have cell or WiFi signal: across a city, across states, or between countries. Range is set by network coverage, not by power or antennas. With no signal at all, a PoC radio cannot talk unless it also has a radio mode such as FRS or analog UHF.'],
    ['Do you need a license for a PoC radio?', 'No. PoC radios use cellular data like a phone, so no FCC license is needed. Only extra radio modes on some models need one: GMRS requires an FCC license, while FRS is license-free.'],
    ['Do PoC radios require a subscription?', `Most consumer PoC radios have no monthly fee. They include a SIM with service, then renew yearly: ${renewals.map(r => `${r.name} ${r.cost.renew === 0 ? '$0 (seller lists lifetime data)' : money(r.cost.renew)}`).join(', ')}. Business platforms such as PeakPTT bill monthly per radio.`],
    ['Is a PoC radio better than a phone app like Zello?', 'A phone app is free if everyone has a smartphone. A PoC radio adds a physical talk button, a louder speaker, its own battery and SIM, and works for kids or crews who should not need a phone. See our Zello vs PoC radio comparison.'],
    ['Is there a delay on PoC radios?', 'Yes. Voice travels through the network and a server, so there is a short gap after pressing talk. We measured about 1 to 2 seconds on the Radtel P8 and Herda HP1, and up to 4 to 5 seconds on the slowest radios we have timed.'],
    ['Do PoC radios have GPS?', 'Some do. GPS and SOS are common on business models (the Wouxun KG-WV9 is listed with both), while many budget radios skip GPS or sell it as a separate version, as Radtel does with the P8.'],
    ['What is the best PoC radio?', `Of the radios we have tested by hand, the ${topPick.name} ranks highest. The ${cheapest.name} is the cheapest to own over three years. See our full ranking of tested radios.`]
  ];
  write('what-is-a-poc-radio', page({ ...ctx, slug: 'what-is-a-poc-radio', crumb: 'What is a PoC radio?',
    title: 'What Is a PoC Radio? Push-to-Talk Over Cellular Explained',
    desc: 'What a PoC radio is, how push-to-talk over cellular works, range, license, real costs, delay, and how PoC compares with GMRS, ham and phone apps.',
    img: by['radtel-p8'].img, faq: wiFaq,
    extraSchema: [{ "@context": "https://schema.org", "@type": "DefinedTerm", "name": "PoC radio", "alternateName": ["Push-to-talk over cellular radio", "PTT over cellular", "network radio", "nationwide walkie talkie"], "description": wiFaq[0][1], "url": `${SITE}/guides/what-is-a-poc-radio.html` }],
    body: `
  <div class="review-hero">
    <span class="badge">Guide: the basics</span>
    <h1>What is a PoC radio?</h1>
    <p class="updated">Updated ${comp.checked}. By Michael Smith, KM7FMJ</p>
    <div class="verdict-box" style="margin-top:18px;"><p style="margin:0;"><strong>Short answer:</strong> a PoC (push-to-talk over cellular) radio is a walkie talkie that talks over the 4G LTE cell network instead of radio waves between handsets. It works like a regular walkie talkie, press and talk, but reaches anywhere both radios have signal, needs no license, and usually costs $10 to $25 a year to keep running after the first year.</p></div>
  </div>

  <section class="block">
    <h2>How push-to-talk over cellular works</h2>
    <ol>
      <li><strong>You press the talk button.</strong> The radio records your voice and sends it as data over LTE or WiFi, using the SIM card inside it.</li>
      <li><strong>A PoC server relays it.</strong> The radio maker's platform (for example GXIN, Odmaster or Ola Radio) receives the audio and knows which radios are in your group.</li>
      <li><strong>Every radio in the group plays it.</strong> They can be in the next room or another state. Distance makes no difference as long as each radio has signal.</li>
    </ol>
    <p>Because the voice takes that trip through the network, every PoC radio has a short delay. We measured about 1 to 5 seconds on the radios we have timed. <a href="./poc-radio-ptt-delay.html">PTT delay, measured</a>.</p>
  </section>

  <section class="block">
    <h2>PoC vs GMRS, ham and phone apps</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th></th><th>PoC radio</th><th>GMRS / FRS</th><th>Ham (amateur)</th><th>Phone app (Zello)</th></tr></thead>
      <tbody>
        <tr><td>Range</td><td class="w">Anywhere with cell signal</td><td>A few miles (more with repeaters)</td><td>Miles to worldwide, by band and skill</td><td class="w">Anywhere with signal</td></tr>
        <tr><td>Works with no network</td><td>No (unless dual-mode)</td><td class="w">Yes</td><td class="w">Yes</td><td>No</td></tr>
        <tr><td>License</td><td class="w">None</td><td>GMRS: FCC license; FRS: none</td><td>FCC exam</td><td class="w">None</td></tr>
        <tr><td>Ongoing cost</td><td>~$0–25 a radio per year</td><td class="w">None</td><td class="w">None</td><td>Free (personal) or per user</td></tr>
        <tr><td>Delay</td><td>About 1–2 s</td><td class="w">Near instant</td><td class="w">Near instant</td><td>About 1–2 s</td></tr>
        <tr><td>Best for</td><td>Families, road trips, crews spread out</td><td>Camping, local groups</td><td>Hobbyists, emergencies</td><td>People who all have smartphones</td></tr>
      </tbody>
    </table></div>
    <p>More: <a href="../blog/poc-vs-gmrs-how-to-decide.html">PoC vs GMRS</a>, <a href="./zello-vs-poc-radio.html">Zello vs a PoC radio</a>, <a href="./poc-radio-for-hobbyists.html">PoC for hams</a></p>
  </section>

  <section class="block">
    <h2>What a PoC radio costs</h2>
    <p>You buy the radios (usually in pairs, since you need two to talk), and most include a SIM with the first year of service. After that, renewal is yearly, not monthly, on the radios we have tested:</p>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Radio</th><th>Hardware each</th><th>Renewal after year 1</th><th>3-year cost, 4 radios</th></tr></thead>
      <tbody>${renewals.map(r => `<tr><td><a href="../${r.path}">${r.name}</a></td><td class="mono">${money(r.cost.hw)}</td><td>${r.cost.renew === 0 ? 'None (lifetime data, per seller)' : money(r.cost.renew) + ' per radio per year'}</td><td class="mono${r === cheapest ? ' w' : ''}">${money(threeYr(r.cost, 4))}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="note">Prices checked ${comp.checked}. Business platforms are different: PeakPTT, for example, charges $24.95 a radio every month. <a href="./poc-radio-subscription-costs.html">Full subscription cost guide</a>.</p>
  </section>

  <section class="block">
    <h2>Types of PoC radio</h2>
    <ul>
      <li><strong>Consumer PoC radios</strong> (Radtel P8, Herda HP1, CARRBORG X13): sold on Amazon or direct, SIM included, groups set up in an app or on the radio.</li>
      <li><strong>Dual-mode radios</strong> (TIDRADIO TD-M2 Pro, ChoYong WT2): PoC plus a license-free FRS or analog UHF mode that still works with no signal.</li>
      <li><strong>Android PoC radios</strong> (such as the Inrico T320): run apps like Zello on a radio-style handset.</li>
      <li><strong>Business and fleet radios</strong> (Hytera, Motorola WAVE PTX, PeakPTT): GPS tracking, dispatch consoles and per-user monthly plans.</li>
    </ul>
  </section>

  <section class="block">
    <h2>Pros and cons</h2>
    <div class="facts">
      <div><b>Pros</b><p>No range limit within coverage; no license; cheap yearly renewal; works through buildings and terrain that block regular radios; simple for kids and non-technical users.</p></div>
      <div><b>Cons</b><p>Needs cell or WiFi signal; 1–2 second delay; yearly renewal on most models; depends on the maker keeping its servers running; not a replacement for emergency radio when networks fail.</p></div>
    </div>
  </section>

  <section class="block">
    <h2>Which PoC radio should you get?</h2>
    <p>We only score radios we have used by hand. The highest rated so far is the <a href="../${topPick.path}">${topPick.name}</a> (${topPick.score.toFixed(1)}/5); the cheapest to own is the <a href="../${cheapest.path}">${cheapest.name}</a>. See all ${bench.tested.length} in <a href="./best-poc-radios.html">Best PoC radios of 2026</a>, or match one to your job: <a href="./best-poc-radio-for-families.html">families</a>, <a href="./best-poc-radio-for-construction.html">construction</a>, <a href="./best-poc-radio-for-delivery-drivers.html">delivery</a>, <a href="./best-poc-radio-for-security.html">security</a>, <a href="./best-poc-radio-for-events.html">events</a>.</p>
    <p>Already have one? <a href="./poc-radio-setup-guide.html">How to set up and program a PoC radio</a>.</p>
  </section>
`}));

  // 5. Comparison hub
  const hub = [
    ['Start here', 'What is a PoC radio?', 'How push-to-talk over cellular works, costs and limits.', './what-is-a-poc-radio.html'],
    ['Ranked', 'Best PoC radios of 2026', 'Every bench-tested radio, ranked.', './best-poc-radios.html'],
    ['Head to head', 'Radtel P8 vs TIDRADIO TD-M2 Pro', 'Better audio or a no-signal backup?', './radtel-p8-vs-tidradio-td-m2-pro.html'],
    ['Head to head', 'ChoYong WT2 vs TIDRADIO TD-M2 Pro', 'Two dual-mode radios, side by side.', './choyong-wt2-vs-tidradio-td-m2-pro.html'],
    ['Head to head', 'Zello vs a PoC radio', 'Phone app or real walkie talkie?', './zello-vs-poc-radio.html'],
    ['Alternatives', 'Rapid Radios alternatives', 'Tested radios for far less than the G1.', './rapid-radios-alternatives.html'],
    ['Alternatives', 'PeakPTT alternatives', 'Skip the $24.95 monthly fee.', './peakptt-alternatives.html'],
    ['Bench data', 'PoC radio PTT delay, measured', 'How long until the other radio hears you.', './poc-radio-ptt-delay.html'],
    ['Costs', 'PoC subscription costs', 'Renewal fees and 3-year team costs.', './poc-radio-subscription-costs.html'],
    ['Apps', 'Best PoC apps compared', 'Which app works with which radio.', './best-poc-apps.html'],
    ['Reference', 'PoC radio glossary', 'Plain-English terms, plus a carrier band check.', './poc-radio-glossary.html']
  ];
  const pairs = [];
  bench.tested.forEach((a, i) => bench.tested.slice(i + 1).forEach(b => pairs.push([a, b])));
  write('poc-radio-comparisons', page({ ...ctx, slug: 'poc-radio-comparisons', crumb: 'All comparisons',
    title: 'PoC Radio Comparisons: Head to Heads, Alternatives and Costs',
    desc: 'Every PoC radio comparison in one place: bench-tested head to heads, Rapid Radios and PeakPTT alternatives, Zello vs a radio, and 3-year costs.',
    img: by['radtel-p8'].img, faq: [],
    body: `
  <div class="review-hero">
    <span class="badge">Compare</span>
    <h1>PoC radio comparisons</h1>
    <p class="updated">Updated ${comp.checked}</p>
    <p style="max-width:65ch;margin-top:14px;">Head to heads between radios we've tested, honest alternatives to the big brands, and the cost math that decides most purchases.</p>
  </div>
  <section class="block">
    <div class="hub">${hub.map(([e, t, s, h]) => `<a href="${h}"><em>${e}</em><strong>${t}</strong><span>${s}</span></a>`).join('')}</div>
  </section>
  <section class="block">
    <h2>Compare any two tested radios</h2>
    <p>All ${pairs.length} pairings of the radios on our bench, each with score, PTT delay, price, renewal fees and 3-year cost side by side.</p>
    <div class="pairs">${bench.tested.map(a => `<div><h3>${a.name}</h3><ul>${pairs.filter(([x, y]) => x === a || y === a).map(([x, y]) => `<li><a href="./${x.slug}-vs-${y.slug}.html">vs ${(x === a ? y : x).name}</a></li>`).join('')}</ul></div>`).join('')}</div>
  </section>
`}));

  // 6. PTT delay data page (bench driven: only measured values, never guesses)
  const pttHi = r => Math.max(...(r.ptt.match(/\d+(\.\d+)?/g) || ['99']).map(Number));
  const pttLo = r => Math.min(...(r.ptt.match(/\d+(\.\d+)?/g) || ['99']).map(Number));
  const timed = bench.tested.filter(r => r.ptt && /\d/.test(r.ptt)).sort((a, b) => pttHi(a) - pttHi(b) || pttLo(a) - pttLo(b));
  const fastHi = timed.length ? pttHi(timed[0]) : 2, slowHi = timed.length ? pttHi(timed[timed.length - 1]) : 2;
  const fastest = timed.filter(r => pttHi(r) === fastHi).map(r => r.name);
  const untimed = bench.tested.filter(r => !(r.ptt && /\d/.test(r.ptt)));
  write('poc-radio-ptt-delay', page({ ...ctx, slug: 'poc-radio-ptt-delay', crumb: 'PTT delay, measured',
    title: 'PoC Radio PTT Delay: Measured on Radios We Tested',
    desc: 'How long after pressing PTT does the other radio hear you? Delay we measured on bench-tested PoC radios, what causes it, and how to talk around it.',
    img: by['radtel-p8'].img,
    faq: [
      ['How much delay does a PoC radio have?', `On the ${timed.length} radios we've timed, between about ${Math.min(...timed.map(pttLo))} and ${slowHi} seconds from pressing PTT to the other radio hearing you: ${timed.map(r => `${r.name} ${r.ptt.replace(/^About /, 'about ')}`).join(', ')}. Every PoC radio has some delay, because voice travels through the cell network and a server rather than radio to radio.`],
      ['Which PoC radio has the shortest delay?', `In our tests, the ${fastest.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${fastest.length > 1 ? 'were' : 'was'} quickest, at up to ${fastHi} seconds. The slowest we've timed took ${timed[timed.length - 1].ptt.replace(/^About /, 'about ').replace(' s', ' seconds')}.`],
      ['Why do PoC radios have a delay?', 'Your voice goes from the radio over the cell network to the PoC provider\'s server, then back out to every radio in the group. Each hop adds time, and a weak signal adds more. A regular walkie talkie sends straight radio to radio, so it has almost no delay.'],
      ['How do you talk on a radio with a delay?', 'Press PTT, wait about a second, then speak, and hold the button a beat after your last word. Otherwise the first and last words get clipped.'],
      ['How do you measure PTT delay?', 'We time from pressing the talk button on one radio to the other radio starting to play, with a stopwatch or on video. Radios we haven\'t timed yet are marked "not timed" rather than given a guess.']
    ],
    body: `
  <div class="review-hero">
    <span class="badge">Bench data, measured not quoted</span>
    <h1>PoC radio PTT delay, measured</h1>
    <p class="updated">Updated ${comp.checked}. Timed by Michael Smith, KM7FMJ</p>
    <p style="max-width:65ch;margin-top:14px;">PTT delay is the gap between pressing the talk button and the other radio hearing you. Spec sheets don't list it and most reviews skip it, but it decides how natural a PoC radio feels to talk on. These are the numbers we've measured ourselves.</p>
    <div class="verdict-box" style="margin-top:18px;"><p style="margin:0;"><strong>Short answer:</strong> between about ${Math.min(...timed.map(pttLo))} and ${slowHi} seconds on the radios we've timed. The quickest were the ${fastest.join(', ').replace(/, ([^,]*)$/, ' and $1')}. Press PTT, wait a beat, then talk.</p></div>
  </div>

  <section class="block">
    <h2>Measured delay by radio</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Radio</th><th>PTT delay</th><th>Our score</th><th>Price</th></tr></thead>
      <tbody>
        ${timed.map(r => `<tr><td><a href="../${r.path}">${r.name}</a></td><td class="mono${pttHi(r) === fastHi ? ' w' : ''}">${r.ptt}</td><td>${rating(r.score)}</td><td class="mono">${r.price}</td></tr>`).join('\n        ')}
        ${untimed.map(r => `<tr><td><a href="../${r.path}">${r.name}</a></td><td>${r.ptt ? r.ptt : '<span class="note">Not timed yet</span>'}</td><td>${rating(r.score)}</td><td class="mono">${r.price}</td></tr>`).join('\n        ')}
      </tbody>
    </table></div>
    <p class="note">Timed from pressing PTT on one radio to the other radio starting to play, with a stopwatch or on video. Radios tested before we started timing show "not timed yet" until we re-test them. <a href="../how-we-test.html">How we test</a>.</p>
  </section>

  <section class="block">
    <h2>Why the delay happens</h2>
    <p>A regular walkie talkie sends your voice straight to the other radio. A PoC radio sends it over the cell network to the provider's server, which relays it to every radio in your group. Each hop adds time, so some delay is built into every PoC radio. A weak signal makes it longer.</p>
  </section>

  <section class="block">
    <h2>How to talk around it</h2>
    <ul>
      <li><strong>Pause before you speak.</strong> Press PTT, count "one", then talk.</li>
      <li><strong>Hold after your last word.</strong> Let go a beat late so the end isn't clipped.</li>
      <li><strong>Brief your group.</strong> New users clip their first words for a day or two, then adjust.</li>
      <li><strong>Need instant replies?</strong> A dual-mode radio like the <a href="../${by['tidradio-td-m2-pro'].path}">TIDRADIO TD-M2 Pro</a> adds license-free FRS for short-range talk with no network.</li>
    </ul>
  </section>
`}));

  // 7. Author page (site root)
  const { AUTHOR, SOCIAL } = require('./hq-brand');
  const authorUrl = `${SITE}/michael-smith.html`;
  const person = { "@context": "https://schema.org", "@type": "ProfilePage", "url": authorUrl, "dateModified": BUILD_DATE,
    "mainEntity": { "@type": "Person", "name": AUTHOR.name, "alternateName": AUTHOR.call, "url": authorUrl, "jobTitle": "Radio reviewer and founder, POC Radio HQ",
      "description": `Licensed amateur radio operator (${AUTHOR.call}) in ${AUTHOR.where} who tests push-to-talk over cellular radios by hand for POC Radio HQ and reviews shortwave and ham radios for HQ Shortwave Radio.`,
      "hasCredential": { "@type": "EducationalOccupationalCredential", "credentialCategory": "FCC Amateur Radio License", "name": `Amateur Radio License ${AUTHOR.call}` },
      "knowsAbout": ["Push-to-Talk over Cellular radios", "Amateur radio", "Shortwave listening", "GMRS radio", "CB radio"],
      "worksFor": { "@type": "Organization", "name": "POC Radio HQ", "url": SITE + "/" },
      "sameAs": [...SOCIAL.map(s => s.url), "https://hqshortwaveradio.com"] } };
  fs.writeFileSync(path.join(distDir, 'michael-smith.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Michael Smith (${AUTHOR.call}): PoC Radio Reviewer | POC Radio HQ</title>
<meta name="description" content="Michael Smith, ${AUTHOR.call}, is a licensed ham in ${AUTHOR.where} who tests every PoC radio on POC Radio HQ by hand. His reviews, videos and how he tests.">
<link rel="canonical" href="${authorUrl}">
<meta property="og:type" content="profile">
<meta property="og:image" content="${SITE}/${by['radtel-p8'].img}">
<link rel="stylesheet" href="./styles.css">
<script type="application/ld+json">${JSON.stringify(person)}</script>
${CSS}
${GTAG}
</head>
<body>
<header></header>
<div class="wrap">
  <div class="breadcrumb"><a href="./index.html">Home</a> / <a href="./about.html">About</a> / Michael Smith</div>
  <div class="review-hero">
    <span class="badge">Reviewer, ${AUTHOR.call}</span>
    <h1>Michael Smith, ${AUTHOR.call}</h1>
    <p style="max-width:65ch;margin-top:14px;">I'm a licensed amateur radio operator in ${AUTHOR.where}. I run POC Radio HQ and <a href="https://hqshortwaveradio.com" target="_blank" rel="noopener">HQ Shortwave Radio</a>, part of the HQ Radio Network. Every radio that gets a score here, I've used myself on a live cell network. Radios I haven't tested are labelled as spec overviews and carry no score.</p>
  </div>
  <section class="block">
    <h2>Radios I've tested</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Radio</th><th>Score</th><th>Best at</th></tr></thead>
      <tbody>${bench.tested.map(r => `<tr><td><a href="./${r.path}">${r.name}</a></td><td>${rating(r.score)}</td><td>${r.bestAt}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>
  <section class="block">
    <h2>How I review</h2>
    <p>I check audio, build, screen, PTT delay, app and group setup, and the real cost of keeping a radio running after year one. Many review units are sent by manufacturers; that never buys a score, and every review lists the cons. Full details: <a href="./how-we-test.html">How we test</a> and the <a href="./affiliate-disclosure.html">affiliate disclosure</a>.</p>
  </section>
  <section class="block" style="border-bottom:none;">
    <h2>Find me</h2>
    <div class="related">${SOCIAL.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join('')}<a href="https://hqshortwaveradio.com" target="_blank" rel="noopener">HQ Shortwave Radio</a><a href="./about.html">About POC Radio HQ</a><a href="./index.html#contact">Contact</a></div>
  </section>
</div>
<footer></footer>
</body>
</html>
`);


  // 8. Pairwise head-to-heads for every pair of bench-tested radios (data-driven; hand-written pairs are skipped)
  const handMade = new Set(['radtel-p8-vs-tidradio-td-m2-pro', 'choyong-wt2-vs-tidradio-td-m2-pro']);
  const offNet = r => /FRS|UHF|VHF|PMR/.test(r.cat);
  const offNetText = r => /FRS|PMR/.test(r.cat) ? 'Yes: license-free FRS on a second PTT' : /UHF|VHF/.test(r.cat) ? 'Yes: built-in analog UHF radio' : 'No: needs cell signal';
  const renewText = r => r.cost ? (r.cost.renew === 0 ? 'None (seller lists lifetime data)' : `${money(r.cost.renew)} per radio per year after year 1`) : (r.renewNote || 'Not published');
  const short = t => t.replace(/\.$/, '').replace(/^./, c => c.toLowerCase());
  const vsPages = [];
  const T = bench.tested;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const A = T[i], B = T[j];
    const slug = `${A.slug}-vs-${B.slug}`;
    if (handMade.has(slug)) { vsPages.push({ slug, A, B }); continue; }
    vsPages.push({ slug, A, B });
    const tie = A.score === B.score;
    const [W, L] = A.score >= B.score ? [A, B] : [B, A];
    const n = 4;
    const both = A.cost && B.cost;
    const cA = A.cost ? threeYr(A.cost, n) : null, cB = B.cost ? threeYr(B.cost, n) : null;
    const cheaper = both ? (cA === cB ? null : (cA < cB ? A : B)) : null;
    const diff = both ? Math.abs(cA - cB) : 0;
    const offA = offNet(A), offB = offNet(B);
    const verdict = (tie
      ? `It's a tie on score: both earned ${A.score.toFixed(1)}/5 on our bench. Pick the <a href="../${A.path}">${A.name}</a> for ${short(A.bestAt)}; pick the <a href="../${B.path}">${B.name}</a> for ${short(B.bestAt)}.`
      : `The <a href="../${W.path}">${W.name}</a> scored higher on our bench (${W.score.toFixed(1)} vs ${L.score.toFixed(1)}) for ${short(W.bestAt)}. The <a href="../${L.path}">${L.name}</a> still wins if you want ${short(L.bestAt)}.`)
      + (cheaper ? ` Over three years, ${n} ${cheaper.name} radios cost about ${money(diff)} less to own.` : '')
      + (offA !== offB ? ` Only the ${(offA ? A : B).name} can still talk with no cell signal.` : '');
    const plain = verdict.replace(/<[^>]+>/g, '');
    let title = `${A.name} vs ${B.name}: Which PoC Radio to Buy`;
    if (title.length > 65) title = `${A.name} vs ${B.name}: Tested Side by Side`;
    if (title.length > 65) title = `${A.name} vs ${B.name}`;
    let desc = `${A.name} vs ${B.name}, both tested by hand: score, PTT delay, price, renewal fees and 3-year cost side by side, and which to buy.`;
    if (desc.length > 160) desc = `${A.name} vs ${B.name}, both tested by hand: score, delay, price and 3-year cost side by side.`;
    const row = (k, a, b, win) => `<tr><td>${k}</td><td${win === 'A' ? ' class="w"' : ''}>${a}</td><td${win === 'B' ? ' class="w"' : ''}>${b}</td></tr>`;
    const scoreWin = tie ? '' : (A.score > B.score ? 'A' : 'B');
    const costWin = cheaper === A ? 'A' : cheaper === B ? 'B' : '';
    const faq = [
      [`Which is better, the ${A.name} or the ${B.name}?`, plain],
      [`Which costs less to run, the ${A.name} or the ${B.name}?`, both
        ? `For ${n} radios over three years we work out about ${money(cA)} for the ${A.name} and ${money(cB)} for the ${B.name}, using pack prices checked ${bench.pricesChecked} and each maker's published renewal. ${A.name}: ${renewText(A)}. ${B.name}: ${renewText(B)}.`
        : `${A.name}: ${renewText(A)}. ${B.name}: ${renewText(B)}. We only total 3-year costs where the renewal price is published.`],
      [`Can the ${A.name} or ${B.name} talk without cell service?`, `${A.name}: ${offNetText(A)}. ${B.name}: ${offNetText(B)}.`],
      [A.faq[0][0], A.faq[0][1]],
      [B.faq[0][0], B.faq[0][1]]
    ];
    const body = `
  <div class="review-hero">
    <span class="badge">Head to head, both bench tested</span>
    <h1>${A.name} vs ${B.name}</h1>
    <p class="updated">Prices checked ${bench.pricesChecked}. Tested by Michael Smith, KM7FMJ</p>
    <div class="verdict-box" style="margin-top:18px;"><p style="margin:0;"><strong>Short answer:</strong> ${verdict}</p></div>
    <div class="vs">${card(A, A === W && !tie ? 'Higher score' : A.badge, A.bestAt + '.')}${card(B, B === W && !tie ? 'Higher score' : B.badge, B.bestAt + '.')}</div>
  </div>

  <section class="block">
    <h2>Side by side</h2>
    <div class="tblx"><table class="ct">
      <thead><tr><th></th><th>${A.name}</th><th>${B.name}</th></tr></thead>
      <tbody>
        ${row('Our score', rating(A.score), rating(B.score), scoreWin)}
        ${row('Best at', A.bestAt, B.bestAt)}
        ${row('Watch out for', A.watchOut, B.watchOut)}
        ${row('PTT delay', A.ptt || 'Not timed yet', B.ptt || 'Not timed yet', A.ptt && B.ptt && /\d/.test(A.ptt) && /\d/.test(B.ptt) ? (pttHi(A) < pttHi(B) ? 'A' : pttHi(B) < pttHi(A) ? 'B' : '') : '')}
        ${row('Works with no cell signal', offNetText(A), offNetText(B), offA && !offB ? 'A' : offB && !offA ? 'B' : '')}
        ${row('Type', A.cat.replace(/ · /g, ', '), B.cat.replace(/ · /g, ', '))}
        ${row('Price', A.price, B.price)}
        ${row('Service after year 1', renewText(A), renewText(B))}
        ${row(`3-year cost, ${n} radios`, cA != null ? money(cA) : 'Renewal not published', cB != null ? money(cB) : 'Renewal not published', costWin)}
      </tbody>
    </table></div>
    <p class="note">Highlighted cells mark the better result where there is a clear one. 3-year cost is hardware at the smallest pack price plus published renewals for years 2 and 3. PTT delay is measured from button press to the other radio playing; radios tested before we started timing say "not timed yet".</p>
  </section>

  <section class="block">
    <h2>Who the ${A.name} is for</h2>
    <p>${A.desc}</p>
    <div class="related"><a href="../${A.path}">Read the ${A.name} review</a><a class="btn" href="${A.buy}"${buyAttr(A.buy)}>${A.buyLabel}</a></div>
  </section>
  <section class="block">
    <h2>Who the ${B.name} is for</h2>
    <p>${B.desc}</p>
    <div class="related"><a href="../${B.path}">Read the ${B.name} review</a><a class="btn" href="${B.buy}"${buyAttr(B.buy)}>${B.buyLabel}</a></div>
  </section>
`;
    write(slug, page({ ...ctx, slug, title, desc, crumb: `${A.name} vs ${B.name}`, img: W.img, faq, body,
      extraSchema: [{ "@context": "https://schema.org", "@type": "ItemList", "name": `${A.name} vs ${B.name}`, "itemListElement": [A, B].map((r, k) => ({ "@type": "ListItem", "position": k + 1, "name": r.name, "url": `${SITE}/${r.path}` })) }] }));
  }

  // 9. Glossary + carrier band check (bands only where the maker publishes them)
  const terms = [
    ['PoC (Push-to-Talk over Cellular)', 'A walkie talkie that sends your voice as data over the 4G LTE cell network instead of over radio spectrum. Range is anywhere both radios have signal. No FCC license is needed.', './what-is-a-poc-radio.html'],
    ['PTT (push to talk)', 'The talk button. Hold it to speak, let go to listen. Only one person in a group talks at a time.'],
    ['PTT delay', 'The gap between pressing PTT and the other radio hearing you. Every PoC radio has some, because voice goes through a server. We measured about 1 to 5 seconds on the radios we have timed.', './poc-radio-ptt-delay.html'],
    ['Half duplex', 'One person talks at a time, like any walkie talkie. Phones are full duplex: both people can talk at once.'],
    ['Group call', 'A transmission heard by everyone in your talk group. This is how most PoC radios are used.'],
    ['Private call', 'A one-to-one call to a single radio in your group, without the rest of the group hearing it. Not every radio supports it.'],
    ['Platform', 'The server and software that connect PoC radios to each other, such as GXIN (Radtel) or Odmaster (TIDRADIO). Radios on different platforms usually cannot talk to each other.'],
    ['Dispatch console', 'Web or desktop software that lets a base station talk to the whole fleet, see radios on a map and manage groups. Common on business platforms, rare on consumer radios.'],
    ['SIM renewal', 'The yearly fee to keep the included data SIM working after the free first year. Published examples: TIDRADIO $9.99 a year, Radtel about $10 per SIM a year.', './poc-radio-subscription-costs.html'],
    ['Lifetime data', 'A seller promise that the included SIM never needs renewing. It depends on the seller staying in business, so treat it as a promise, not a guarantee.'],
    ['Dual mode', 'A radio that does PoC plus a traditional radio mode, such as FRS or analog UHF, so it can still talk short range with no cell signal.'],
    ['FRS', 'Family Radio Service. License-free short-range walkie talkie channels in the US. Some PoC radios add FRS as a backup.'],
    ['GMRS', 'General Mobile Radio Service. More power and repeaters than FRS, but it needs an FCC license (no exam).'],
    ['PMR446', 'The European license-free walkie talkie service, similar to FRS. Radios sold for Europe may list it instead of FRS.'],
    ['LTE band', 'The frequency block a cell carrier uses for 4G. A radio only works where it supports the carrier\'s bands, and the low bands (600 to 850 MHz) carry farthest and get indoors best.'],
    ['IP rating', 'Ingress protection: the first digit is dust, the second is water. IP67 means dust tight and survives brief submersion. No published IP rating means no tested water resistance.'],
    ['Zello', 'A free push-to-talk app for phones. Some PoC radios run it, but most consumer PoC radios use their own platform.', './zello-vs-poc-radio.html'],
    ['Bench tested', 'Our label for a radio Michael Smith (KM7FMJ) has used on a live cell network before scoring it. Untested radios get a spec overview and no score.', '../how-we-test.html']
  ];
  const carriers = [
    ['AT&T', [2, 4, 66, 5, 12, 17, 14, 29, 30], [5, 12, 17, 14, 29]],
    ['Verizon', [2, 4, 66, 5, 13, 48], [5, 13]],
    ['T-Mobile', [2, 25, 4, 66, 12, 71], [12, 71]]
  ];
  const banded = [
    { name: 'Radtel P8', path: by['radtel-p8'].path, src: 'Radtel\'s listed bands (the Amazon listing claims more)', bands: [2, 3, 4, 5, 7, 8, 28, 66] },
    { name: 'Baofeng Alervites AT1 (US version)', path: 'reviews/alervites-at1-review.html', src: 'Baofeng\'s published US bands', bands: [2, 3, 4, 5, 7, 8, 28, 66] }
  ];
  const fit = (radio, c) => {
    const all = c[1].filter(b => radio.bands.includes(b)), low = c[2].filter(b => radio.bands.includes(b));
    return `${all.length ? 'Bands ' + all.join(', ') : 'No shared bands'}${low.length ? `. Low band: ${low.join(', ')}` : '. <strong>No low band</strong>'}`;
  };
  write('poc-radio-glossary', page({ ...ctx, slug: 'poc-radio-glossary', crumb: 'Glossary',
    title: 'PoC Radio Glossary: PTT, LTE Bands, SIM Renewal and More',
    desc: 'Plain-English definitions of PoC radio terms: PTT delay, platforms, SIM renewal, dual mode, FRS, LTE bands and IP ratings, plus a carrier band check.',
    img: by['radtel-p8'].img,
    faq: [
      ['Will a PoC radio work on Verizon, AT&T or T-Mobile?', 'Only if it supports that carrier\'s LTE bands, and works best if it supports the carrier\'s low bands. Of the radios whose makers publish bands, the Radtel P8 and Alervites AT1 list band 5, a low band AT&T and Verizon use, but neither lists T-Mobile\'s low bands 12 or 71.'],
      ['What does PTT mean on a radio?', 'Push to talk: hold the button to speak and let go to listen.'],
      ['What is a dual-mode PoC radio?', 'A radio that does PoC over the cell network plus a traditional radio mode such as FRS, so it can still talk short range with no signal.']
    ],
    extraSchema: [{ "@context": "https://schema.org", "@type": "DefinedTermSet", "name": "PoC radio glossary", "hasDefinedTerm": terms.map(([t, d]) => ({ "@type": "DefinedTerm", "name": t, "description": d })) }],
    body: `
  <div class="review-hero">
    <span class="badge">Reference</span>
    <h1>PoC radio glossary</h1>
    <p class="updated">Updated ${bench.pricesChecked}. By Michael Smith, KM7FMJ</p>
    <p style="max-width:65ch;margin-top:14px;">The words you'll run into on PoC radio listings and spec sheets, in plain English, plus a check of which US carriers each radio's published LTE bands line up with.</p>
  </div>
  <section class="block">
    <h2>Terms</h2>
    <dl class="gl">${terms.map(([t, d, l]) => `<div id="${t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}"><dt>${t}</dt><dd>${d}${l ? ` <a href="${l}">More</a>` : ''}</dd></div>`).join('')}</dl>
  </section>
  <section class="block" id="carrier-check">
    <h2>Will it work on my carrier?</h2>
    <p>A PoC radio needs the LTE bands your carrier uses where you are. The low bands matter most in rural areas and inside buildings. We only list radios whose maker publishes its bands; for the rest, ask the seller before you buy.</p>
    <div class="tblx"><table class="ct">
      <thead><tr><th>Radio</th>${carriers.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead>
      <tbody>${banded.map(r => `<tr><td><a href="../${r.path}">${r.name}</a><br><span class="note">${r.src}: ${r.bands.join(', ')}</span></td>${carriers.map(c => `<td>${fit(r, c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="note">Carrier bands: AT&amp;T 2, 4/66, 5, 12/17, 14, 29, 30; Verizon 2, 4/66, 5, 13, 48; T-Mobile 2/25, 4/66, 12, 71 (<a href="https://www.androidauthority.com/network-band-guide-us-3506058/" target="_blank" rel="noopener">Android Authority band guide</a>). Which carrier an included SIM uses is set by the seller, so check that too.</p>
  </section>
`}));

  return pages;
}

module.exports = { buildSeoPages };
