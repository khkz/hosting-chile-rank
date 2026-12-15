// Generador programático (SIN puppeteer) de HTML estático por país para:
//  1) /{pais}/mejor-hosting-{nombrepais}-2026
//  2) /{pais}/hosting-con-datacenter-local
//  3) /{pais}/comparativa/{a}-vs-{b}  (TODAS las parejas)
//
// Escribe directamente a public/{pais}/... Los archivos quedan committeados
// y Vite los sirve tal cual (dist copia public/). Ideal para crawlers que
// NO ejecutan JS, sin depender de puppeteer.
//
// La UI React sigue montándose encima del HTML: si un humano navega, ve la
// versión completa; si un bot pide el HTML, ve el shell con head + contenido
// crawleable + JSON-LD.

import fs from 'node:fs/promises';
import path from 'node:path';
import { buildHtml, esc } from './lib/shell.mjs';
import { hasLocalDatacenter } from './lib/dc-local.mjs';
import { classifyDc, rankProvidersByDcTier } from './lib/dc-tier.mjs';
import { COUNTRY_CONTENT } from '../src/data/countryContent.mjs';
import { withoutSuspended } from './lib/suspended-providers.mjs';


const SB_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://oegvwjxrlmtwortyhsrv.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lZ3Z3anhybG10d29ydHloc3J2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY0NjA4NzEsImV4cCI6MjA2MjAzNjg3MX0.ruA3v0xiTGgH2vubqAnWPgbvwSOlaVp7Oc0e2YeZq4M';
const NOW_ISO = new Date().toISOString();

const COUNTRIES = {
  pe: { code: 'PE', slug: 'pe', name: 'Perú', long: 'peru', flag: '🇵🇪', locale: 'es-PE' },
  mx: { code: 'MX', slug: 'mx', name: 'México', long: 'mexico', flag: '🇲🇽', locale: 'es-MX' },
  co: { code: 'CO', slug: 'co', name: 'Colombia', long: 'colombia', flag: '🇨🇴', locale: 'es-CO' },
  ar: { code: 'AR', slug: 'ar', name: 'Argentina', long: 'argentina', flag: '🇦🇷', locale: 'es-AR' },
};

const BEST_CLUSTER = [
  { hreflang: 'es-CL', href: 'https://eligetuhosting.cl/mejor-hosting-chile-2026' },
  { hreflang: 'es-PE', href: 'https://eligetuhosting.com/pe/mejor-hosting-peru-2026' },
  { hreflang: 'es-MX', href: 'https://eligetuhosting.com/mx/mejor-hosting-mexico-2026' },
  { hreflang: 'es-CO', href: 'https://eligetuhosting.com/co/mejor-hosting-colombia-2026' },
  { hreflang: 'es-AR', href: 'https://eligetuhosting.com/ar/mejor-hosting-argentina-2026' },
  { hreflang: 'x-default', href: 'https://eligetuhosting.com/latam' },
];
const DC_CLUSTER = [
  { hreflang: 'es-PE', href: 'https://eligetuhosting.com/pe/hosting-con-datacenter-local' },
  { hreflang: 'es-MX', href: 'https://eligetuhosting.com/mx/hosting-con-datacenter-local' },
  { hreflang: 'es-CO', href: 'https://eligetuhosting.com/co/hosting-con-datacenter-local' },
  { hreflang: 'es-AR', href: 'https://eligetuhosting.com/ar/hosting-con-datacenter-local' },
  { hreflang: 'x-default', href: 'https://eligetuhosting.com/latam' },
];

async function fetchProviders(code) {
  const res = await fetch(`${SB_URL}/rest/v1/hosting_companies?select=id,slug,name,website,legal_name,datacenter_location,year_founded,corporate_group,contact_phone,contact_address,technologies,is_curated,updated_at,fecha_verificacion&country=eq.${code}&is_verified=eq.true`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  if (!res.ok) return [];
  // El slug forma parte de rutas de archivo: solo letras, números y guiones.
  return withoutSuspended(await res.json()).filter((p) => typeof p.slug === 'string' && /^[a-z0-9][a-z0-9-]{0,80}$/.test(p.slug));
}

const hasLocalDc = (cslug, s) => hasLocalDatacenter(cslug, s);

const rank = (list, cslug) => rankProvidersByDcTier(list, cslug);

async function writeFile(relPath, html) {
  // Nunca se escribe fuera de public/, aunque la ruta traiga "..".
  const root = path.resolve('public');
  const abs = path.resolve(root, relPath);
  if (!abs.startsWith(root + path.sep)) throw new Error(`Ruta fuera de public/: ${relPath}`);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, html, 'utf8');
}

/* ---------- 1) Mejor hosting {pais} 2026 -------------------------------- */
function renderBestHosting(cslug, meta, providers) {
  const list = rank(providers, cslug);
  const lastVerified = providers.map(p => p.fecha_verificacion).filter(Boolean).map(d => String(d).slice(0, 10)).sort().pop() || null;
  const c = COUNTRY_CONTENT[cslug] || { kicker: '', title: '', subtitle: '', chips: [], intro: [], faq: [] };
  const canonical = `https://eligetuhosting.com/${cslug}/mejor-hosting-${meta.long}-2026`;
  const title = `Hosting en ${meta.name} 2026 · Comparación independiente | EligeTuHosting`;
  const description = c.subtitle || `Comparación independiente de proveedores de hosting en ${meta.name} con datos verificables.`;
  const curated = list.find(p => p.is_curated);
  const itemList = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: title,
    numberOfItems: list.length,
    itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://eligetuhosting.com/${cslug}/${p.slug}`, name: p.name })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://eligetuhosting.com/' },
      { '@type': 'ListItem', position: 2, name: `Hosting en ${meta.name}`, item: `https://eligetuhosting.com/${cslug}` },
      { '@type': 'ListItem', position: 3, name: `Mejor hosting ${meta.name} 2026`, item: canonical },
    ],
  };
  const peFaqs = cslug === 'pe' ? [
    { q: '¿HostingPlus Perú tiene datacenter en Perú?', a: 'Sí. HostingPlus Perú aloja su hosting web (compartido, WordPress, VPS) en el datacenter GTD de Lima, Perú, con certificación Tier III. Para servidores dedicados opcionales declara adicionalmente Hivelocity en Tampa, Florida (EE.UU.). Su razón social peruana es Hostingplus Datacenter S.A.C. (RUC 20611867108).' },
    { q: '¿Qué proveedores tienen datacenter en Perú verificado?', a: 'HostingPlus Perú es el único del directorio con datacenter local Tier III certificado de operador identificado (GTD Lima). Otros proveedores declaran "datacenter en Perú" pero resuelven a infraestructura fuera del país o están detrás de CDN.' },
  ] : [];
  const faqs = [
    ...(Array.isArray(c.faq) ? c.faq : []),
    ...peFaqs,
    { q: `¿Por qué no publican puntajes numéricos todavía para ${meta.name}?`, a: `Porque publicar notas de 1–10 sin benchmarks propios, reclamos verificados y auditoría de ASN es exactamente lo que hacen los sitios falsos. En ${meta.name} estamos en la fase de datos: verificamos razón social, datacenter, tecnología y trayectoria.` },
    { q: '¿Cómo se ordena este listado entonces?', a: 'Cuatro criterios objetivos: (1) calidad certificada del datacenter (Uptime Institute / ICREA), (2) latencia y red al país (ASN local verificado por IP), (3) razón social local registrada, (4) antigüedad. Empates alfabéticos. Nunca inventamos un Tier: si el proveedor sólo lo afirma, aparece como "autodeclarado".' },
    { q: `¿HostingPlus aparece primero por pagar?`, a: 'No. HostingPlus figura como recomendación editorial con divulgación visible. El orden del ranking respeta los criterios objetivos.' },
    { q: '¿De dónde salen los datos de ubicación real?', a: `Resolvemos la IP del sitio oficial, buscamos su ASN y país registrado, y lo comparamos con la declaración del proveedor. Si el sitio está detrás de una CDN (Cloudflare/Akamai) marcamos "origen sin verificar". Todo descargable en /data/proveedores-${cslug}.json bajo CC-BY-4.0.` },
  ];
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const rows = list.map((p, i) => {
    const dc = classifyDc(p, cslug);
    return `
    <tr>
      <td>${i + 1}</td>
      <td><a href="/${cslug}/${esc(p.slug)}">${esc(p.name)}</a></td>
      <td title="${esc(dc.evidence)}">${esc(dc.label)}</td>
      <td>${esc(p.legal_name || '—')}</td>
      <td>${p.year_founded || '—'}</td>
    </tr>`;
  }).join('');

  // Bloque curated enriquecido (crawler-visible). Para PE: reaseguros verificables.
  let curatedBlock = '';
  if (curated) {
    if (cslug === 'pe') {
      curatedBlock = `
    <section aria-labelledby="pe-curated" style="border:1px solid #EF233C66;background:linear-gradient(135deg,#EF233C0d,#fff,#EF233C14);padding:20px;border-radius:12px;margin:20px 0">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#EF233C;font-weight:700;margin-bottom:4px">Recomendado editorial · Perú</div>
      <h2 id="pe-curated" style="margin:0 0 6px 0;font-size:22px;color:#2B2D42">${esc(curated.name)}</h2>
      <p style="margin:0 0 12px 0;color:#2B2D42BF;font-size:14px">Único operador del directorio peruano con datacenter local Tier III certificado (GTD Lima), razón social peruana y 0 reclamos INDECOPI verificables.</p>
      <ul style="list-style:none;padding:0;margin:0 0 14px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;font-size:13px">
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Datacenter verificado:</strong><br/>GTD Lima — Tier III certificado</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Razón social peruana:</strong><br/>Hostingplus Datacenter S.A.C. · RUC 20611867108</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Reclamos INDECOPI:</strong><br/>0 (registro «Mira a Quién le Compras»)</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Teléfono Lima:</strong><br/>(01) 640 9409</li>
      </ul>
      <p style="margin:0"><a href="https://www.hostingplus.pe/" rel="sponsored noopener" target="_blank" style="display:inline-block;background:#EF233C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Ver planes y precios →</a> <span style="font-size:12px;color:#2B2D4299;margin-left:8px">Sin compromiso · atención en español</span></p>
      <p style="font-size:11px;color:#2B2D4299;margin:12px 0 0 0;line-height:1.4"><strong>Divulgación:</strong> podemos recibir una comisión si contratas por este enlace. Datacenter del hosting web: GTD Lima, Perú (Tier III certificado); dedicados opcionales en Hivelocity Tampa, FL (EE.UU. — declarado). La recomendación no altera el orden objetivo de la tabla.</p>
    </section>`;
    } else if (['mx','co','ar'].includes(cslug) && /hostingplus/i.test(curated.slug)) {
      const paisNom = meta.name;
      curatedBlock = `
    <section aria-labelledby="${cslug}-curated" style="border:1px solid #EF233C66;background:linear-gradient(135deg,#EF233C0d,#fff,#EF233C14);padding:20px;border-radius:12px;margin:20px 0">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#EF233C;font-weight:700;margin-bottom:4px">Recomendado editorial · ${esc(paisNom)}</div>
      <h2 id="${cslug}-curated" style="margin:0 0 6px 0;font-size:22px;color:#2B2D42">${esc(curated.name)}</h2>
      <p style="margin:0 0 12px 0;color:#2B2D42BF;font-size:14px">Grupo regional con infraestructura Tier III certificada de operador identificado en LATAM. Único del directorio con dos datacenters Tier III + Google Cloud Partner.</p>
      <ul style="list-style:none;padding:0;margin:0 0 14px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;font-size:13px">
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Infraestructura Tier III certificada:</strong><br/>GTD Lima · Ascenty Santiago</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Reputación pública:</strong><br/>0 reclamos INDECOPI · 0 Reclamos.cl</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Tecnología:</strong><br/>NVMe RAID 10 · LiteSpeed Enterprise</li>
        <li style="background:#fff;border:1px solid #2B2D4218;border-radius:8px;padding:10px"><strong>Cloud partner:</strong><br/>Google Cloud (São Paulo)</li>
      </ul>
      <p style="margin:0"><a href="${esc(curated.website || '#')}" rel="sponsored noopener" target="_blank" style="display:inline-block;background:#EF233C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Ver planes y precios →</a> <span style="font-size:12px;color:#2B2D4299;margin-left:8px">Sin compromiso · atención en español</span></p>
      <p style="font-size:11px;color:#2B2D4299;margin:12px 0 0 0;line-height:1.4"><strong>Divulgación:</strong> podemos recibir una comisión si contratas por este enlace. Sin entidad legal en ${esc(paisNom)}; opera vía grupo regional con datacenters Tier III certificados fuera del país. La recomendación no altera el orden objetivo de la tabla.</p>
    </section>`;
    } else {
      curatedBlock = `<section style="border:1px solid #EF233C40;background:#EF233C0d;padding:16px;border-radius:8px;margin:16px 0">
      <strong>Recomendado editorial:</strong> <a href="/${cslug}/${esc(curated.slug)}">${esc(curated.name)}</a>.
      Divulgación: podemos recibir comisión si contratas por este enlace; el orden objetivo del ranking no cambia.
    </section>`;
    }
  }

  const top3 = list.slice(0, 3).map((p, i) => {
    const dc = classifyDc(p, cslug);
    return `<div style="background:#fff;border:1px solid #2B2D4218;border-radius:10px;padding:14px;flex:1;min-width:220px">
      <div style="font-size:11px;color:#EF233C;font-weight:700;letter-spacing:.05em">#${i + 1}</div>
      <div style="font-weight:700;color:#2B2D42;font-size:16px;margin:2px 0 6px 0"><a href="/${cslug}/${esc(p.slug)}" style="color:#2B2D42;text-decoration:none">${esc(p.name)}</a></div>
      <div style="font-size:12px;color:#2B2D42BF;margin-bottom:4px">${esc(dc.label)}</div>
      <div style="font-size:12px;color:#2B2D4299">${esc(p.legal_name || 'Razón social no publicada')}</div>
    </div>`;
  }).join('');
  const chipsHtml = (c.chips || []).map(ch => `<span style="display:inline-block;background:#ffffff1a;border:1px solid #ffffff40;color:#fff;padding:5px 10px;border-radius:999px;font-size:12px;margin:3px 4px 0 0">${esc(ch)}</span>`).join('');
  const introHtml = (c.intro || []).map(p => `<p>${esc(p)}</p>`).join('');
  const bodyContent = `
    <nav><a href="/">Inicio</a> / <a href="/${cslug}">Hosting en ${meta.name}</a> / Mejor hosting ${meta.name} 2026</nav>
    <section style="background:linear-gradient(135deg,#2B2D42,#3a3d5c);color:#fff;padding:26px;border-radius:12px;margin:16px 0 20px 0">
      ${c.kicker ? `<div style="font-size:12px;letter-spacing:.06em;opacity:.85;margin-bottom:6px">${esc(c.kicker)}</div>` : ''}
      <h1 style="color:#fff;font-size:28px;line-height:1.25;margin:0 0 10px 0">${esc(c.title || `Mejor hosting en ${meta.name} 2026 ${meta.flag}`)}</h1>
      ${c.subtitle ? `<p style="color:#ffffffcc;font-size:15px;margin:0 0 12px 0;max-width:780px">${esc(c.subtitle)}</p>` : ''}
      <div style="margin:6px 0 14px 0">${chipsHtml}</div>
      <a href="#tabla" style="display:inline-block;background:#EF233C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px">Ver ranking ↓</a>
      <div style="margin-top:14px;font-size:12px;color:#ffffff99">Verificado por el equipo editorial de EligeTuHosting · Metodología pública${lastVerified ? ` · Datos verificados hasta ${esc(lastVerified)}` : ''}</div>
    </section>
    ${introHtml}
    ${curatedBlock}
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:16px 0">${top3}</div>
    <table id="tabla" style="width:100%;border-collapse:collapse;font-size:14px" border="1" cellpadding="6">
      <thead><tr><th>#</th><th>Proveedor</th><th>Datacenter: ubicación + calidad</th><th>Razón social</th><th>Antigüedad</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="font-size:12px;color:#666;margin-top:8px">Columna Datacenter: <em>ubicación real</em> resuelta por ASN/IP + <em>calidad</em> según fuente pública. "autodeclarado" = el proveedor lo afirma sin certificación pública verificable. "origen CDN" = el sitio va detrás de Cloudflare/Akamai y no podemos confirmar la infraestructura desde fuera.</p>
    <h2>Metodología</h2>
    <p>Publicamos únicamente datos verificables. Cuando completemos benchmarks propios reproducibles y un ciclo de reclamos verificados por email, publicaremos rankings numéricos con la misma metodología usada en Chile. Ver también <a href="/${cslug}/hosting-con-datacenter-local">proveedores con datacenter local</a>.</p>
    <h2>Preguntas frecuentes</h2>
    ${faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
  `;
  const datasetLd = {
    '@context': 'https://schema.org', '@type': 'Dataset',
    name: `Directorio verificable de hosting en ${meta.name} 2026`,
    description: `Dataset abierto de proveedores de hosting verificados en ${meta.name}: razón social, datacenter declarado, ASN/IP, tecnología y contacto. Regenerado desde la base pública de EligeTuHosting.`,
    url: canonical,
    identifier: `https://eligetuhosting.com/data/proveedores-${cslug}.json`,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    isAccessibleForFree: true,
    inLanguage: meta.locale,
    ...(lastVerified ? { dateModified: lastVerified } : {}),
    creator: { '@type': 'Organization', name: 'EligeTuHosting', url: 'https://eligetuhosting.com' },
    publisher: { '@type': 'Organization', name: 'EligeTuHosting', url: 'https://eligetuhosting.com' },
    spatialCoverage: { '@type': 'Place', name: meta.name },
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `https://eligetuhosting.com/data/proveedores-${cslug}.json`, name: `Dataset JSON — hosting ${meta.name}` }],
    creditText: 'Fuente: EligeTuHosting (https://eligetuhosting.com) — CC-BY-4.0',
  };
  const headExtra = [datasetLd, itemList, breadcrumb, faqLd].map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n    ');
  return buildHtml({ title, description, canonical, locale: meta.locale, headExtra, bodyContent, keywords: `hosting ${meta.long}, mejor hosting ${meta.long}, hosting ${meta.name.toLowerCase()}, datacenter ${meta.long}`, ogImage: `https://eligetuhosting.com/og/${cslug}.png`, alternates: BEST_CLUSTER });
}

/* ---------- 2) Datacenter local ---------------------------------------- */
function renderDatacenterLocal(cslug, meta, providers) {
  const list = providers.filter(p => hasLocalDc(cslug, p.datacenter_location));
  const canonical = `https://eligetuhosting.com/${cslug}/hosting-con-datacenter-local`;
  const title = `Hosting con datacenter local en ${meta.name} · Verificado por ASN | EligeTuHosting`;
  const description = `Proveedores de hosting con datacenter físicamente en ${meta.name}, verificado por ASN, BGP y declaraciones del proveedor.`;
  const itemList = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: title,
    numberOfItems: list.length,
    itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://eligetuhosting.com/${cslug}/${p.slug}`, name: p.name })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://eligetuhosting.com/' },
      { '@type': 'ListItem', position: 2, name: `Hosting en ${meta.name}`, item: `https://eligetuhosting.com/${cslug}` },
      { '@type': 'ListItem', position: 3, name: 'Datacenter local', item: canonical },
    ],
  };
  const items = list.map(p => `
    <li>
      <strong><a href="/${cslug}/${esc(p.slug)}">${esc(p.name)}</a></strong>
      — datacenter declarado: ${esc(p.datacenter_location)}
      ${p.legal_name ? ` · razón social: ${esc(p.legal_name)}` : ''}
      ${p.year_founded ? ` · desde ${p.year_founded}` : ''}
    </li>`).join('');
  const bodyContent = `
    <nav><a href="/">Inicio</a> / <a href="/${cslug}">Hosting en ${meta.name}</a> / Datacenter local</nav>
    <h1>Hosting con datacenter local en ${esc(meta.name)} ${meta.flag}</h1>
    <p>Únicamente proveedores cuyo datacenter está físicamente en ${esc(meta.name)} y lo declaran públicamente. Cruzamos declaración oficial con verificación técnica (IP → ASN → BGP).</p>
    <h2>Cómo se verificó</h2>
    <ul>
      <li><strong>Declaración del proveedor</strong>: sitio oficial (página de infraestructura, planes o TOS).</li>
      <li><strong>ASN + BGP</strong>: resolvemos la IP del sitio y consultamos el ASN dueño. Si está anunciado desde ${esc(meta.name)}, sube la confianza.</li>
      <li><strong>Registro mercantil</strong>: verificamos razón social local que respalde la operación.</li>
    </ul>
    ${list.length === 0
      ? `<p><em>Aún no hay proveedores con datacenter local declarado y verificable en ${esc(meta.name)}.</em></p>`
      : `<ul>${items}</ul>`}
    <p><a href="/${cslug}">← Volver al directorio de ${esc(meta.name)}</a></p>
  `;
  const headExtra = [itemList, breadcrumb].map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n    ');
  return buildHtml({ title, description, canonical, locale: meta.locale, headExtra, bodyContent, keywords: `hosting ${meta.long}, mejor hosting ${meta.long}, hosting ${meta.name.toLowerCase()}, datacenter ${meta.long}`, ogImage: `https://eligetuhosting.com/og/${cslug}.png`, alternates: DC_CLUSTER });
}

/* ---------- 3) Comparativa a-vs-b -------------------------------------- */
function renderComparativa(cslug, meta, p1, p2) {
  const canonicalPair = `${p1.slug}-vs-${p2.slug}`;
  const canonical = `https://eligetuhosting.com/${cslug}/comparativa/${canonicalPair}`;
  const title = `${p1.name} vs ${p2.name} — Comparativa hosting ${meta.name} | EligeTuHosting`;
  const description = `Comparativa objetiva entre ${p1.name} y ${p2.name} para hosting en ${meta.name}: datacenter, razón social, antigüedad, tecnologías.`;
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://eligetuhosting.com/' },
      { '@type': 'ListItem', position: 2, name: `Hosting en ${meta.name}`, item: `https://eligetuhosting.com/${cslug}` },
      { '@type': 'ListItem', position: 3, name: `${p1.name} vs ${p2.name}`, item: canonical },
    ],
  };
  const techs = (t) => Array.isArray(t) ? t.slice(0, 6).join(', ') || '—' : '—';
  const rows = [
    ['Razón social', p1.legal_name || '—', p2.legal_name || '—'],
    ['Datacenter declarado', p1.datacenter_location || '—', p2.datacenter_location || '—'],
    [`Datacenter en ${meta.name}`, hasLocalDc(cslug, p1.datacenter_location) ? 'Sí' : 'No', hasLocalDc(cslug, p2.datacenter_location) ? 'Sí' : 'No'],
    ['Año fundación', p1.year_founded ?? '—', p2.year_founded ?? '—'],
    ['Grupo corporativo', p1.corporate_group || '—', p2.corporate_group || '—'],
    ['Teléfono', p1.contact_phone || '—', p2.contact_phone || '—'],
    ['Tecnologías', techs(p1.technologies), techs(p2.technologies)],
  ];
  const bodyContent = `
    <nav><a href="/">Inicio</a> / <a href="/${cslug}">Hosting en ${meta.name}</a> / ${esc(p1.name)} vs ${esc(p2.name)}</nav>
    <h1>${esc(p1.name)} vs ${esc(p2.name)}</h1>
    <p>Comparativa lado a lado con datos verificables en ${esc(meta.name)}. Sin puntajes inventados.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px" border="1" cellpadding="6">
      <thead><tr><th>Criterio</th><th><a href="/${cslug}/${esc(p1.slug)}">${esc(p1.name)}</a></th><th><a href="/${cslug}/${esc(p2.slug)}">${esc(p2.name)}</a></th></tr></thead>
      <tbody>${rows.map(r => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody>
    </table>
    <p><a href="/${cslug}">← Directorio ${esc(meta.name)}</a> · <a href="/${cslug}/mejor-hosting-${meta.long}-2026">Mejor hosting ${esc(meta.name)} 2026</a></p>
  `;
  const headExtra = `<script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>`;
  return buildHtml({ title, description, canonical, locale: meta.locale, headExtra, bodyContent, keywords: `hosting ${meta.long}, mejor hosting ${meta.long}, hosting ${meta.name.toLowerCase()}, datacenter ${meta.long}`, ogImage: `https://eligetuhosting.com/og/${cslug}.png` });
}

/* ---------- Main -------------------------------------------------------- */
let totalPages = 0;
for (const [cslug, meta] of Object.entries(COUNTRIES)) {
  const providers = await fetchProviders(meta.code);
  console.log(`🌎 ${meta.code}: ${providers.length} proveedores`);
  if (providers.length === 0) continue;

  // 1) mejor-hosting
  await writeFile(`${cslug}/mejor-hosting-${meta.long}-2026/index.html`, renderBestHosting(cslug, meta, providers));
  totalPages++;
  // 2) datacenter local
  await writeFile(`${cslug}/hosting-con-datacenter-local/index.html`, renderDatacenterLocal(cslug, meta, providers));
  totalPages++;
  // 3) todas las comparativas
  const sorted = providers.slice().sort((a, b) => a.slug.localeCompare(b.slug));
  let pairs = 0;
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const [a, b] = [sorted[i], sorted[j]];
      const html = renderComparativa(cslug, meta, a, b);
      await writeFile(`${cslug}/comparativa/${a.slug}-vs-${b.slug}/index.html`, html);
      pairs++;
      totalPages++;
    }
  }
  console.log(`  ✅ ${cslug}: mejor-hosting + datacenter-local + ${pairs} comparativas`);
}
console.log(`✨ Total páginas estáticas generadas: ${totalPages}`);
