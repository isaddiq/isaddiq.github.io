// Writes the plain pages that search engines and Google Scholar read:
//
//   papers/index.html          every publication
//   papers/<slug>/index.html   each publication that has an "abstract"
//   tools/index.html           every tool
//   tools/<slug>/index.html    each tool
//   data/pages.json            which entries have a page (the site links to them)
//   sitemap.xml
//
// Everything comes from data/publications.json and data/software.json. Run it
// after editing either file:
//
//   node scripts/build-pages.mjs

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../assets/js/citation.js';

const { bibtex, citationKey, doiOf, splitVolume, words } = globalThis.PubCite;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://isaddiq.github.io/';
const NAME = 'Saddiq Ur Rehman';
const PERSON = { '@type': 'Person', '@id': `${SITE}#person`, name: NAME, url: SITE };
const SHARE_IMAGE = 'assets/images/meta/saddiq-ur-rehman-portfolio-thumbnail.jpg';
const PORTRAIT = 'assets/images/profile/Profile_1.png';
const TODAY = new Date().toISOString().slice(0, 10);

const TYPES = [
    { key: 'journals', label: 'International Journals' },
    { key: 'conferences', label: 'International Conferences' },
    { key: 'korean_conferences', label: 'Korean Conferences' },
    { key: 'technical_reports', label: 'Technical Reports' }
];

const read = path => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n');
const publications = JSON.parse(read('data/publications.json'));
const tools = JSON.parse(read('data/software.json')).tools;

const esc = value => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = value => JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
const plain = html => String(html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Cut to a whole word for descriptions. */
function shorten(text, max) {
    const clean = plain(text);
    if (clean.length <= max) return clean;
    return clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…';
}

function slugOf(title) {
    let slug = '';
    for (const word of words(title)) {
        if (slug.length + word.length > 70) break;
        slug += (slug ? '-' : '') + word;
    }
    return slug;
}

// --------------------------------------------------------------------------
// Files: only rewritten when they change, so sitemap dates stay meaningful
// --------------------------------------------------------------------------

const oldDates = new Map();
if (existsSync(join(ROOT, 'sitemap.xml'))) {
    for (const [, loc, date] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
        oldDates.set(loc, date);
    }
}
const sitemap = [];
let written = 0;

function write(path, content) {
    const file = join(ROOT, path);
    if (existsSync(file) && read(path) === content) return false;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
    written += 1;
    return true;
}

function writePage(path, content) {
    const url = SITE + path;
    const changed = write(`${path}index.html`, content);
    sitemap.push({ url, date: changed ? TODAY : oldDates.get(url) || TODAY });
}

/** Remove the page folders of entries that no longer exist. */
function prune(folder, keep) {
    for (const entry of readdirSync(join(ROOT, folder), { withFileTypes: true })) {
        if (entry.isDirectory() && !keep.has(entry.name)) {
            rmSync(join(ROOT, folder, entry.name, 'index.html'), { force: true });
            if (!readdirSync(join(ROOT, folder, entry.name)).length) rmSync(join(ROOT, folder, entry.name), { recursive: true });
            console.log(`removed ${folder}/${entry.name}/`);
        }
    }
}

// --------------------------------------------------------------------------
// Page frame
// --------------------------------------------------------------------------

function page({ path, title, description, image = SHARE_IMAGE, meta = '', data, crumbs, body, active }) {
    const url = SITE + path;
    const nav = [['#home', 'Home'], ['#publications', 'Publications'], ['#projects', 'Projects'], ['#tools', 'Tools'], ['#contact', 'Contact']]
        .map(([hash, label]) => `<a href="/${hash}"${label === active ? ' class="active"' : ''}>${label}</a>`).join('\n          ');
    const breadcrumb = {
        '@type': 'BreadcrumbList',
        itemListElement: [[NAME, ''], ...crumbs].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + to }))
    };
    return `<!doctype html>
<!-- Written by scripts/build-pages.mjs; edit the JSON files in data/ instead -->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="author" content="${NAME}" />
    <meta name="theme-color" content="#f2f4f6" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="/assets/images/meta/favicon.ico?v=2" sizes="any" />
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/images/meta/apple-touch-icon.png?v=2" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta name="twitter:card" content="summary_large_image" />
${meta}    <link rel="preload" href="/assets/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin />
    <script>
      try {
        var savedTheme = localStorage.getItem("preferred-theme");
        if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);
      } catch (e) {}
    </script>
    <link rel="stylesheet" href="/assets/css/styles.css" />
    <script type="application/ld+json">
${json({ '@context': 'https://schema.org', '@graph': [...data, breadcrumb] })}
    </script>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="header-inner">
        <a href="/" class="site-logo"><span class="logo-name">${NAME}</span></a>
        <nav class="page-nav" aria-label="Sections">
          ${nav}
        </nav>
      </div>
    </header>
    <main class="container page" id="main">
      <nav class="page-crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>${crumbs.map(([name, to], i) => i < crumbs.length - 1 ? ` / <a href="/${to}">${esc(name)}</a>` : ` / <span aria-current="page">${esc(name)}</span>`).join('')}
      </nav>
${body}
    </main>
    <footer class="site-footer">
      <div class="footer-inner">
        <p class="footer-copyright">
          &copy; ${NAME} <a href="/papers/">All papers</a> <a href="/tools/">All tools</a>
        </p>
      </div>
    </footer>
  </body>
</html>
`;
}

const links = items => items.length ? `      <p class="page-actions">
${items.map(([href, label], i) => `        <a class="btn${i ? '' : ' btn-primary'}" href="${esc(href)}">${esc(label)}</a>`).join('\n')}
      </p>
` : '';

// --------------------------------------------------------------------------
// Papers
// --------------------------------------------------------------------------

const venueOf = pub => pub.conference || pub.journal || '';

function reference(pub) {
    return [venueOf(pub), pub.volume, pub.pages].filter(Boolean).join(', ') + ` (${pub.year})${pub.status ? `, ${pub.status.toLowerCase()}` : ''}`;
}

const authorLine = pub => pub.authors.map(name => name === NAME ? `<strong>${name}</strong>` : esc(name)).join(', ');

/** The tags Google Scholar reads (Highwire Press names). */
function scholarTags(pub) {
    const { volume, number } = splitVolume(pub.volume);
    const [first, last] = String(pub.pages || '').split(/[-–]/);
    return [
        ['title', pub.title],
        ...pub.authors.map(name => ['author', name]),
        ['publication_date', pub.year],
        [pub.conference ? 'conference_title' : 'journal_title', venueOf(pub)],
        ['volume', volume], ['issue', number], ['firstpage', first], ['lastpage', last],
        ['doi', doiOf(pub)],
        ['pdf_url', pub.pdf]
    ].filter(([, value]) => value)
        .map(([name, value]) => `    <meta name="citation_${name}" content="${esc(value)}" />\n`).join('');
}

function articleData(pub, url) {
    return {
        '@type': 'ScholarlyArticle',
        '@id': `${url}#article`,
        headline: pub.title,
        name: pub.title,
        url,
        abstract: pub.abstract,
        author: pub.authors.map(name => name === NAME ? PERSON : { '@type': 'Person', name }),
        datePublished: String(pub.year),
        isPartOf: { '@type': pub.conference ? 'PublicationEvent' : 'Periodical', name: venueOf(pub) },
        pagination: pub.pages || undefined,
        keywords: (pub.topics || []).join(', '),
        sameAs: pub.doi || undefined,
        isAccessibleForFree: pub.openAccess || undefined
    };
}

const everything = TYPES.flatMap(({ key }) => publications[key] || []);
const papers = everything.filter(pub => pub.abstract).map(pub => ({ pub, path: `papers/${slugOf(pub.title)}/` }));
const toolPages = tools.map(tool => ({ tool, path: `tools/${tool.id}/` }));

for (const [what, list] of [['publication id', everything.map(pub => pub.id)], ['page', papers.map(p => p.path)], ['citation key', everything.map(citationKey)]]) {
    const twice = list.filter((value, i) => list.indexOf(value) !== i);
    if (twice.length && what !== 'citation key') throw new Error(`Duplicate ${what}: ${twice.join(', ')}`);
    if (twice.length) console.warn(`Duplicate ${what}: ${twice.join(', ')}`);
}

for (const { pub, path } of papers) {
    const related = toolPages.filter(({ tool }) => pub.doi && (tool.actions || []).some(action => action.href === pub.doi));
    const badges = [pub.openAccess && 'Open access', ...(pub.badges || [])].filter(Boolean);
    writePage(path, page({
        path,
        title: `${shorten(pub.title, 90)} | ${NAME}`,
        description: shorten(pub.abstract, 158),
        meta: scholarTags(pub),
        data: [articleData(pub, SITE + path)],
        crumbs: [['Papers', 'papers/'], [shorten(pub.title, 60), path]],
        active: 'Publications',
        body: `      <h1>${esc(pub.title)}</h1>
      <p class="page-authors">${authorLine(pub)}</p>
      <p class="pub-journal">${esc(reference(pub))}</p>
${badges.length ? `      <p class="chip-list">${badges.map(badge => `<span class="chip">${esc(badge)}</span>`).join('')}</p>\n` : ''}${links([[pub.doi, pub.openAccess ? 'Read the full text' : 'View at publisher'], ...(pub.pdf ? [[pub.pdf, 'PDF']] : [])])}      <h2>Abstract</h2>
      <p>${esc(pub.abstract)}</p>
${pub.license ? `      <p class="page-note">&copy; The authors. Published open access under ${esc(pub.license)}.</p>\n` : ''}      <h2>Cite this paper</h2>
      <pre class="pub-bibtex pub-panel" tabindex="0">${esc(bibtex(pub))}</pre>
${related.length ? `      <h2>Related software</h2>
      <ul class="page-list">
${related.map(({ tool, path: to }) => `        <li><a href="/${to}">${esc(tool.title)}</a></li>`).join('\n')}
      </ul>
` : ''}      <h2>Topics</h2>
      <p class="chip-list">${(pub.topics || []).map(topic => `<span class="chip">${esc(topic)}</span>`).join('')}</p>`
    }));
}

const paperPath = new Map(papers.map(({ pub, path }) => [pub.id, path]));
writePage('papers/', page({
    path: 'papers/',
    title: `Papers by ${NAME}: BIM, XR and modular construction`,
    description: `All ${everything.length} publications by ${NAME} on BIM, extended reality, AI, digital twins and modular construction, with abstracts, open access links and citations.`,
    data: [{
        '@type': 'CollectionPage', '@id': `${SITE}papers/`, url: `${SITE}papers/`, name: `Papers by ${NAME}`, about: PERSON,
        mainEntity: { '@type': 'ItemList', numberOfItems: papers.length, itemListElement: papers.map(({ pub, path }, i) => ({ '@type': 'ListItem', position: i + 1, name: pub.title, url: SITE + path })) }
    }],
    crumbs: [['Papers', 'papers/']],
    active: 'Publications',
    body: `      <h1>Papers</h1>
      <p>All ${everything.length} publications. For filters and search, see <a href="/#publications">Publications</a>.</p>
${TYPES.map(({ key, label }) => `      <h2>${label}</h2>
      <ol class="page-list">
${(publications[key] || []).map(pub => {
        const to = paperPath.has(pub.id) ? `/${paperPath.get(pub.id)}` : [pub.doi, pub.link].find(Boolean);
        return `        <li>${to ? `<a href="${esc(to)}">${esc(pub.title)}</a>` : `<strong>${esc(pub.title)}</strong>`}<br />${authorLine(pub)}. <em>${esc(reference(pub))}</em></li>`;
    }).join('\n')}
      </ol>`).join('\n')}`
}));

// --------------------------------------------------------------------------
// Tools
// --------------------------------------------------------------------------

/** The tool's own picture: its preview, else its video's poster. */
function toolImage(tool) {
    if (tool.previewImage && !tool.previewImage.includes('/covers/')) return tool.previewImage;
    return (tool.sections || []).map(section => section.poster).find(Boolean) || tool.previewImage || SHARE_IMAGE;
}

for (const { tool, path } of toolPages) {
    const image = toolImage(tool);
    const actions = (tool.actions || []).map(action => [action.href, action.label]);
    const repository = actions.map(([href]) => href).find(href => /^https:\/\/github\.com\//.test(href));
    const related = papers.filter(({ pub }) => pub.doi && actions.some(([href]) => href === pub.doi));
    const text = (tool.sections || []).filter(section => section.type === 'info' || section.type === 'features');
    writePage(path, page({
        path,
        title: `${tool.title}${text[0] ? `: ${shorten(text[0].title, 60)}` : ''} | ${NAME}`,
        description: shorten(tool.description, 158),
        image,
        data: [{
            '@type': 'SoftwareApplication', '@id': `${SITE}${path}#software`, name: tool.title, url: SITE + path,
            description: plain(tool.description), image: SITE + image, applicationCategory: 'DesignApplication',
            author: PERSON, sameAs: actions.map(([href]) => href),
            subjectOf: repository ? { '@type': 'SoftwareSourceCode', name: tool.title, codeRepository: repository } : undefined
        }],
        crumbs: [['Tools', 'tools/'], [tool.title, path]],
        active: 'Tools',
        body: `      <h1>${esc(tool.title)}</h1>
      <p>${esc(tool.description)}</p>
${links(actions)}      <img class="page-image" src="/${image}" alt="${esc(tool.title)} preview" />
${text.map(section => `      <h2>${esc(section.title)}</h2>
${section.type === 'info'
        ? (section.paragraphs || []).map(p => `      <p>${p}</p>`).join('\n')
        : `      <ul class="page-list">\n${(section.items || []).map(item => `        <li>${item.html}</li>`).join('\n')}\n      </ul>`}`).join('\n')}
${related.length ? `      <h2>Paper</h2>
      <ul class="page-list">
${related.map(({ pub, path: to }) => `        <li><a href="/${to}">${esc(pub.title)}</a></li>`).join('\n')}
      </ul>` : ''}`
    }));
}

writePage('tools/', page({
    path: 'tools/',
    title: `BIM, robotics and XR tools by ${NAME}`,
    description: `${tools.length} BIM, robotics and XR tools by ${NAME}: Revit plugins, browser-based IFC apps, Unity packages and digital twins.`,
    data: [{
        '@type': 'CollectionPage', '@id': `${SITE}tools/`, url: `${SITE}tools/`, name: `Tools by ${NAME}`, about: PERSON,
        mainEntity: { '@type': 'ItemList', numberOfItems: tools.length, itemListElement: toolPages.map(({ tool, path }, i) => ({ '@type': 'ListItem', position: i + 1, name: tool.title, url: SITE + path })) }
    }],
    crumbs: [['Tools', 'tools/']],
    active: 'Tools',
    body: `      <h1>Tools</h1>
      <ul class="page-list">
${toolPages.map(({ tool, path }) => `        <li><a href="/${path}">${esc(tool.title)}</a><br />${esc(tool.description)}</li>`).join('\n')}
      </ul>`
}));

// --------------------------------------------------------------------------
// Index of pages, and the sitemap
// --------------------------------------------------------------------------

prune('papers', new Set(papers.map(({ path }) => path.split('/')[1])));
prune('tools', new Set(tools.map(tool => tool.id)));

write('data/pages.json', JSON.stringify({
    papers: Object.fromEntries(papers.map(({ pub, path }) => [pub.id, path])),
    tools: Object.fromEntries(toolPages.map(({ tool, path }) => [tool.id, path]))
}, null, 2) + '\n');

const image = (path, title) => `
        <image:image>
            <image:loc>${SITE}${path}</image:loc>
            <image:title>${title}</image:title>
        </image:image>`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
    <url>
        <loc>${SITE}</loc>
        <lastmod>${written ? TODAY : oldDates.get(SITE) || TODAY}</lastmod>${image(SHARE_IMAGE, `${NAME} academic portfolio preview`)}${image(PORTRAIT, `${NAME} profile photo`)}
    </url>
${sitemap.map(({ url, date }) => `    <url>
        <loc>${url}</loc>
        <lastmod>${date}</lastmod>
    </url>`).join('\n')}
</urlset>
`);

console.log(`${papers.length} paper pages, ${tools.length} tool pages; ${written} files updated`);
