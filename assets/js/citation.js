/**
 * BibTeX for the entries of data/publications.json.
 *
 * Shared by the page (script.js, "Cite" button) and by scripts/build-pages.mjs,
 * so a citation reads the same wherever it is copied from.
 */
(function (root) {
    const STOP_WORDS = new Set(['a', 'an', 'the', 'of', 'on', 'in', 'for', 'and', 'to', 'by', 'with', 'from']);

    /** "https://doi.org/10.1/x" -> "10.1/x"; '' for anything that is not a DOI link. */
    function doiOf(pub) {
        const match = /^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i.exec(pub.doi || '');
        return match ? match[1] : '';
    }

    /** Lower-case ASCII words of a string. */
    function words(text) {
        return String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    }

    /** e.g. "rehman2026evaluating"; "citationKey" in the data settles a clash. */
    function citationKey(pub) {
        if (pub.citationKey) return pub.citationKey;
        const surname = words((pub.authors || [''])[0]).pop() || 'anon';
        const first = words(pub.title).find(word => !STOP_WORDS.has(word)) || '';
        return `${surname}${pub.year || ''}${first}`;
    }

    /** "32(7)" or "Vol. 19 (S19-1)" -> { volume, number } */
    function splitVolume(volume) {
        const text = String(volume || '').replace(/^vol\.?\s*/i, '').trim();
        const match = /^([^()]+?)\s*\(([^)]+)\)$/.exec(text);
        return match ? { volume: match[1], number: match[2] } : { volume: text, number: '' };
    }

    function escapeTex(value) {
        return String(value).replace(/([&%$#_])/g, '\\$1');
    }

    function bibtex(pub) {
        const isConference = Boolean(pub.conference);
        const { volume, number } = splitVolume(pub.volume);
        const doi = doiOf(pub);
        const link = [pub.doi, pub.link].find(url => /^https?:/i.test(url || '')) || '';
        const fields = [
            // Double braces keep acronyms such as BIM in capitals
            ['title', `{${escapeTex(pub.title)}}`],
            ['author', escapeTex((pub.authors || []).join(' and '))],
            [isConference ? 'booktitle' : 'journal', escapeTex(pub.conference || pub.journal || '')],
            ['volume', escapeTex(volume)],
            ['number', escapeTex(number)],
            ['pages', escapeTex(String(pub.pages || '').replace(/\s*[-–]\s*/g, '--'))],
            ['year', pub.year],
            ['address', isConference ? escapeTex(pub.location || '') : ''],
            ['doi', doi],
            ['url', doi ? '' : link],
            ['note', pub.status ? escapeTex(pub.status) : '']
        ].filter(([, value]) => value);
        const body = fields.map(([name, value]) => `  ${name} = {${value}}`).join(',\n');
        return `@${isConference ? 'inproceedings' : 'article'}{${citationKey(pub)},\n${body}\n}`;
    }

    root.PubCite = { bibtex, citationKey, doiOf, splitVolume, words };
})(globalThis);
