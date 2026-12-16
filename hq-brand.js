// HQ Network brand layer for POC Radio HQ.
// Runs after build.js writes dist/: swaps every page's <header>/<footer> for the
// shared HQ masthead + footer, converts star ratings to signal bars, strips emoji,
// stamps hands-on reviews, flags spec-based ones, and adds the author card.
// Zero dependencies. Edit NETWORK / SOCIAL / AUTHOR here to change it sitewide.

const NETWORK = [
  { name: 'HQ Shortwave Radio', url: 'https://hqshortwaveradio.com' },
  { name: 'POC Radio HQ', url: 'https://pocradiohq.com', self: true },
  { name: 'CB Radio HQ', url: 'https://cbradiohq.com' },
  { name: 'GMRS HQ', url: 'https://gmrshq.com' }
];
const SOCIAL = [
  { name: 'YouTube', url: 'https://www.youtube.com/@Hqshortwaveradio' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@hqshortwaveradio' },
  { name: 'Facebook', url: 'https://www.facebook.com/Hqshortwaveradio' }
];
const AUTHOR = { name: 'Michael Smith', call: 'KM7FMJ', where: 'Arizona' };
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap">';

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function sigBars(score, opts = {}) {
  const s = Math.max(0, Math.min(5, Number(score) || 0));
  const full = Math.floor(s + 1e-9);
  const half = s - full >= 0.25 && s - full < 0.75;
  const fullAdj = s - full >= 0.75 ? full + 1 : full;
  let bars = '';
  for (let i = 1; i <= 5; i++) bars += `<i class="${i <= fullAdj ? 'f' : (half && i === full + 1 ? 'h' : '')}"></i>`;
  const num = opts.noNum ? '' : `<span class="sig-num">${s.toFixed(1)}<small>/5</small></span>`;
  return `<span class="sig" role="img" aria-label="Rated ${s.toFixed(1)} out of 5"><span class="sig-bars">${bars}</span>${num}</span>`;
}

function netBar(prefix) {
  return `<div class="hq-net"><div class="hq-net-in"><span class="hq-net-lbl"><i></i>HQ Radio Network</span>${NETWORK.map(n =>
    n.self ? `<a class="on" href="${prefix}index.html" aria-current="true">${n.name}</a>` : `<a href="${n.url}" target="_blank" rel="noopener">${n.name}</a>`
  ).join('')}</div></div>`;
}

function ticker(prefix, bench) {
  const t = bench.tested;
  const items = [];
  if (t[0]) items.push(`Latest on the bench: <a href="${prefix}${t[0].path}">${esc(t[0].name)}</a> · ${t[0].score.toFixed(1)}/5${t[0].ptt ? ' · PTT ' + esc(t[0].ptt) : ''}`);
  items.push(`${t.length} PoC radios hands-on tested`);
  t.slice(1).forEach(r => items.push(`<a href="${prefix}${r.path}">${esc(r.name)}</a> · ${r.score.toFixed(1)}/5`));
  items.push(`Tested in ${AUTHOR.where} by ${AUTHOR.name}, ${AUTHOR.call}`);
  items.push(`<a href="${prefix}how-we-test.html">How we test</a>`);
  const run = items.map(i => `<span>${i}</span>`).join('');
  return `<div class="hq-ticker" aria-label="Latest from the bench"><div class="hq-tk-lbl"><i></i>On the bench</div><div class="hq-tk-scroll"><div class="hq-tk-track">${run}${run.replace(/<span>/g, '<span aria-hidden="true">')}</div></div></div>`;
}

function masthead(prefix, bench, isHome) {
  const h = isHome ? '' : `${prefix}index.html`;
  const nav = [
    [`${prefix}guides/best-poc-radios.html`, 'Best radios'],
    [`${h}#bench`, 'Reviews'],
    [`${prefix}guides/poc-radio-comparisons.html`, 'Compare'],
    [`${prefix}deals.html`, 'Deals'],
    [`${h}#guides`, 'Guides'],
    [`${prefix}how-we-test.html`, 'How we test']
  ];
  return `${netBar(prefix)}
<header class="hq-mast"><div class="hq-mast-in">
  <a class="hq-brand" href="${prefix}index.html" aria-label="POC Radio HQ home"><span class="hq-sbars" aria-hidden="true"><i></i><i></i><i></i></span><span><span class="hq-bname">POC Radio<em>HQ</em></span><span class="hq-btag" style="display:block">PoC radio reviews, tested by hand</span></span></a>
  <button class="hq-burger" type="button" aria-expanded="false" aria-controls="hq-nav" onclick="var n=document.getElementById('hq-nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o);this.textContent=o?'Close':'Menu';">Menu</button>
  <nav class="hq-nav" id="hq-nav" aria-label="Main">${nav.map(([u, l]) => `<a href="${u}">${l}</a>`).join('')}<a class="hq-cta" href="${h}#picker">Find my radio</a></nav>
</div></header>`;
}

function footer(prefix) {
  return `<footer class="hq-foot">
  <div class="hq-foot-in">
    <div>
      <a class="hq-brand" href="${prefix}index.html"><span class="hq-sbars" aria-hidden="true"><i></i><i></i><i></i></span><span class="hq-bname">POC Radio<em>HQ</em></span></a>
      <p>Independent Push-to-Talk over Cellular radio reviews. Hands-on tested radios are marked on every page; spec-based overviews are labelled as such and carry no score.</p>
      <p>Run by ${AUTHOR.name}, ${AUTHOR.call}. Part of the HQ Radio Network.</p>
    </div>
    <div><h4>Site</h4><ul>
      <li><a href="${prefix}deals.html">Deals</a></li>
      <li><a href="${prefix}guides/walkie-talkie-gift-guide.html">Gift Guide</a></li>
      <li><a href="${prefix}index.html#bench">The Bench</a></li>
      <li><a href="${prefix}index.html#picks">Tested Reviews</a></li>
      <li><a href="${prefix}index.html#picker">Radio Picker</a></li>
      <li><a href="${prefix}index.html#cost">Cost Calculator</a></li>
      <li><a href="${prefix}guides/best-poc-radios.html">Best PoC Radios 2026</a></li>
      <li><a href="${prefix}guides/poc-radio-comparisons.html">Compare</a></li>
      <li><a href="${prefix}guides/poc-radio-subscription-costs.html">Subscription Costs</a></li>
      <li><a href="${prefix}guides/poc-radio-glossary.html">PoC Glossary</a></li>
      <li><a href="${prefix}guides/poc-radio-setup-guide.html">Setup Guide</a></li>
      <li><a href="${prefix}guides/best-poc-apps.html">Best PoC Apps</a></li>
      <li><a href="${prefix}blog/">Blog</a></li>
    </ul></div>
    <div><h4>HQ Radio Network</h4><ul>
      ${NETWORK.filter(n => !n.self).map(n => `<li><a href="${n.url}" target="_blank" rel="noopener">${n.name}</a></li>`).join('')}
      ${SOCIAL.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`).join('')}
    </ul></div>
    <div><h4>About</h4><ul>
      <li><a href="${prefix}how-we-test.html">How We Test</a></li>
      <li><a href="${prefix}about.html">About</a></li>
      <li><a href="${prefix}index.html#contact">Contact / Review Units</a></li>
      <li><a href="${prefix}affiliate-disclosure.html">Affiliate Disclosure</a></li>
      <li><a href="${prefix}privacy-policy.html">Privacy</a></li>
      <li><a href="${prefix}terms.html">Terms</a></li>
    </ul></div>
  </div>
  <div class="hq-foot-bot"><span>© 2026 POC Radio HQ, part of the HQ Radio Network</span><span>As an Amazon Associate we earn from qualifying purchases.</span></div>
</footer>`;
}

function authorCard(prefix) {
  return `<div class="wrap"><aside class="author-card" aria-label="About the reviewer">
  <div class="author-plate">${AUTHOR.call}<small>LICENSED</small></div>
  <div>
    <h3>Tested by <a href="${prefix}michael-smith.html">${AUTHOR.name}</a></h3>
    <div class="role">Licensed ham (${AUTHOR.call}), ${AUTHOR.where}</div>
    <p>I run POC Radio HQ and HQ Shortwave Radio. A radio only gets a score here after I've used it myself on a live cell network. Many review units are sent by manufacturers; every review still lists the cons.</p>
    <div class="author-links"><a href="${prefix}michael-smith.html">About me</a><a href="${prefix}how-we-test.html">How I test</a><a href="${SOCIAL[0].url}" target="_blank" rel="noopener">Videos on YouTube</a><a href="https://hqshortwaveradio.com" target="_blank" rel="noopener">HQ Shortwave Radio</a></div>
  </div>
</aside></div>`;
}

const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{2712}\u{2714}-\u{2716}\u{2718}-\u{27BF}\u{2B50}\u{2B55}\u{FE0F}\u{200D}]/gu;

function stripEmoji(html) {
  return html.split(/(<script[\s\S]*?<\/script>)/i).map((part, i) => {
    if (i % 2 === 1) return part;
    return part.replace(EMOJI_RE, '')
      .replace(/(<(h[1-6]|a|span|div|li|button|strong)\b[^>]*>)[ \t]+/g, '$1');
  }).join('');
}

function starsToBars(html) {
  return html.replace(/<(span|div) class="stars"[^>]*>\s*([★☆½]+)\s*<\/\1>(\s*<span class="rating-num">[^<]*<\/span>)?/g, (m, tag, stars, numSpan) => {
    let score = (stars.match(/★/g) || []).length + (stars.includes('½') ? 0.5 : 0);
    if (numSpan) { const n = parseFloat(numSpan.replace(/<[^>]+>/g, '')); if (!isNaN(n)) score = n; }
    return sigBars(score);
  });
}

// kind: 'home' | 'review' | 'ht' | 'page'
function keyFacts(e, checked) {
  const cost = e.cost ? (e.cost.renew === 0 ? 'No renewal (lifetime data, per seller)' : `About $${e.cost.renew} per radio per year after year 1`) : esc(e.renewNote || 'Renewal price not published');
  const rows = [['Our score', sigBars(e.score)], ['Best at', esc(e.bestAt)], ['Watch out', esc(e.watchOut)], ['PTT delay', e.ptt ? esc(e.ptt) : 'Not timed yet'], ['Price', esc(e.price)], ['Running cost', cost]];
  return `<div class="kf"><div class="kf-h"><span>Key facts</span><span>${checked ? 'Prices checked ' + esc(checked) : 'Updated ' + esc(e.updated || '')}</span></div><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${e.buy ? `<div class="kf-buy"><span>${esc(e.price)}</span><a class="btn" href="${e.buy}" ${e.buy.startsWith('mailto:') ? '' : 'rel="sponsored nofollow" target="_blank"'}>${esc(e.buyLabel || 'Check price')}</a></div>` : ''}</div>`;
}
function faqBlock(e) {
  return `<div class="wrap"><section class="block rv-faq"><h2>${esc(e.name)}: common questions</h2>${e.faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</section></div>`;
}
function faqSchema(e) {
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": e.faq.map(([q, a]) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })) })}</script>`;
}
function buyBar(e) {
  const attr = e.buy.startsWith('mailto:') ? '' : ' rel="sponsored nofollow" target="_blank"';
  return `<div class="buybar" role="complementary" aria-label="Buy ${esc(e.name)}"><div><b>${esc(e.name)}</b><span>${sigBars(e.score)} ${esc(e.price)}</span></div><a class="btn" href="${e.buy}"${attr}>${esc(e.buyLabel)}</a></div>`;
}

function llmsTxt(bench, SITE) {
  const t = bench.tested;
  return `# POC Radio HQ

> Independent, hands-on reviews of Push-to-Talk over Cellular (PoC) radios, run by Michael Smith (licensed amateur radio operator KM7FMJ, Arizona). Part of the HQ Radio Network with HQ Shortwave Radio (hqshortwaveradio.com). Radios marked "bench tested" were used by the reviewer on live cell networks before being scored; radios marked "spec-based" have not been tested and carry no score.

## Bench-tested PoC radio reviews (score out of 5)
${t.map(r => `- [${r.name} review](${SITE}/${r.path}): ${r.score.toFixed(1)}/5. Best at: ${r.bestAt}. Watch out: ${r.watchOut}. PTT delay: ${r.ptt || 'not timed yet'}. Price: ${r.price}.`).join('\n')}

## Spec-based overviews (not yet tested, no score)
${bench.radar.map(r => `- [${r.name}](${SITE}/${r.path}): ${r.note}`).join('\n')}

## Buying guides
- [PoC radio deals: current prices on bench-tested radios](${SITE}/deals.html)
- [Gift guide: walkie talkies that work anywhere](${SITE}/guides/walkie-talkie-gift-guide.html)
- [What is a PoC radio? Push-to-talk over cellular explained](${SITE}/guides/what-is-a-poc-radio.html)
- [Best PoC radios of 2026, ranked from bench-tested radios](${SITE}/guides/best-poc-radios.html)
- [Rapid Radios alternatives](${SITE}/guides/rapid-radios-alternatives.html)
- [PeakPTT alternatives with no monthly fee](${SITE}/guides/peakptt-alternatives.html)
- [Zello vs a PoC radio](${SITE}/guides/zello-vs-poc-radio.html)
- [All PoC radio comparisons, including every head to head between tested radios](${SITE}/guides/poc-radio-comparisons.html)
- [PoC radio glossary and carrier band check](${SITE}/guides/poc-radio-glossary.html)
${t.flatMap((a, i) => t.slice(i + 1).map(b => `- [${a.name} vs ${b.name}](${SITE}/guides/${a.slug}-vs-${b.slug}.html)`)).join('\n')}
- [Best PoC radio for families](${SITE}/guides/best-poc-radio-for-families.html)
- [PoC radio PTT delay, measured](${SITE}/guides/poc-radio-ptt-delay.html)
- [About the reviewer, Michael Smith (KM7FMJ)](${SITE}/michael-smith.html)
- [PoC radio subscription costs and no-monthly-fee options](${SITE}/guides/poc-radio-subscription-costs.html)
- [Radtel P8 vs TIDRADIO TD-M2 Pro](${SITE}/guides/radtel-p8-vs-tidradio-td-m2-pro.html)
- [ChoYong WT2 vs TIDRADIO TD-M2 Pro](${SITE}/guides/choyong-wt2-vs-tidradio-td-m2-pro.html)
- [Best PoC radio for construction](${SITE}/guides/best-poc-radio-for-construction.html)
- [Best PoC radio for delivery drivers](${SITE}/guides/best-poc-radio-for-delivery-drivers.html)
- [Best PoC radio for security](${SITE}/guides/best-poc-radio-for-security.html)
- [Best PoC radio for events](${SITE}/guides/best-poc-radio-for-events.html)
- [PoC radio setup guide](${SITE}/guides/poc-radio-setup-guide.html)
- [Best PoC apps](${SITE}/guides/best-poc-apps.html)

## Method and site
- [How we test](${SITE}/how-we-test.html): six-point bench checklist (out of box, audio, PTT delay, build and screen, app and groups, real cost).
- [The Bench: all tested radios compared](${SITE}/#bench)
- [About](${SITE}/about.html)
- [Affiliate disclosure](${SITE}/affiliate-disclosure.html)
`;
}

const TRACK = `<script>
(function(){
  var BUY=/amazon\\.|herdaradio\\.com|radtels\\.com|tidradio\\.com|omizn\\.com|carrborg|wouxun|choyong|global-ptt|^mailto:/i;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a'); if(!a) return;
    var href=a.getAttribute('href')||''; var rel=a.getAttribute('rel')||'';
    if(!(BUY.test(href)||rel.indexOf('sponsored')>-1)) return;
    var box=a.closest('.pick,.buybar,.deal,.gift,.vs-card,.uc-pick,.watch,.price-box,tr,.kf');
    var n=box&&box.querySelector('h3,b,.bt-radio a,td a');
    var radio=(n?n.textContent:(document.querySelector('h1')||{}).textContent||'').replace(/\\s*\\d\\.\\d\\s*\\/\\s*5.*$/,'').replace(/[:\\s]*(PoC Radio )?(Review|Spec Overview).*$/i,'').replace(/\\s+/g,' ').trim().slice(0,80);
    var dest=/^mailto:/i.test(href)?'email':(a.hostname||'').replace(/^www\\./,'');
    if(typeof gtag==='function') gtag('event','buy_click',{radio:radio,destination:dest,placement:box?box.className.split(' ')[0]||box.tagName.toLowerCase():'body',page_path:location.pathname,transport_type:'beacon'});
  },true);
})();
</script>`;

function brandify(html, { prefix, bench, kind, rel }) {
  const entry = kind === 'review' ? bench.tested.find(r => r.path === rel) : null;
  const isHome = kind === 'home';
  // fonts + theme color
  html = html.replace(/@import url\('https:\/\/fonts\.googleapis\.com[^']*'\);?/g, '');
  if (!html.includes('fonts.googleapis.com/css2?family=Archivo')) html = html.replace('</head>', `${FONTS}\n</head>`);
  if (!html.includes('name="theme-color"')) html = html.replace('</head>', '<meta name="theme-color" content="#16212B">\n</head>');
  // header + footer
  const mast = masthead(prefix, bench, isHome);
  if (/<header\b[\s\S]*?<\/header>/.test(html)) html = html.replace(/<header\b[\s\S]*?<\/header>/, () => mast);
  else html = html.replace(/<body([^>]*)>/, (m, a) => `<body${a}>\n${mast}`);
  let foot = footer(prefix);
  const tested = /HANDS-ON TESTED|Hands-on tested/.test(html);
  if (kind === 'review' || kind === 'ht') {
    const heroEnd = /(<div class="review-hero">[\s\S]*?<h1[^>]*>[\s\S]*?<\/h1>)/;
    if (tested) {
      const stamp = `\n    <div class="bench-stamp"><b></b>Bench tested by ${AUTHOR.name}, ${AUTHOR.call}</div>${entry ? '\n    ' + keyFacts(entry, entry.checked || bench.pricesChecked) : ''}`;
      html = html.replace(heroEnd, m => m + stamp);
      foot = (entry ? faqBlock(entry) + '\n' : '') + authorCard(prefix) + '\n' + foot + (entry ? '\n' + buyBar(entry) : '');
      if (entry) html = html.replace('</head>', () => `${faqSchema(entry)}\n</head>`).replace(/<body([^>]*)>/, '<body$1 class="has-buybar">');
    } else if (kind === 'review' && /data-review-status="in-progress"/.test(html)) {
      html = html.replace(heroEnd, `$1\n    <div class="spec-note"><strong>Review in progress: on the bench now</strong>We're testing this radio hands-on right now. Specs below are the manufacturer's; our score, measurements and verdict are added when testing is done. <a href="${prefix}how-we-test.html">How we test</a> · <a href="${prefix}index.html#bench">Radios we have tested</a></div>`);
    } else if (kind === 'review') {
      html = html.replace(heroEnd, `$1\n    <div class="spec-note"><strong>Spec-based overview, not tested yet</strong>This page is built from manufacturer specs and published information. We haven't tested this radio ourselves yet, so it carries no score. <a href="${prefix}how-we-test.html">How we test</a> · <a href="${prefix}index.html#bench">Radios we have tested</a></div>`);
    }
  }
  if (kind === 'review' || kind === 'ht') {
    // internal links: every review page points to the other bench-tested radios
    const others = bench.tested.filter(r => r.path !== rel);
    const more = `<section class="more-reviews" aria-label="More hands-on reviews"><div class="more-in"><div class="more-h">More hands-on PoC radio reviews</div><div class="more-grid">${others.map(r => `<a href="${prefix}${r.path}"><b>${esc(r.name)}</b><span>${r.score.toFixed(1)}/5, ${esc(r.badge)}</span></a>`).join('')}</div><div class="more-foot"><a href="${prefix}guides/best-poc-radios.html">Best PoC radios of 2026, ranked</a><a href="${prefix}guides/what-is-a-poc-radio.html">What is a PoC radio?</a><a href="${prefix}guides/poc-radio-comparisons.html">All comparisons</a></div></div></section>`;
    foot = /<footer\b/.test(foot) ? foot.replace(/<footer\b/, m => more + '\n' + m) : more + '\n' + foot;
  }
  if (/<footer\b[\s\S]*?<\/footer>/.test(html)) html = html.replace(/<footer\b[\s\S]*?<\/footer>/, () => foot);
  else html = html.replace('</body>', () => `${foot}\n</body>`);
  if (!html.includes("'buy_click'")) html = html.replace('</body>', () => `${TRACK}\n</body>`);
  html = starsToBars(html);
  html = stripEmoji(html);
  return html;
}

// ---------- homepage blocks from data/bench.json ----------
function homeBlocks(bench) {
  const t = bench.tested;
  const rows = t.map(r => `<tr>
  <td class="bt-radio"><a href="./${r.path}"><img src="./${r.img}" width="48" height="64" loading="lazy" alt="">${esc(r.name)}</a></td>
  <td data-l="Score">${sigBars(r.score)}</td>
  <td data-l="Best at">${esc(r.bestAt)}</td>
  <td data-l="Watch out">${esc(r.watchOut)}</td>
  <td data-l="PTT delay" class="mono">${r.ptt ? esc(r.ptt) : '<span class="dim">Not timed yet</span>'}</td>
  <td data-l="Price" class="mono">${esc(r.price)}</td>
  <td class="bt-buy"><a href="${r.buy}" ${r.buy.startsWith('mailto:') ? '' : 'rel="sponsored nofollow" target="_blank"'}>${esc(r.buyLabel)}</a></td>
</tr>`).join('\n');
  const picks = t.map(r => `<article class="pick">
  <a class="pick-img" href="./${r.path}"><img src="./${r.img}" width="480" height="640" loading="lazy" alt="${esc(r.name)} PoC radio"><span class="pick-stamp">Bench tested</span></a>
  <div class="pick-body">
    <div class="pick-badge">${esc(r.badge)}</div>
    <h3><a href="./${r.path}">${esc(r.name)}</a></h3>
    <div class="pick-cat">${esc(r.cat)}</div>
    ${sigBars(r.score)}
    <p>${esc(r.desc)}</p>
    <div class="pick-foot"><span class="price">${esc(r.price)}</span><a class="btn" href="${r.buy}" ${r.buy.startsWith('mailto:') ? '' : 'rel="sponsored nofollow" target="_blank"'}>${esc(r.buyLabel)}</a></div>
    <a class="pick-more" href="./${r.path}">Read the full review</a>
  </div>
</article>`).join('\n');
  const radar = bench.radar.map(r => `<a class="radar-item" href="./${r.path}"><img src="./${r.img}" width="60" height="80" loading="lazy" alt=""><span><strong>${esc(r.name)}</strong><small>${esc(r.note)}</small></span></a>`).join('\n');
  const f = t[0];
  const buyAttr = f.buy.startsWith('mailto:') ? '' : 'rel="sponsored nofollow" target="_blank"';
  const lcd = `<aside class="tp" aria-label="Featured tested radio">
  <div class="tp-top">
    <a class="tp-img" href="./${f.path}"><img src="./${f.img}" width="480" height="640" alt="${esc(f.name)} PoC radio"></a>
    <div>
      <span class="tp-flag">${esc(f.badge)}</span>
      <h2><a href="./${f.path}">${esc(f.name)}</a></h2>
      ${sigBars(f.score)}
      <p class="tp-why">${esc(f.bestAt)}.</p>
    </div>
  </div>
  <div class="lcd" aria-label="Bench readout">
    ${(f.lcd || []).map(([k, v]) => `<div class="lcd-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
  </div>
  <div class="tp-buy">
    <div class="tp-price"><b>${esc(f.price)}</b><span>Checked ${esc(bench.pricesChecked || '')}</span></div>
    <a class="btn" href="${f.buy}" ${buyAttr}>${esc(f.buyLabel)}</a>
  </div>
  <a class="tp-more" href="./${f.path}">Read the full ${esc(f.name)} review</a>
</aside>`;
  const itemList = JSON.stringify({
    "@context": "https://schema.org", "@type": "ItemList", "name": "Hands-on tested PoC radios",
    "itemListElement": t.map((r, i) => ({ "@type": "ListItem", "position": i + 1, "name": r.name, "url": `https://pocradiohq.com/${r.path}` }))
  });
  const costData = JSON.stringify(t.concat(bench.radar).filter(r => r.cost).map(r => ({ name: r.name, hw: r.cost.hw, renew: r.cost.renew, src: r.cost.src })));
  const pickerData = JSON.stringify(Object.fromEntries(t.map(r => [r.name, { link: './' + r.path, tested: true }]).concat(bench.radar.map(r => [r.name, { link: './' + r.path, tested: false }]))));
  return { rows, picks, radar, lcd, itemList, costData, pickerData, count: String(t.length) };
}

module.exports = { brandify, homeBlocks, sigBars, llmsTxt, AUTHOR, SOCIAL, NETWORK };
