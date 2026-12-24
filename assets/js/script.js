/**
 * Academic Portfolio JavaScript - Fully JSON Data-Driven with Enhanced Features
 * Author: Saddiq Ur Rehman
 * Description: Interactive functionality with custom logos, certificate images, publication numbering
 */

// ==========================================================================
// Theme Toggle Functionality
// ==========================================================================

/**
 * Update the visual state of the theme toggle
 */
function updateThemeToggle(theme) {
    const themeButton = document.getElementById('theme-toggle-btn');
    if (themeButton) {
        themeButton.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        themeButton.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }

    // Browser chrome follows the page background of the active theme
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
        themeColor.setAttribute('content', theme === 'dark' ? '#0d1830' : '#f2f4f6');
    }
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    updateThemeToggle(newTheme);

    // Save theme preference
    localStorage.setItem('preferred-theme', newTheme);

    console.log(`🎨 Theme switched to: ${newTheme}`);
}

/**
 * Initialize theme from user preference or system preference
 */
function initializeTheme() {
    // Check for saved theme preference or default to 'light'
    const savedTheme = localStorage.getItem('preferred-theme');

    // Always default to light mode unless user has explicitly saved a preference
    const theme = savedTheme || 'light';

    document.documentElement.setAttribute('data-theme', theme);
    updateThemeToggle(theme);

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('preferred-theme')) {
            const newTheme = e.matches ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            updateThemeToggle(newTheme);
        }
    });
}

// ==========================================================================
// Mobile Menu Toggle Function
// ==========================================================================

/**
 * Open or close the menu sheet (the header's panel on narrow screens).
 * @param {boolean} open
 */
function setMobileMenu(open) {
    const header = document.getElementById('site-header');
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    if (!header || !menuToggle) return;
    if (header.classList.contains('is-open') === open) return;

    header.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');

    const icon = menuToggle.querySelector('i');
    if (icon) {
        icon.className = open ? 'fas fa-times' : 'fas fa-bars';
    }

    // Prevent body scroll while the sheet covers the page
    document.body.style.overflow = open ? 'hidden' : '';
}

/**
 * Toggle mobile navigation menu
 */
function toggleMobileMenu() {
    const header = document.getElementById('site-header');
    setMobileMenu(!(header && header.classList.contains('is-open')));
}

/**
 * Close mobile menu when clicking outside
 */
function closeMobileMenuOnClickOutside(event) {
    const header = document.getElementById('site-header');
    if (header && header.classList.contains('is-open') && !header.contains(event.target)) {
        setMobileMenu(false);
    }
}

/**
 * Close mobile menu when a nav button is clicked
 */
function closeMobileMenuOnNavClick() {
    setMobileMenu(false);
}

// ==========================================================================
// Tab Navigation Functions
// ==========================================================================

/**
 * Initialize tab from URL hash on page load
 */
function initializeTabFromUrl() {
    showTab(resolveTabName(location.hash.replace('#', '')));
}

/**
 * Register static page controls that are present in index.html
 */
function initializeStaticEventHandlers() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }

    const themeButton = document.getElementById('theme-toggle-btn');
    if (themeButton) {
        themeButton.addEventListener('click', toggleTheme);
    }

    // Note: [data-tab] clicks are handled via delegation in handleDelegatedActionClick
    // so dynamically rendered triggers (e.g. highlight cards) work too.

    document.querySelectorAll('[data-pub]').forEach(button => {
        button.addEventListener('click', () => {
            showPublications(button.dataset.pub);
            scrollToPublicationListTop();
        });
    });

    const scrollButton = document.getElementById('scrollToTop');
    if (scrollButton) {
        scrollButton.addEventListener('click', scrollToTop);
    }

    document.addEventListener('click', handleDelegatedActionClick);
    document.addEventListener('keydown', handleDelegatedActionKeydown);
}

function handleDelegatedActionClick(event) {
    if (!(event.target instanceof Element)) return;

    // The skip link moves focus to the page content without touching the
    // URL hash, which belongs to the tab router.
    if (event.target.closest('.skip-link')) {
        event.preventDefault();
        const main = document.getElementById('main');
        if (main) {
            main.setAttribute('tabindex', '-1');
            main.focus();
        }
        return;
    }

    const newsToggleAll = event.target.closest('[data-news-toggle-all]');
    if (newsToggleAll) {
        event.preventDefault();
        toggleAllNewsCards(newsToggleAll);
        return;
    }

    const newsToggle = event.target.closest('[data-news-toggle]');
    if (newsToggle) {
        event.preventDefault();
        toggleNewsCard(newsToggle);
        return;
    }

    const tabTrigger = event.target.closest('[data-tab]');
    if (tabTrigger) {
        event.preventDefault();
        showTab(tabTrigger.dataset.tab);
        return;
    }

    const closeModalTrigger = event.target.closest('[data-close-modal]');
    if (closeModalTrigger) {
        event.preventDefault();
        closeModal(closeModalTrigger.dataset.closeModal);
        return;
    }

    const closeZoomTrigger = event.target.closest('[data-close-zoom]');
    if (closeZoomTrigger) {
        event.preventDefault();
        closeImageZoom();
        return;
    }

    const imageZoomTrigger = event.target.closest('[data-image-zoom-src]');
    if (imageZoomTrigger) {
        event.preventDefault();
        openImageZoom(imageZoomTrigger.dataset.imageZoomSrc, imageZoomTrigger.dataset.imageZoomAlt || imageZoomTrigger.alt || '');
        return;
    }

    const awardTrigger = event.target.closest('[data-award-id]');
    if (awardTrigger) {
        event.preventDefault();
        openAwardCertificate(awardTrigger.dataset.awardId);
        return;
    }

    const pubPanelTrigger = event.target.closest('[data-pub-panel]');
    if (pubPanelTrigger) {
        togglePubPanel(pubPanelTrigger);
        return;
    }

    const bibtexTrigger = event.target.closest('[data-copy-bibtex]');
    if (bibtexTrigger) {
        copyBibtex(bibtexTrigger);
        return;
    }

    const videoTrigger = event.target.closest('[data-video-src]');
    if (videoTrigger) {
        playVideo(videoTrigger);
        return;
    }

    const projectTrigger = event.target.closest('[data-project-id]');
    if (projectTrigger) {
        event.preventDefault();
        openProjectModal(projectTrigger.dataset.projectId);
        return;
    }

    const seminarTrigger = event.target.closest('[data-seminar-id]');
    if (seminarTrigger) {
        event.preventDefault();
        openSeminarModal(seminarTrigger.dataset.seminarId);
        return;
    }

    const certificateTrigger = event.target.closest('[data-certificate-id]');
    if (certificateTrigger) {
        event.preventDefault();
        openCertificateModal(certificateTrigger.dataset.certificateId);
    }
}

function handleDelegatedActionKeydown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (!(event.target instanceof Element)) return;

    const actionTrigger = event.target.closest('[data-close-modal], [data-close-zoom], [data-image-zoom-src], [data-award-id], [data-project-id], [data-certificate-id], [data-seminar-id]');
    // Buttons and links inside a card already answer to the keyboard
    if (!actionTrigger || event.target.closest('button, a')) return;

    event.preventDefault();
    actionTrigger.click();
}

/**
 * Escape a string for safe use inside HTML attributes / text.
 */
function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Convert a news type into a CSS-safe modifier class (e.g. "Software Release" -> "software-release").
 */
function newsTypeClass(type) {
    return (type || '').toLowerCase().replace(/\s+/g, '-');
}

// The first HIGHLIGHT_COUNT entries of data/news.json (file order, newest at
// the top) are the Home highlight cards; the rest are listed below them, so a
// new entry added at the top pushes the oldest highlight down into the list.
const HIGHLIGHT_COUNT = 4;

/**
 * Render the collapsible News list on Home: every news item after the
 * highlights. The section hides itself when there is nothing left to list.
 */
function renderNewsList() {
    const accordion = document.getElementById('news-accordion');
    if (!accordion) return;

    const section = document.getElementById('news-list-section');
    const items = Array.isArray(newsData) ? newsData.slice(HIGHLIGHT_COUNT) : [];
    if (section) section.hidden = items.length === 0;
    if (items.length === 0) {
        accordion.innerHTML = '';
        return;
    }

    accordion.innerHTML = items.map((item, index) => {
        const typeClass = newsTypeClass(item.type);
        const panelId = `news-detail-${item.id ?? index + HIGHLIGHT_COUNT}`;
        const summary = item.summary ? `<span class="news-card-summary">${escapeHtml(item.summary)}</span>` : '';

        // Software items can reuse the picture + description from the Software tab.
        const software = item.softwareId ? getSoftwareInfo(item.softwareId) : { detail: '', image: null, alt: '' };

        let mediaImages = Array.isArray(item.images) ? item.images.slice() : [];
        if (mediaImages.length === 0 && software.image) {
            mediaImages = [{ src: software.image, alt: software.alt }];
        }

        // A live LinkedIn post embed (from the post's "Embed this post" URL) takes
        // precedence over static images; it renders the real post, image and all.
        const embed = item.embedUrl
            ? `<div class="news-embed">
                <iframe src="${escapeHtml(item.embedUrl)}" title="Embedded LinkedIn post"
                    frameborder="0" allowfullscreen loading="lazy"></iframe>
               </div>`
            : '';

        const images = (!embed && mediaImages.length)
            ? `<div class="news-media-grid">
                ${mediaImages.map(img => `
                    <figure class="news-media">
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy"
                             ${img.fallback ? `onerror="this.onerror=null;this.src='${escapeHtml(img.fallback)}'"` : ''}>
                        ${img.caption ? `<figcaption>${escapeHtml(img.caption)}</figcaption>` : ''}
                    </figure>
                `).join('')}
            </div>`
            : '';

        const detailBody = item.details || software.detail || '';
        const detailsText = detailBody ? `<p class="news-detail-text">${escapeHtml(detailBody)}</p>` : '';

        const link = item.link
            ? `<a class="news-detail-link" href="${escapeHtml(item.link)}" target="_blank" rel="noopener">
                <i class="fas fa-external-link-alt"></i> ${escapeHtml(item.linkLabel || 'Learn more')}
            </a>`
            : '';

        return `
            <article class="news-card news-type-${typeClass}">
                <button type="button" class="news-toggle" data-news-toggle aria-expanded="false" aria-controls="${panelId}">
                    <span class="news-date">${escapeHtml(item.date)}</span>
                    <i class="${escapeHtml(item.icon)} news-icon"></i>
                    <span class="news-card-heading">
                        <span class="news-card-title"><strong>${escapeHtml(item.type)}:</strong> ${escapeHtml(item.title)}</span>
                        ${summary}
                    </span>
                    <i class="fas fa-chevron-down news-chevron" aria-hidden="true"></i>
                </button>
                <div class="news-detail" id="${panelId}">
                    <div class="news-detail-inner">
                        ${detailsText}
                        ${embed}
                        ${images}
                        ${link}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

/**
 * Toggle a single news card open/closed.
 * @param {HTMLElement} toggleBtn - The clicked .news-toggle button
 */
function toggleNewsCard(toggleBtn) {
    const card = toggleBtn.closest('.news-card');
    if (!card) return;
    const isOpen = card.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
}

/**
 * Expand or collapse all news cards and sync the master toggle label.
 * @param {HTMLElement} toggleAllBtn - The .news-toggle-all button
 */
function toggleAllNewsCards(toggleAllBtn) {
    const accordion = document.getElementById('news-accordion');
    if (!accordion) return;

    const expand = toggleAllBtn.getAttribute('aria-expanded') !== 'true';
    accordion.querySelectorAll('.news-card').forEach(card => {
        card.classList.toggle('open', expand);
        const btn = card.querySelector('.news-toggle');
        if (btn) btn.setAttribute('aria-expanded', String(expand));
    });

    toggleAllBtn.setAttribute('aria-expanded', String(expand));
    toggleAllBtn.innerHTML = expand
        ? '<i class="fas fa-chevron-up"></i> Collapse all'
        : '<i class="fas fa-chevron-down"></i> Show all';
}

/**
 * Look up a software tool from softwareData by id.
 * @param {string} id - The software tool id (e.g. "roboaccessbim")
 */
function getSoftwareTool(id) {
    return (Array.isArray(softwareData) ? softwareData : []).find(t => t.id === id) || null;
}

/**
 * Pull the preview image and description for a software tool by id.
 * Lets software highlights/news reuse the exact picture + text from data/software.json.
 * @param {string} id - The software tool id (e.g. "roboaccessbim")
 * @returns {{detail: string, image: string|null, alt: string}}
 */
function getSoftwareInfo(id) {
    const tool = getSoftwareTool(id);
    if (!tool) return { detail: '', image: null, alt: '' };
    return {
        detail: tool.description || '',
        image: tool.previewImage || null,
        alt: tool.title || ''
    };
}

/**
 * Build the href/target attributes and CTA label for a highlight link.
 * Supports external URLs (http...) and internal tab links (#tools);
 * returns null when the item has no link.
 */
function resolveHighlightLink(item) {
    if (item.link && /^https?:/i.test(item.link)) {
        return { attrs: `href="${escapeHtml(item.link)}" target="_blank" rel="noopener"`, cta: item.linkLabel || 'Learn more' };
    }
    if (item.link && item.link.startsWith('#')) {
        const tab = item.link.slice(1);
        return { attrs: `href="${escapeHtml(item.link)}" data-tab="${escapeHtml(tab)}"`, cta: item.linkLabel || 'View' };
    }
    return null;
}

/**
 * Render the Home highlight cards from the first HIGHLIGHT_COUNT news items.
 * A card's picture is the item's "thumbnail" when set (a crop that suits the
 * short card), else its first news image, else its software tool's preview.
 */
function renderHighlights() {
    const container = document.getElementById('highlights-container');
    if (!container) return;

    const items = Array.isArray(newsData) ? newsData.slice(0, HIGHLIGHT_COUNT) : [];
    if (items.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = items.map(item => {
        const typeClass = newsTypeClass(item.type);
        const software = item.softwareId ? getSoftwareInfo(item.softwareId) : { detail: '', image: null, alt: '' };
        const firstImage = (Array.isArray(item.images) && item.images[0]) || {};

        const detail = item.summary || item.details || software.detail || '';
        const imgSrc = item.thumbnail || firstImage.src || software.image || firstImage.fallback || '';
        const imgAlt = item.thumbnailAlt || firstImage.alt || software.alt || item.title || '';
        const fallback = firstImage.fallback || '';

        const image = imgSrc
            ? `<span class="highlight-thumb">
                <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(imgAlt)}" loading="lazy"
                     ${fallback ? `onerror="this.onerror=null;this.src='${escapeHtml(fallback)}'"` : ''}>
               </span>`
            : '';

        const link = resolveHighlightLink(item);
        const tag = link ? 'a' : 'div';

        return `
            <${tag} class="highlight-card news-type-${typeClass}" ${link ? link.attrs : ''}>
                ${image}
                <span class="highlight-body">
                    <span class="highlight-type">
                        <i class="${escapeHtml(item.icon || 'fas fa-newspaper')} news-icon"></i> ${escapeHtml(item.type)}
                        <span class="highlight-date">${escapeHtml(item.date)}</span>
                    </span>
                    <span class="highlight-card-title">${escapeHtml(item.title)}</span>
                    ${detail ? `<span class="highlight-card-detail">${escapeHtml(detail)}</span>` : ''}
                    ${link ? `<span class="highlight-cta">${escapeHtml(link.cta)}</span>` : ''}
                </span>
            </${tag}>
        `;
    }).join('');
}

// ==========================================================================
// Award Certificate Functions
// ==========================================================================

/**
 * Open award certificate modal with detailed information
 * @param {string} awardId - ID of the award
 */
function openAwardCertificate(awardId) {
    const modal = document.getElementById('awardCertificateModal');
    const content = document.getElementById('awardCertificateModalContent');

    // Award certificate data
    const awardCertificates = {
        'best-paper-award': {
            title: 'Best Paper Award',
            issuer: 'Korea CDE Society',
            event: 'Winter Conference',
            years: ['2023', '2022'],
            image: 'assets/images/certificates/best-paper-award-2023.jpg',
            description: 'Awarded for outstanding research contribution and presentation excellence at the Korea CDE Society Winter Conference.',
            details: [
                'Recognized for innovative research in Building Information Modeling (BIM)',
                'Presented cutting-edge methodologies in construction technology',
                'Contributed to advancing the field of computational design and engineering'
            ],
            verification: 'Certificate verified by Korea CDE Society'
        }
    };

    const award = awardCertificates[awardId];
    if (!award) return;

    content.innerHTML = `
        <h2 class="modal-title">${award.title}</h2>
        <figure class="modal-figure award-certificate-image-frame">
            <img src="${award.image}" alt="${award.title}" class="modal-award-image"
                 data-image-zoom-src="${award.image}" data-image-zoom-alt="${award.title}"
                 data-fallback-icon="fas fa-scroll">
            <figcaption class="modal-hint">Click image to enlarge</figcaption>
        </figure>
        <dl class="modal-facts">
            <div><dt>Issued by</dt><dd>${award.issuer}</dd></div>
            <div><dt>Event</dt><dd>${award.event}</dd></div>
            <div><dt>Years</dt><dd>${award.years.join(', ')}</dd></div>
            <div><dt>Description</dt><dd>${award.description}</dd></div>
        </dl>
        ${award.details ? `
            <h3 class="modal-section-title">Achievement Highlights</h3>
            <ul class="modal-list">
                ${award.details.map(detail => `<li>${detail}</li>`).join('')}
            </ul>
        ` : ''}
        <div class="modal-callout">
            <p>${award.verification}</p>
        </div>
    `;
    attachImageFallbacks(content);

    showModal(modal);
}

// ==========================================================================
// Global Variables and Configuration
// ==========================================================================

const CONFIG = {
    animationDuration: 350,
    scrollOffset: 100,
    headerHeight: 80,
    staggerDelay: 60,
    debounceDelay: 150
};

const VALID_TABS = ['home', 'education', 'experience', 'publications', 'projects', 'skills', 'tools', 'certifications', 'activities', 'contact'];

// Old hashes that still resolve to their renamed tab (e.g. #software -> #tools).
const TAB_ALIASES = { software: 'tools' };

/**
 * Map a URL hash to a valid tab name, honouring renamed-tab aliases.
 * @param {string} hash - Hash without the leading '#'
 */
function resolveTabName(hash) {
    const name = TAB_ALIASES[hash] || hash;
    return VALID_TABS.includes(name) ? name : 'home';
}

// Measure the sticky top bar and expose it as --header-height, so sticky
// panels and anchor scrolling clear it.
function syncHeaderHeight() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const height = header.offsetHeight;
    if (!height) return;

    CONFIG.headerHeight = height;
    document.documentElement.style.setProperty('--header-height', `${height}px`);
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Utility function for throttling
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function attachImageFallbacks(root = document) {
    root.querySelectorAll('img[data-fallback-icon]').forEach(img => {
        img.addEventListener('error', () => {
            const fallbackIcon = img.dataset.fallbackIcon || 'fas fa-image';
            const icon = document.createElement('i');

            icon.className = `${fallbackIcon} skill-logo-icon`;
            icon.setAttribute('aria-hidden', 'true');
            img.replaceWith(icon);
        }, { once: true });
    });
}

function isImageIcon(icon) {
    return /^https?:\/\//i.test(icon) || /\.(?:svg|png|jpe?g|webp)(?:$|\?)/i.test(icon);
}

function renderSkillIcon(skill) {
    if (!skill.icon) return '';

    if (isImageIcon(skill.icon)) {
        return `<img src="${skill.icon}" alt="${skill.name} logo" class="skill-logo" loading="lazy" data-fallback-icon="fas fa-tools">`;
    }

    // Optional per-skill tint for Font Awesome icons (e.g. "#76b900").
    const color = /^#[0-9a-f]{3,8}$/i.test(skill.iconColor || '') ? ` style="color: ${skill.iconColor}"` : '';
    return `<i class="${skill.icon} skill-logo-icon" aria-hidden="true"${color}></i>`;
}

// Data containers - will be populated from JSON files
let experienceData = [];
// Shared organization records (data/experience.json -> "organizations"), keyed
// by the "group" id an experience item points at. Roles held at the same
// organization are rendered as one card with a timeline of roles inside it.
let experienceOrganizations = {};
let publicationsData = {};
let projectsData = [];
let certificatesData = {};
let seminarsData = [];
let skillsData = {};
let newsData = [];
let softwareData = [];
let collaborationsData = null;
let scholarData = null;
// Papers and tools that have a page of their own, by id
let sitePages = {};

// ==========================================================================
// Data Loading Functions
// ==========================================================================

/**
 * Load all data from JSON files
 */
async function loadDataFromJSON() {
    const loadingPromises = [
        loadPublicationsData(),
        loadProjectsData(),
        loadExperienceData(),
        loadSkillsData(),
        loadCertificatesData(),
        loadSeminarsData(),
        loadNewsData(),
        loadSoftwareData(),
        loadCollaborationsData(),
        loadScholarData(),
        loadSitePages()
    ];

    try {
        await Promise.all(loadingPromises);
        console.log('All data loaded successfully from JSON files');
    } catch (error) {
        console.error('Error loading some JSON files:', error);
    }
}

/**
 * Load the list of paper and tool pages written by scripts/build-pages.mjs.
 * Without it, publication titles are simply not links.
 */
async function loadSitePages() {
    try {
        const response = await fetch('data/pages.json');
        if (response.ok) sitePages = await response.json();
    } catch (error) {
        console.error('Error loading pages.json:', error);
    }
}

/**
 * Load publications data from JSON
 */
async function loadPublicationsData() {
    try {
        const response = await fetch('data/publications.json');
        if (response.ok) {
            publicationsData = await response.json();
            console.log('✅ Publications data loaded successfully');
        } else {
            console.error('❌ Could not load publications.json');
            publicationsData = {};
        }
    } catch (error) {
        console.error('❌ Error loading publications.json:', error);
        publicationsData = {};
    }
}

/**
 * Load collaboration network data from JSON
 */
async function loadCollaborationsData() {
    try {
        const response = await fetch('data/collaborations.json');
        if (response.ok) {
            collaborationsData = await response.json();
            console.log('✅ Collaborations data loaded successfully');
        } else {
            console.error('❌ Could not load collaborations.json');
            collaborationsData = null;
        }
    } catch (error) {
        console.error('❌ Error loading collaborations.json:', error);
        collaborationsData = null;
    }
}

// ==========================================================================
// Google Scholar Metrics
// ==========================================================================
//
// The numbers live in data/scholar.json, which .github/workflows/update-scholar.yml
// rewrites from the live profile every hour. Reading them
// from the repo instead of scraping in the browser means every visitor sees the
// same figures on the first paint - incognito windows and first-time readers
// included - with no dependency on per-browser storage.

const SCHOLAR_ID = 'wMH9sSgAAAAJ';
const SCHOLAR_PROFILE_URL = 'https://scholar.google.com/citations?user=' + SCHOLAR_ID + '&hl=en';
const SCHOLAR_REFRESH_MS = 6 * 60 * 60 * 1000; // matches the workflow schedule
const SCHOLAR_MIN_RECHECK_MS = 30 * 60 * 1000; // floor for focus-triggered checks
const SCHOLAR_FETCH_TIMEOUT_MS = 12000;

let scholarLastFetchAt = 0;
let scholarFetchInFlight = false;
let scholarCitationsByTitle = new Map();

/**
 * Title key shared by Scholar and publications.json, ignoring case, accents
 * and punctuation (Scholar often re-cases titles or swaps curly quotes).
 */
function scholarTitleKey(title) {
    return String(title || '')
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

/**
 * Index the per-paper "Cited by" counts from scholarData by title.
 */
function indexScholarCitations() {
    scholarCitationsByTitle = new Map();
    const papers = (scholarData && Array.isArray(scholarData.papers)) ? scholarData.papers : [];
    papers.forEach((paper) => {
        if (Number.isInteger(paper.citations) && paper.citations > 0) {
            scholarCitationsByTitle.set(scholarTitleKey(paper.title), paper);
        }
    });
}

/**
 * Google Scholar logo + citation count for a publication, linking to its
 * citing papers. Empty for papers Scholar has no citations for.
 */
function pubCitedByBadge(pub) {
    const paper = scholarCitationsByTitle.get(scholarTitleKey(pub.title));
    if (!paper) return '';
    const url = /^https:\/\/scholar\.google\.com\//.test(paper.citedByUrl || '')
        ? paper.citedByUrl
        : SCHOLAR_PROFILE_URL;
    const count = Number(paper.citations).toLocaleString();
    const label = count + ' Google Scholar citation' + (paper.citations === 1 ? '' : 's');
    return `<a href="${escapeHtml(url)}" class="pub-badge cited-by" target="_blank" rel="noopener" title="${label}" aria-label="${label}"><i class="fa-brands fa-google-scholar" aria-hidden="true"></i>${count}</a>`;
}

/**
 * Read the committed metrics file. Cache-busted and sent with no-store so a
 * long-lived CDN or browser copy can never pin the card to yesterday's numbers.
 * Returns the parsed object, or null when the file is unreachable or unusable.
 */
async function fetchScholarFile() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SCHOLAR_FETCH_TIMEOUT_MS);
    try {
        const response = await fetch('data/scholar.json?v=' + Date.now(), {
            cache: 'no-store',
            signal: controller.signal
        });
        if (!response.ok) return null;

        const data = await response.json();
        return isValidScholarMetrics(data) ? data : null;
    } catch (error) {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Load Google Scholar metrics for the first paint.
 */
async function loadScholarData() {
    // Older builds kept a private copy of the metrics per browser, which is
    // exactly what made one window disagree with the next. Clear it out.
    try {
        localStorage.removeItem('scholarMetrics.v1');
    } catch (error) {
        /* Storage disabled - nothing to clean up. */
    }

    const data = await fetchScholarFile();
    if (data) {
        scholarData = data;
        scholarLastFetchAt = Date.now();
        indexScholarCitations();
        console.log('✅ Scholar metrics loaded');
    } else {
        console.error('❌ Could not load scholar.json');
    }
}

/**
 * Populate the Google Scholar metrics card from scholarData.
 */
function renderScholarMetrics() {
    const card = document.getElementById('scholar-metrics');
    if (!card || !scholarData) return;

    const fields = ['citations', 'hIndex', 'i10Index'];
    fields.forEach((key) => {
        const el = card.querySelector('[data-scholar="' + key + '"]');
        const value = scholarData[key];
        if (el && (typeof value === 'number' || typeof value === 'string')) {
            el.textContent = Number(value).toLocaleString();
        }
    });

    card.setAttribute('href', scholarData.profileUrl || SCHOLAR_PROFILE_URL);
    if (scholarData.updated) {
        card.setAttribute('title', 'Google Scholar, last updated ' + scholarData.updated);
    }
    card.classList.remove('is-loading');
}

/**
 * Sanity-check a metrics object before it is rendered, so a half-written or
 * malformed file can never overwrite good numbers.
 */
function isValidScholarMetrics(metrics) {
    if (!metrics) return false;

    const values = [metrics.citations, metrics.hIndex, metrics.i10Index];
    const allSane = values.every((v) => Number.isInteger(v) && v >= 0 && v < 1000000);
    if (!allSane) return false;

    // Citations >= h-index >= i10-index holds for every real profile.
    return metrics.citations >= metrics.hIndex
        && metrics.hIndex >= metrics.i10Index
        && metrics.citations > 0;
}

/**
 * Re-read the published metrics and repaint the card if they moved.
 * Runs in the background - the card keeps showing the current figures either
 * way, so a failed check is invisible to the reader.
 */
async function refreshScholarMetrics(force) {
    if (scholarFetchInFlight) return;
    if (!force && Date.now() - scholarLastFetchAt < SCHOLAR_MIN_RECHECK_MS) return;

    scholarFetchInFlight = true;
    let data = null;
    try {
        data = await fetchScholarFile();
    } finally {
        scholarFetchInFlight = false;
    }

    if (!data) {
        console.warn('⚠️ Scholar metrics re-check failed, keeping the current numbers');
        return;
    }

    scholarLastFetchAt = Date.now();
    const changed = !scholarData
        || scholarData.citations !== data.citations
        || scholarData.hIndex !== data.hIndex
        || scholarData.i10Index !== data.i10Index;
    const papersChanged = !scholarData
        || JSON.stringify(scholarData.papers || []) !== JSON.stringify(data.papers || []);

    scholarData = data;
    renderScholarMetrics();
    if (papersChanged) {
        indexScholarCitations();
        loadPublicationsContent();
    }
    if (changed || papersChanged) {
        console.log('✅ Scholar metrics refreshed');
    }
}

/**
 * Keep a tab that stays open for days in step with the 6-hourly workflow:
 * re-check on the same cadence, and whenever a long-idle tab comes back to the
 * foreground (a laptop that was asleep gets no timer ticks).
 */
function initializeScholarAutoRefresh() {
    setInterval(() => refreshScholarMetrics(true), SCHOLAR_REFRESH_MS);

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            refreshScholarMetrics();
        }
    });
}

/**
 * Load projects data from JSON
 */
async function loadProjectsData() {
    try {
        const response = await fetch('data/projects.json');
        if (response.ok) {
            const projectsJSON = await response.json();
            projectsData = projectsJSON.research_projects || [];
            console.log('✅ Projects data loaded successfully');
        } else {
            console.error('❌ Could not load projects.json');
            projectsData = [];
        }
    } catch (error) {
        console.error('❌ Error loading projects.json:', error);
        projectsData = [];
    }
}

/**
 * Load experience data from JSON
 */
async function loadExperienceData() {
    try {
        const response = await fetch('data/experience.json');
        if (response.ok) {
            const experienceJSON = await response.json();
            experienceOrganizations = experienceJSON.organizations || {};
            experienceData = [
                ...(experienceJSON.academic_experience || []),
                ...(experienceJSON.industry_experience || [])
            ];
            console.log('✅ Experience data loaded successfully');
        } else {
            console.error('❌ Could not load experience.json');
            experienceData = [];
        }
    } catch (error) {
        console.error('❌ Error loading experience.json:', error);
        experienceData = [];
    }
}

/**
 * Load skills data from JSON
 */
async function loadSkillsData() {
    try {
        const response = await fetch('data/skills.json');
        if (response.ok) {
            skillsData = await response.json();
            console.log('✅ Skills data loaded successfully');
        } else {
            console.error('❌ Could not load skills.json');
            skillsData = {};
        }
    } catch (error) {
        console.error('❌ Error loading skills.json:', error);
        skillsData = {};
    }
}

/**
 * Load certificates data from JSON
 */
async function loadCertificatesData() {
    try {
        const response = await fetch('data/certificates.json');
        if (response.ok) {
            certificatesData = await response.json();
            console.log('✅ Certificates data loaded successfully');
        } else {
            console.error('❌ Could not load certificates.json');
            certificatesData = { awards: [], certifications: [] };
        }
    } catch (error) {
        console.error('❌ Error loading certificates.json:', error);
        certificatesData = { awards: [], certifications: [] };
    }
}

/**
 * Load seminars & presentations data from JSON
 */
async function loadSeminarsData() {
    try {
        const response = await fetch('data/seminars.json');
        if (response.ok) {
            const data = await response.json();
            seminarsData = data.seminars || [];
            console.log('✅ Seminars data loaded successfully');
        } else {
            console.error('❌ Could not load seminars.json');
            seminarsData = [];
        }
    } catch (error) {
        console.error('❌ Error loading seminars.json:', error);
        seminarsData = [];
    }
}

/**
 * Load news data from JSON
 */
async function loadNewsData() {
    try {
        const response = await fetch('data/news.json');
        if (response.ok) {
            newsData = await response.json();
            console.log('✅ News data loaded successfully');
        } else {
            console.error('❌ Could not load news.json');
            newsData = [];
        }
    } catch (error) {
        console.error('❌ Error loading news.json:', error);
        newsData = [];
    }
}

/**
 * Load software/tools data from JSON
 */
async function loadSoftwareData() {
    try {
        const response = await fetch('data/software.json');
        if (response.ok) {
            const json = await response.json();
            softwareData = json.tools || [];
            console.log('✅ Software data loaded successfully');
        } else {
            console.error('❌ Could not load software.json');
            softwareData = [];
        }
    } catch (error) {
        console.error('❌ Error loading software.json:', error);
        softwareData = [];
    }
}

// ==========================================================================
// Navigation Functions with Tab Persistence
// ==========================================================================

const PAGE_METADATA = {
    home: {
        title: 'Saddiq Ur Rehman - BIM, XR & Modular Construction Research',
        description: 'Official academic portfolio of Saddiq Ur Rehman, PhD in Architecture from Kyung Hee University, researching BIM, XR, DfMA, modular construction, digital twins, AI, and BIM-to-Unity workflows.'
    },
    education: {
        title: 'Education - Saddiq Ur Rehman',
        description: 'Academic background of Saddiq Ur Rehman, including architecture research at Kyung Hee University and civil engineering education at UET Peshawar.'
    },
    experience: {
        title: 'Experience - Saddiq Ur Rehman',
        description: 'Research and professional experience in BIM, construction technology, modular construction, AI, XR, and digital workflows for AEC.'
    },
    publications: {
        title: 'Publications - Saddiq Ur Rehman',
        description: 'Selected journal and conference publications on BIM, semantic data exchange, BIM-to-Unity workflows, game engine integration, 4D BIM, and modular construction.'
    },
    projects: {
        title: 'Research Projects - Saddiq Ur Rehman',
        description: 'Research projects covering robot-friendly building design, AI-based architectural design, BIM cost estimation, open BIM, rule checking, and digital twin workflows.'
    },
    skills: {
        title: 'Skills - Saddiq Ur Rehman',
        description: 'Technical skills in BIM software, Unity, Python, C#, AI, machine learning, Revit, Navisworks, IFC, XR, and construction informatics.'
    },
    tools: {
        title: 'Tools - Saddiq Ur Rehman',
        description: 'BIM, robotics, and XR tools, web apps, and frameworks by Saddiq Ur Rehman, including RoboReady, Parametra, BIM2AR, BIM2Bot Lab, BIM2BEM, BIM2REUSE, BIM2SIM, BIM2Factory, BIM2KnowledgeGraph, RoboAccess BIM, ReUniXchange, BIMUniXchange, IFCExplorer, Ifc2Unity, IfcUSD, a Kyung Hee University campus digital twin, and Unity BIM workflows.'
    },
    certifications: {
        title: 'Certifications and Awards - Saddiq Ur Rehman',
        description: 'Awards, scholarships, certificates, and professional recognition for BIM, construction technology, research, and academic achievement.'
    },
    activities: {
        title: 'Academic Activities - Saddiq Ur Rehman',
        description: 'Academic service, workshops, conferences, research activities, and professional engagement in BIM, XR, and construction technology.'
    },
    contact: {
        title: 'Contact - Saddiq Ur Rehman',
        description: 'Contact Saddiq Ur Rehman at Kyung Hee University for BIM, XR, modular construction, DfMA, AI, and construction informatics research collaboration.'
    }
};

function updateMetaContent(selector, value) {
    const element = document.querySelector(selector);
    if (element && value) {
        element.setAttribute('content', value);
    }
}

function updatePageMetadata(tabName, fallbackSectionTitle) {
    const metadata = PAGE_METADATA[tabName] || {
        title: `Saddiq Ur Rehman - ${fallbackSectionTitle}`,
        description: PAGE_METADATA.home.description
    };
    const pageUrl = tabName === 'home'
        ? 'https://isaddiq.github.io/'
        : `https://isaddiq.github.io/#${tabName}`;

    document.title = metadata.title;
    updateMetaContent('meta[name="description"]', metadata.description);
    updateMetaContent('meta[property="og:title"]', metadata.title);
    updateMetaContent('meta[property="og:description"]', metadata.description);
    updateMetaContent('meta[property="og:url"]', pageUrl);
    updateMetaContent('meta[name="twitter:title"]', metadata.title);
    updateMetaContent('meta[name="twitter:description"]', metadata.description);
}

/**
 * Get current tab from URL hash or default to 'home'
 */
function getCurrentTab() {
    return resolveTabName(window.location.hash.slice(1));
}

/**
 * Set URL hash for tab persistence
 * @param {string} tabName - Name of the tab
 */
function setCurrentTab(tabName) {
    window.location.hash = tabName;
}

// False until the first tab has been shown, so the initial render neither
// fades in nor moves keyboard focus.
let tabShownOnce = false;

// The tab showTab() was last asked for. showTab() sets the URL hash itself,
// so the hashchange listener checks this to tell whether a hash change has
// already been handled.
let requestedTab = null;

/**
 * Show specific tab and hide others
 * @param {string} tabName - Name of the tab to show
 */
function showTab(tabName) {
    // Close mobile menu when switching tabs
    closeMobileMenuOnNavClick();

    requestedTab = tabName;
    const selectedTab = document.getElementById(tabName);
    const previousTab = document.querySelector('.tab-content.active');
    const changed = Boolean(selectedTab) && previousTab !== selectedTab;

    // Update document title and URL hash
    const titleMap = {
        home: 'Home',
        education: 'Education',
        experience: 'Experience',
        publications: 'Publications',
        projects: 'Projects',
        skills: 'Skills',
        tools: 'Tools',
        certifications: 'Certifications & Awards',
        activities: 'Activities',
        contact: 'Contact'
    };

    const sectionTitle = titleMap[tabName] || 'Portfolio';
    updatePageMetadata(tabName, sectionTitle);

    // Update URL hash for persistence
    setCurrentTab(tabName);
    if (location.hash !== `#${tabName}`) {
        history.replaceState(null, '', `#${tabName}`);
    }

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.toggle('active', tab === selectedTab);
    });

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const on = btn.dataset.tab === tabName;
        btn.classList.toggle('active', on);
        if (on) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
    });

    // Load dynamic content if needed
    loadTabContent(tabName);

    // Reinitialize map when contact tab is shown
    if (tabName === 'contact' && mapInstance) {
        setTimeout(() => {
            mapInstance.invalidateSize();
            mapInstance.setView([37.2464, 127.0809], 18);
        }, 100);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });

    if (changed && tabShownOnce) {
        // A tab the visitor switches to fades in (CSS, .tabs-ready); the
        // first tab shown on load does not
        document.body.classList.add('tabs-ready');

        // Keyboard and screen-reader users land on the new tab's heading
        const heading = selectedTab.querySelector('.tab-title, h1');
        if (heading) heading.focus({ preventScroll: true });
    }
    tabShownOnce = true;
}

/**
 * Initialize tab from URL hash on page load
 */
function initializeTabFromHash() {
    const currentTab = getCurrentTab();
    showTab(currentTab);
}

/**
 * Load dynamic content for specific tabs
 * @param {string} tabName - Name of the tab
 */
function loadTabContent(tabName) {
    switch (tabName) {
        case 'experience':
            loadExperienceContent();
            break;
        case 'skills':
            loadSkillsContent();
            break;
        case 'publications':
            loadPublicationsContent();
            loadPublicationStats();
            break;
        case 'projects':
            loadProjectsContent();
            break;
        case 'certifications':
            loadCertificatesContent();
            break;
        case 'tools':
            initializeSoftwareTools();
            break;
        case 'activities':
            loadSeminarsContent();
            initCollaborationNetwork();
            break;
        case 'contact':
            initializeMap();

            // Wire the copy buttons on the contact cards and address panel
            initializeCopyButtons();
            break;
    }
}

// ==========================================================================
// Skills Functions
// ==========================================================================

/**
 * Proficiency ladder, low to high. A skill's position on this ladder is the
 * only thing the UI shows; the older percentage bars implied a precision
 * (85 vs 80) that the underlying judgement does not have.
 */
const SKILL_LEVELS = ['Basic', 'Intermediate', 'Advanced', 'Expert'];

/**
 * Map a level string to its 1-based rung, or 0 when unrecognised.
 * Matching is case-insensitive because the data mixes "Basic" and "basic".
 * @param {string} level
 * @returns {number} 0-4
 */
function skillLevelStep(level) {
    const wanted = String(level || '').trim().toLowerCase();
    const index = SKILL_LEVELS.findIndex(name => name.toLowerCase() === wanted);
    return index === -1 ? 0 : index + 1;
}

/**
 * Render the 4-segment proficiency meter for one skill.
 * Falls back to the raw label with no meter if the level is unrecognised.
 * @param {Object} skill
 * @returns {string} HTML
 */
function renderSkillMeter(skill) {
    const step = skillLevelStep(skill.level);
    if (step === 0) return '';

    const segments = SKILL_LEVELS
        .map((_, i) => `<span class="skill-meter-seg${i < step ? ' is-filled' : ''}"></span>`)
        .join('');

    return `
        <div class="skill-meter" role="img"
             aria-label="${escapeHtml(SKILL_LEVELS[step - 1])}, ${step} out of ${SKILL_LEVELS.length}">
            ${segments}
        </div>
    `;
}

/**
 * Load skills content dynamically
 */
function loadSkillsContent() {
    const skillsContainer = document.getElementById('skills-content');
    if (!skillsContainer) return;
    
    // Clear existing content
    skillsContainer.innerHTML = '';
    
    if (Object.keys(skillsData).length === 0) {
        skillsContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>Skills data not available</h2>
                <p>Please ensure skills.json file is present in the data folder.</p>
            </div>
        `;
        return;
    }
    
    const skillsHTML = Object.entries(skillsData).map(([key, category]) => `
        <div class="skill-category">
            <h2><i class="${category.icon}"></i> ${category.title}</h2>
            <div class="skills-grid">
                ${category.skills.map(skill => {
                    const step = skillLevelStep(skill.level);
                    // Normalise casing so "basic" and "Basic" render the same.
                    const levelLabel = step ? SKILL_LEVELS[step - 1] : skill.level;
                    return `
                    <div class="skill-item">
                        <div class="skill-header">
                            <span class="skill-name">
                                ${renderSkillIcon(skill)}
                                <span>${skill.name}</span>
                            </span>
                            <span class="skill-level">${escapeHtml(levelLabel || '')}</span>
                        </div>
                        ${renderSkillMeter(skill)}
                        ${skill.description ? `<div class="skill-description">${skill.description}</div>` : ''}
                    </div>
                `;
                }).join('')}
            </div>
        </div>
    `).join('');
    
    skillsContainer.innerHTML = skillsHTML;
    attachImageFallbacks(skillsContainer);
}

// ==========================================================================
// Publications Functions
// ==========================================================================

/**
 * Load publication statistics and update navigation counts
 */
function loadPublicationStats() {
    const statsContainer = document.getElementById('publication-stats');
    if (!statsContainer) return;

    const journalCount = (publicationsData.journals || []).length;
    const conferenceCount = (publicationsData.conferences || []).length;
    const koreanCount = (publicationsData.korean_conferences || publicationsData.korean || []).length;
    const reportCount = (publicationsData.technical_reports || publicationsData.reports || []).length;
    const totalCount = journalCount + conferenceCount + koreanCount + reportCount;

    const stat = (value, label) => `
        <div class="stat-item">
            <span class="stat-number">${value}</span>
            <span class="stat-label">${label}</span>
        </div>`;

    statsContainer.innerHTML = `
        <div class="stats-grid">
            ${stat(totalCount, 'Total publications')}
            ${stat(journalCount, 'Journal articles')}
            ${stat(conferenceCount, 'International conferences')}
            ${stat(koreanCount, 'Korean conferences')}
            ${stat(reportCount, 'Technical reports')}
        </div>
    `;

    // Update navigation button counts
    updatePublicationNavCounts();
}

// --------------------------------------------------------------------------
// Publication filters (sidebar): type, authorship, year, topic and search
// --------------------------------------------------------------------------

/**
 * The site owner's name as it appears in author lists (see formatAuthors).
 */
const PUB_SELF = 'Saddiq Ur Rehman';

/**
 * Publication types: `tab` is the id of the list each renders into and of
 * its sidebar button; `keys` are the publications.json arrays it reads.
 */
const PUB_TYPES = [
    { tab: 'journals', keys: ['journals'], label: 'International Journals' },
    { tab: 'conferences', keys: ['conferences'], label: 'International Conferences' },
    { tab: 'korean', keys: ['korean_conferences', 'korean'], label: 'Korean Conferences' },
    { tab: 'reports', keys: ['technical_reports', 'reports'], label: 'Technical Reports' }
];

const PUB_ROLES = [
    { value: 'all', label: 'All' },
    { value: 'first', label: 'First author' },
    { value: 'co', label: 'Co-author' },
    { value: 'corresponding', label: 'Corresponding author' }
];

/**
 * Current selection. Everything is shown by default; within a filter, the
 * chosen topics are alternatives (any of them), and the filters combine.
 */
const pubFilters = { type: 'all', role: 'all', year: 'all', topics: new Set(), query: '' };

function pubTypeList(type) {
    for (const key of type.keys) {
        if (Array.isArray(publicationsData[key])) return publicationsData[key];
    }
    return [];
}

/**
 * Whether the site owner holds an authorship role on a publication.
 * Corresponding authorship isn't implied by author order, so it comes from
 * the data: `"corresponding": true` or a "Corresponding author" badge.
 */
function pubHasRole(pub, role) {
    const authors = Array.isArray(pub.authors) ? pub.authors : [];
    const first = authors.length > 0 && String(authors[0]).includes(PUB_SELF);
    if (role === 'first') return first;
    if (role === 'co') return !first;
    if (role === 'corresponding') {
        return pub.corresponding === true ||
            (Array.isArray(pub.badges) && pub.badges.some(badge => /corresponding/i.test(badge)));
    }
    return true;
}

/**
 * Does a publication pass the current filters? `skip` leaves one filter out,
 * which gives each option the count it would have if chosen.
 */
function pubMatches(pub, skip) {
    if (skip !== 'role' && pubFilters.role !== 'all' && !pubHasRole(pub, pubFilters.role)) return false;
    if (skip !== 'year' && pubFilters.year !== 'all' && String(pub.year) !== pubFilters.year) return false;
    if (skip !== 'topics' && pubFilters.topics.size &&
        !(pub.topics || []).some(topic => pubFilters.topics.has(topic))) return false;
    if (skip !== 'query' && pubFilters.query) {
        const haystack = [pub.title, (pub.authors || []).join(' '), pub.journal, pub.conference, pub.year]
            .filter(Boolean).join(' ').toLowerCase();
        if (!pubFilters.query.split(/\s+/).every(word => haystack.includes(word))) return false;
    }
    return true;
}

function pubFilterCount() {
    return (pubFilters.role !== 'all' ? 1 : 0) + (pubFilters.year !== 'all' ? 1 : 0) +
        pubFilters.topics.size + (pubFilters.query ? 1 : 0);
}

/** Publications of the selected type (or all types). */
function pubScopeItems() {
    return PUB_TYPES
        .filter(type => pubFilters.type === 'all' || type.tab === pubFilters.type)
        .flatMap(pubTypeList);
}

/**
 * Update the type buttons: counts after the filters.
 */
function updatePublicationNavCounts() {
    let total = 0;
    PUB_TYPES.forEach(type => {
        const n = pubTypeList(type).filter(pub => pubMatches(pub)).length;
        total += n;
        const el = document.getElementById(`${type.tab}-count`);
        if (el) el.textContent = n;
    });
    const all = document.getElementById('all-count');
    if (all) all.textContent = total;
}

/**
 * Render the authorship, year and topic filters with live counts for the
 * selected type. Options that would match nothing are disabled.
 */
function renderPublicationFilters() {
    const groups = document.getElementById('pub-filter-groups');
    if (!groups) return;

    // Keep keyboard focus on the same control across the re-render
    const focused = document.activeElement && groups.contains(document.activeElement)
        ? { filter: document.activeElement.dataset.filter, value: document.activeElement.value }
        : null;

    const scope = pubScopeItems();
    const count = (skip, test) => scope.filter(pub => pubMatches(pub, skip) && test(pub)).length;
    const everything = PUB_TYPES.flatMap(pubTypeList);

    const roleOptions = PUB_ROLES.map(role => {
        const n = count('role', pub => pubHasRole(pub, role.value));
        const checked = pubFilters.role === role.value;
        return `
            <label class="pub-option${n || checked ? '' : ' is-disabled'}">
                <input type="radio" name="pub-role" value="${role.value}" data-filter="role"
                    ${checked ? 'checked' : ''} ${n || checked ? '' : 'disabled'}>
                <span class="pub-option-label">${role.label}</span>
                <span class="pub-option-count">${n}</span>
            </label>`;
    }).join('');

    const years = Array.from(new Set(everything.map(pub => String(pub.year)).filter(Boolean)))
        .sort((a, b) => b.localeCompare(a));
    const yearOptions = years.map(year => {
        const n = count('year', pub => String(pub.year) === year);
        const selected = pubFilters.year === year;
        return `<option value="${year}" ${selected ? 'selected' : ''} ${n || selected ? '' : 'disabled'}>${year} (${n})</option>`;
    }).join('');

    // Topics, most common first
    const frequency = {};
    everything.forEach(pub => (pub.topics || []).forEach(topic => {
        frequency[topic] = (frequency[topic] || 0) + 1;
    }));
    const topics = Object.keys(frequency).sort((a, b) => frequency[b] - frequency[a] || a.localeCompare(b));
    const topicOptions = topics.map(topic => {
        const n = count('topics', pub => (pub.topics || []).includes(topic));
        const checked = pubFilters.topics.has(topic);
        return `
            <label class="pub-option${n || checked ? '' : ' is-disabled'}">
                <input type="checkbox" value="${escapeHtml(topic)}" data-filter="topic"
                    ${checked ? 'checked' : ''} ${n || checked ? '' : 'disabled'}>
                <span class="pub-option-label">${escapeHtml(topic)}</span>
                <span class="pub-option-count">${n}</span>
            </label>`;
    }).join('');

    groups.innerHTML = `
        <fieldset class="pub-filter-group">
            <legend>Authorship</legend>
            ${roleOptions}
        </fieldset>
        <div class="pub-filter-group">
            <label class="pub-filter-legend" for="pub-year">Year</label>
            <select id="pub-year" class="pub-year-select" data-filter="year">
                <option value="all" ${pubFilters.year === 'all' ? 'selected' : ''}>All years</option>
                ${yearOptions}
            </select>
        </div>
        ${topics.length ? `
        <fieldset class="pub-filter-group">
            <legend>Topic</legend>
            ${topicOptions}
        </fieldset>` : ''}
    `;

    if (focused && focused.filter) {
        const selector = focused.filter === 'year'
            ? '#pub-year'
            : `[data-filter="${focused.filter}"][value="${CSS.escape(focused.value)}"]`;
        const target = groups.querySelector(selector);
        if (target) target.focus();
    }

    // Reset buttons and the collapsed-panel badge
    const active = pubFilterCount();
    document.querySelectorAll('.pub-filters-head .pub-filter-reset').forEach(btn => { btn.hidden = !active; });
    const badge = document.getElementById('pub-filters-active');
    if (badge) badge.textContent = active ? `${active} active` : '';
}

/**
 * One line above the list: how many publications the filters leave, with a
 * way to clear them. Hidden while nothing is filtered.
 */
function renderPublicationResults() {
    const el = document.getElementById('pub-results');
    if (!el) return;
    if (!pubFilterCount()) {
        el.hidden = true;
        el.innerHTML = '';
        return;
    }
    const scope = pubScopeItems();
    const shown = scope.filter(pub => pubMatches(pub)).length;
    el.innerHTML = shown
        ? `<span>Showing <strong>${shown}</strong> of ${scope.length} publications</span>
           <button type="button" class="pub-filter-reset"><i class="fas fa-xmark"></i> Clear filters</button>`
        : `<span>No publications match these filters.</span>
           <button type="button" class="pub-filter-reset"><i class="fas fa-xmark"></i> Clear filters</button>`;
    el.hidden = false;
}

/**
 * Wire the sidebar filters once. Every change re-renders the lists, counts
 * and filter options.
 */
function initPublicationFilters() {
    const panel = document.getElementById('pub-filters');
    if (!panel || panel.dataset.bound) return;
    panel.dataset.bound = 'true';

    const groups = document.getElementById('pub-filter-groups');
    groups.addEventListener('change', (e) => {
        const input = e.target;
        if (input.dataset.filter === 'role') pubFilters.role = input.value;
        else if (input.dataset.filter === 'year') pubFilters.year = input.value;
        else if (input.dataset.filter === 'topic') {
            if (input.checked) pubFilters.topics.add(input.value);
            else pubFilters.topics.delete(input.value);
        } else return;
        loadPublicationsContent();
    });

    const search = document.getElementById('pub-search');
    if (search) {
        search.addEventListener('input', debounce(() => {
            pubFilters.query = search.value.trim().toLowerCase();
            loadPublicationsContent();
        }, 180));
    }

    // "Clear" buttons live in the sidebar, the results line and empty lists
    const tab = document.getElementById('publications');
    if (tab) {
        tab.addEventListener('click', (e) => {
            if (!e.target.closest('.pub-filter-reset')) return;
            pubFilters.role = 'all';
            pubFilters.year = 'all';
            pubFilters.topics.clear();
            pubFilters.query = '';
            if (search) search.value = '';
            loadPublicationsContent();
        });
    }

    // The panel is always open beside the list on wide screens and starts
    // collapsed under the type strip on narrow ones.
    const wide = window.matchMedia('(min-width: 901px)');
    const syncPanel = () => { panel.open = wide.matches; };
    syncPanel();
    if (wide.addEventListener) wide.addEventListener('change', syncPanel);
}

/**
 * Show one publication type, or every type ('all') in sections.
 * @param {string} pubType - 'all' or a PUB_TYPES tab id
 */
function showPublications(pubType) {
    pubFilters.type = pubType;
    const list = document.getElementById('publications-list');
    if (list) list.classList.toggle('show-all', pubType === 'all');

    document.querySelectorAll('.pub-content').forEach(content => {
        content.classList.toggle('active', pubType === 'all' || content.id === pubType);
    });
    document.querySelectorAll('.pub-btn').forEach(btn => {
        const on = btn.dataset.pub === pubType;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    // Option counts are per type
    renderPublicationFilters();
    renderPublicationResults();
}

/**
 * After switching type from the sticky selector deep in a list, bring the
 * new list's first item into view. Does nothing while the list top is
 * already on screen.
 */
function scrollToPublicationListTop() {
    const list = document.getElementById('publications-list');
    if (!list) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 0;
    // On narrow screens the selector is a strip stuck under the header
    const sidebar = document.querySelector('.publications-sidebar');
    const strip = sidebar && getComputedStyle(sidebar).position === 'sticky' &&
        sidebar.getBoundingClientRect().width >= list.getBoundingClientRect().width
        ? sidebar.offsetHeight : 0;
    const offset = header + strip + 16;
    const top = list.getBoundingClientRect().top - offset;
    if (top >= 0) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: window.scrollY + top, behavior: reduced ? 'auto' : 'smooth' });
}

/**
 * Items of a list that pass the filters, keeping their original numbers.
 */
function pubVisibleItems(list) {
    return list
        .map((pub, index) => ({ pub, number: index + 1 }))
        .filter(({ pub }) => pubMatches(pub));
}

/**
 * Heading for a type's section, shown when all types are listed together.
 */
function pubSectionTitle(tab, count) {
    const type = PUB_TYPES.find(t => t.tab === tab);
    return `<h2 class="pub-section-title">${type ? type.label : ''}<span class="count-badge">${count}</span></h2>`;
}

/**
 * Render a type's list for the current filters: numbered items, or a note
 * with a way out when the filters leave none (the section is hidden instead
 * when all types are shown together).
 */
function pubRenderList(container, tab, list, renderItem) {
    const visible = pubVisibleItems(list);
    container.classList.toggle('is-empty', !visible.length);
    if (!visible.length) {
        const type = PUB_TYPES.find(t => t.tab === tab);
        container.innerHTML = `
            <div class="pub-filter-empty">
                <p>No ${type ? type.label.toLowerCase() : 'publications'} match these filters.</p>
                <button type="button" class="pub-filter-reset">Clear filters</button>
            </div>`;
        return;
    }
    container.innerHTML = pubSectionTitle(tab, visible.length) +
        visible.map(({ pub, number }) => renderItem(pub, number)).join('');
}

/**
 * Load publications content dynamically
 */
function loadPublicationsContent() {
    initPublicationFilters();
    loadJournals();
    loadConferences();
    loadKoreanConferences();
    loadTechnicalReports();
    updatePublicationNavCounts();
    renderPublicationFilters();
    renderPublicationResults();
}

/**
 * Load journal publications with numbering
 */
function loadJournals() {
    const journalsContainer = document.getElementById('journals');
    if (!journalsContainer) return;
    
    // Clear existing content
    journalsContainer.innerHTML = '';
    
    const journals = publicationsData.journals || [];
    
    if (journals.length === 0) {
        journalsContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No journal publications found</h2>
                <p>Please check the publications.json file.</p>
            </div>
        `;
        return;
    }
    
    pubRenderList(journalsContainer, 'journals', journals, (pub, number) => `
        <div class="publication-item">
            <div class="publication-number">${number}</div>
            <div class="pub-title">${pubTitle(pub)}</div>
            <div class="pub-authors">${formatAuthors(pub.authors)}</div>
            <div class="pub-journal">${[pub.journal, pub.volume, pub.pages].filter(Boolean).join(', ')} (${pub.year})</div>
            <div class="pub-details">
                ${pub.impactFactor ? `<span class="pub-badge impact-factor">IF: ${pub.impactFactor}</span>` : ''}
                ${pub.category ? `<span class="pub-badge">${pub.category}${pub.quartile ? ', ' + pub.quartile : ''}</span>` : ''}
                ${pub.badges ? pub.badges.map(badge => `<span class="pub-badge ${getBadgeClass(badge)}">${badge}</span>`).join('') : ''}
                ${pub.doi && pub.doi !== '#' ? pubLinks(pub) : (pub.status ? `<span class="pub-badge ${getBadgeClass(pub.status)}">${escapeHtml(pub.status)}</span>` : '')}
                ${pubCitedByBadge(pub)}
                ${pubPanelButtons(pub)}
            </div>
            ${pubPanels(pub)}
        </div>
    `);
}

/**
 * Load conference publications with numbering
 */
function loadConferences() {
    const conferencesContainer = document.getElementById('conferences');
    if (!conferencesContainer) return;
    
    // Clear existing content
    conferencesContainer.innerHTML = '';
    
    const conferences = publicationsData.conferences || [];
    
    if (conferences.length === 0) {
        conferencesContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No conference publications found</h2>
                <p>Please check the publications.json file.</p>
            </div>
        `;
        return;
    }
    
    pubRenderList(conferencesContainer, 'conferences', conferences, (pub, number) => `
        <div class="publication-item">
            <div class="publication-number">${number}</div>
            <div class="pub-title">${pubTitle(pub)}</div>
            <div class="pub-authors">${formatAuthors(pub.authors)} (${pub.year})</div>
            <div class="pub-journal">${pub.conference}${pub.location ? `, ${pub.location}` : ''}${pub.date ? `, ${pub.date}` : ''}</div>
            <div class="pub-details">
                ${pub.pages ? `<span class="pub-badge">Pages: ${pub.pages}</span>` : ''}
                ${pub.publisher ? `<span class="pub-badge">Publisher: ${pub.publisher}</span>` : ''}
                ${pubLinks(pub)}
                ${pubCitedByBadge(pub)}
                ${pubPanelButtons(pub)}
            </div>
            ${pubPanels(pub)}
        </div>
    `);
}

/**
 * Load Korean conference publications with numbering
 */
function loadKoreanConferences() {
    const koreanContainer = document.getElementById('korean');
    if (!koreanContainer) return;
    
    // Clear existing content
    koreanContainer.innerHTML = '';
    
    const korean = publicationsData.korean_conferences || publicationsData.korean || [];
    
    if (korean.length === 0) {
        koreanContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No Korean conference publications found</h2>
                <p>Please check the publications.json file.</p>
            </div>
        `;
        return;
    }
    
    pubRenderList(koreanContainer, 'korean', korean, (pub, number) => `
        <div class="publication-item">
            <div class="publication-number">${number}</div>
            <div class="pub-title">${pubTitle(pub)}</div>
            <div class="pub-authors">${formatAuthors(pub.authors)} (${pub.year})</div>
            <div class="pub-journal">${pub.conference}${pub.volume ? `, ${pub.volume}` : ''}${pub.pages ? `, ${pub.pages}` : ''}</div>
            <div class="pub-details">
                ${pub.badges ? pub.badges.map(badge => `<span class="pub-badge ${getBadgeClass(badge)}">${badge}</span>`).join('') : ''}
                ${pubCitedByBadge(pub)}
                ${pubPanelButtons(pub)}
            </div>
            ${pubPanels(pub)}
        </div>
    `);
}

/**
 * Load technical reports with numbering
 */
function loadTechnicalReports() {
    const reportsContainer = document.getElementById('reports');
    if (!reportsContainer) return;
    
    // Clear existing content
    reportsContainer.innerHTML = '';
    
    const reports = publicationsData.technical_reports || publicationsData.reports || [];
    
    if (reports.length === 0) {
        reportsContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No technical reports found</h2>
                <p>Please check the publications.json file.</p>
            </div>
        `;
        return;
    }
    
    pubRenderList(reportsContainer, 'reports', reports, (pub, number) => `
        <div class="publication-item">
            <div class="publication-number">${number}</div>
            <div class="pub-title">${pubTitle(pub)}</div>
            <div class="pub-authors">${formatAuthors(pub.authors)} (${pub.year})</div>
            <div class="pub-journal">${pub.journal}${pub.volume ? `, ${pub.volume}` : ''}${pub.pages ? `, pages ${pub.pages}` : ''}</div>
            <div class="pub-details">
                ${pub.link ? `<a href="${pub.link}" class="doi-link" target="_blank" rel="noopener">${escapeHtml(pub.linkLabel || 'View Report')}</a>` : ''}
                ${pubCitedByBadge(pub)}
                ${pubPanelButtons(pub)}
            </div>
            ${pubPanels(pub)}
        </div>
    `);
}

/**
 * A publication's title, linked to its own page when scripts/build-pages.mjs
 * has made one (data/pages.json).
 */
function pubTitle(pub) {
    const page = (sitePages.papers || {})[pub.id];
    return page ? `<a href="${escapeHtml(page)}">${pub.title}</a>` : pub.title;
}

/**
 * Links to the paper itself: its DOI (or wherever else it is published), a
 * free PDF, and whether it is open access.
 */
function pubLinks(pub) {
    if (!pub.doi) return '';
    const label = PubCite.doiOf(pub) ? 'DOI Link' : 'View Source';
    const access = pub.openAccess
        ? `<span class="pub-badge"${pub.license ? ` title="${escapeHtml(pub.license)}"` : ''}>Open access</span>`
        : '';
    const pdf = pub.pdf
        ? `<a href="${escapeHtml(pub.pdf)}" class="doi-link" target="_blank" rel="noopener" aria-label="PDF of ${escapeHtml(pub.title)}">PDF</a>`
        : '';
    return `${access}<a href="${escapeHtml(pub.doi)}" class="doi-link" target="_blank" rel="noopener">${label}</a>${pdf}`;
}

/**
 * Buttons that open a publication's abstract and its BibTeX entry below it.
 */
function pubPanelButtons(pub) {
    const button = (kind, label) => `
        <button type="button" class="pub-action" data-pub-panel="${kind}-${pub.id}" aria-expanded="false" aria-controls="${kind}-${pub.id}">${label}</button>`;
    return `${pub.abstract ? button('abstract', 'Abstract') : ''}${button('cite', 'Cite')}`;
}

function pubPanels(pub) {
    return `
        ${pub.abstract ? `<div class="pub-panel" id="abstract-${pub.id}" hidden><p>${escapeHtml(pub.abstract)}</p></div>` : ''}
        <div class="pub-panel" id="cite-${pub.id}" hidden>
            <pre class="pub-bibtex" tabindex="0">${escapeHtml(PubCite.bibtex(pub))}</pre>
            <button type="button" class="pub-action" data-copy-bibtex>Copy BibTeX</button>
        </div>`;
}

function togglePubPanel(button) {
    const panel = document.getElementById(button.dataset.pubPanel);
    if (!panel) return;
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
}

async function copyBibtex(button) {
    const copied = await copyTextToClipboard(button.parentElement.querySelector('.pub-bibtex').textContent);
    button.textContent = copied ? 'Copied' : 'Copy failed';
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 1800);
}

/**
 * Format authors with name highlighting
 * @param {Array} authors - Array of author names
 * @returns {string} Formatted author string
 */
function formatAuthors(authors) {
    if (!authors || !Array.isArray(authors)) return '';
    return authors.map(author => {
        if (author.includes('Saddiq Ur Rehman')) {
            return `<span class="bold">${author}</span>`;
        }
        return author;
    }).join(', ');
}

/**
 * Get CSS class for publication badge
 * @param {string} badge - Badge text
 * @returns {string} CSS class name
 */
function getBadgeClass(badge) {
    const badgeClasses = {
        'Editor\'s Choice': 'editor-choice',
        'Best Paper Award': 'editor-choice',
        'Corresponding author': 'corresponding',
        'Accepted': 'accepted'
    };
    return badgeClasses[badge] || '';
}

// ==========================================================================
// Experience Functions
// ==========================================================================

/**
 * Load experience content dynamically with logo support
 */
function loadExperienceContent() {
    const experienceContainer = document.getElementById('experience-container');
    if (!experienceContainer) return;
    
    // Clear existing content
    experienceContainer.innerHTML = '';
    
    if (experienceData.length === 0) {
        experienceContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No experience data found</h2>
                <p>Please check the experience.json file.</p>
            </div>
        `;
        return;
    }
    
    experienceContainer.innerHTML = groupExperienceByOrganization(experienceData)
        .map(renderExperienceGroup)
        .join('');
    attachImageFallbacks(experienceContainer);
}

/**
 * Collapse roles that share a "group" id into a single entry, so one
 * organization shows one logo with its roles listed underneath. Items without
 * a group stay on their own. Original ordering is preserved: a group takes the
 * position of its first role.
 */
function groupExperienceByOrganization(items) {
    const groups = [];
    const byId = {};

    items.forEach(exp => {
        const org = exp.group ? experienceOrganizations[exp.group] : null;
        if (!org) {
            groups.push({ org: null, roles: [exp] });
            return;
        }
        if (!byId[exp.group]) {
            byId[exp.group] = { org, roles: [] };
            groups.push(byId[exp.group]);
        }
        byId[exp.group].roles.push(exp);
    });

    return groups;
}

/**
 * One block per organization. Details shared by every role (department) are
 * hoisted into the block header instead of repeating on each role.
 */
function renderExperienceGroup({ org, roles }) {
    const lead = roles[0];
    const name = org ? org.name : (lead.organization || lead.company);
    const logo = org ? org.logo : lead.logo;
    const icon = (org ? org.icon : lead.icon) || 'fas fa-building';
    const website = (org ? org.website : (lead.companyUrl || lead.website)) || '#';
    const sharedDepartment = roles.every(r => r.department && r.department === lead.department)
        ? lead.department
        : null;

    return `
        <article class="experience-item">
            <div class="company-logo">
                ${logo ?
                    `<img src="${logo}" alt="${name}" loading="lazy" data-fallback-icon="${icon}">` :
                    `<i class="${icon}"></i>`
                }
            </div>
            <div class="exp-details">
                <h2>
                    ${website === '#'
                        ? name
                        : `<a href="${website}" class="company-name" target="_blank" rel="noopener">${name}</a>`
                    }
                </h2>
                ${sharedDepartment ? `<p class="exp-department">${sharedDepartment}</p>` : ''}
                <div class="role-timeline">
                    ${roles.map(role => renderExperienceRole(role, sharedDepartment)).join('')}
                </div>
            </div>
        </article>
    `;
}

/**
 * A labelled list of a role's responsibilities or achievements.
 */
function renderRolePoints(label, points) {
    const items = [].concat(points || []);
    if (!items.length) return '';
    return `
        <p><strong>${label}</strong></p>
        <ul class="role-points">
            ${items.map(item => `<li>${item}</li>`).join('')}
        </ul>`;
}

/**
 * A single role inside an organization block: dates in the left column,
 * the role and its details beside them.
 */
function renderExperienceRole(exp, sharedDepartment) {
    const unit = exp.unit
        ? (exp.unit_website
            ? `<a href="${exp.unit_website}" class="role-unit" target="_blank" rel="noopener">${exp.unit}</a>`
            : `<span class="role-unit">${exp.unit}</span>`)
        : '';

    const duration = exp.duration?.display || exp.duration || '';
    const isCurrent = /present|current/i.test(duration);

    return `
        <div class="role-entry${isCurrent ? ' role-current' : ''}">
            <p class="exp-duration">${duration}</p>
            <div class="role-details">
                <h3 class="role-title">${exp.position || exp.title}</h3>
                ${unit}
                ${!sharedDepartment && exp.department ? `<p><strong>Department:</strong> ${exp.department}</p>` : ''}
                ${exp.course ? `<p><strong>Course:</strong> ${exp.course}</p>` : ''}
                ${exp.task ? `<p><strong>Task:</strong> ${exp.task}</p>` : ''}
                ${renderRolePoints('Responsibilities', exp.primary_responsibilities || exp.responsibilities)}
                ${renderRolePoints('Achievements', exp.achievements)}
            </div>
        </div>
    `;
}

// ==========================================================================
// Projects Functions
// ==========================================================================

/**
 * Wrap a project's <img> so browsers load the much smaller animated AVIF
 * ("image_avif") when there is one, and fall back to the original "image".
 */
function projectPicture(project, img) {
    return project.image_avif
        ? `<picture class="project-picture"><source srcset="${project.image_avif}" type="image/avif">${img}</picture>`
        : img;
}

/**
 * Load projects content dynamically
 */
function loadProjectsContent() {
    const projectsContainer = document.getElementById('projects-container');
    if (!projectsContainer) return;

    // Clear existing content
    projectsContainer.innerHTML = '';

    if (projectsData.length === 0) {
        projectsContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No projects found</h2>
                <p>Please check the projects.json file.</p>
            </div>
        `;
        return;
    }

    const isOngoing = project => /ongoing|progress|current/i.test(project.status || '');


    // Newest first, so the list reads from current work downwards.
    const ordered = [...projectsData].sort(
        (a, b) => projectTimelineSortKey(b) - projectTimelineSortKey(a)
    );

    projectsContainer.innerHTML = ordered.map(project => {
        const funding = project.funding || project.funding_source;
        const technologies = Array.isArray(project.technologies) ? project.technologies : [];
        const description = project.description || project.detailed_description;

        return `
        <article class="project-card" data-project-id="${project.id}">
            <div class="project-image">
                ${project.image ? projectPicture(project, `
                    <img src="${project.image}" alt="${escapeHtml(project.title)}" class="project-card-image" loading="lazy"
                         onerror="this.outerHTML='&lt;i class=\\'${project.icon || 'fas fa-project-diagram'}\\'&gt;&lt;/i&gt;'" />
                `) : `
                    <i class="${project.icon || 'fas fa-project-diagram'}"></i>
                `}
            </div>
            <div class="project-info">
                <div class="project-meta">
                    <span class="project-duration">${project.duration}</span>
                    ${project.status ? `<span class="project-status${isOngoing(project) ? ' is-ongoing' : ''}">${project.status}</span>` : ''}
                </div>
                <h2 class="project-title">${project.title}</h2>
                <div class="project-role">${project.role}</div>
                ${funding ? `<div class="project-funding">${funding}</div>` : ''}
                ${description ? `<p class="project-description">${description}</p>` : ''}
                ${technologies.length ? `
                    <div class="chip-list">
                        ${technologies.slice(0, 6).map(tech => `<span class="chip">${tech}</span>`).join('')}
                    </div>
                ` : ''}
                <button type="button" class="project-more" aria-label="View details: ${escapeHtml(project.title)}">View details</button>
            </div>
        </article>
        `;
    }).join('');
}

const PROJECT_MONTHS = {
    jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
    jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
    // Academic terms, for course projects that give a semester instead of a month
    spring: 3, summer: 6, fall: 9, autumn: 9, winter: 12
};

/**
 * Pull a sortable year/month out of one side of a duration string, e.g.
 * "Apr. 2025", "Mar 2021", "2024 Spring". Returns 0 when no year is present.
 */
function parseProjectDatePart(text) {
    const year = (text.match(/\b(?:19|20)\d{2}\b/) || [])[0];
    if (!year) return 0;

    const monthKey = Object.keys(PROJECT_MONTHS).find(
        key => new RegExp('\\b' + key, 'i').test(text)
    );

    return Number(year) * 100 + (monthKey ? PROJECT_MONTHS[monthKey] : 1);
}

/**
 * Sort key for the timeline: a project's end date, falling back to its start
 * date when the duration names a single point in time.
 */
function projectTimelineSortKey(project) {
    const parts = String(project.duration || '').split(/[–—-]/);
    const start = parseProjectDatePart(parts[0] || '');
    const end = parts.length > 1 ? parseProjectDatePart(parts[1]) : 0;
    return end || start;
}

/**
 * Open project modal with detailed information
 * @param {string} projectId - ID of the project
 */
function openProjectModal(projectId) {
    const modal = document.getElementById('projectModal');
    const content = document.getElementById('projectModalContent');

    const project = projectsData.find(p => p.id === projectId);
    if (!project) return;

    const facts = [
        ['Duration', project.duration],
        ['Role', project.role],
        ['Supervisor', project.supervisor],
        ['Funding', project.funding || project.funding_source],
        ['Collaborators', Array.isArray(project.collaborators) ? project.collaborators.join(', ') : project.collaborators],
        ['Status', project.status]
    ].filter(([, value]) => value);

    const listSection = (title, items) => items ? `
        <h3 class="modal-section-title">${title}</h3>
        <ul class="modal-list">
            ${items.map(item => `<li>${item}</li>`).join('')}
        </ul>
    ` : '';

    const calloutSection = (title, items) => items ? `
        <h3 class="modal-section-title">${title}</h3>
        <div class="modal-callout">
            ${Array.isArray(items) ? items.map(item => `<p>${item}</p>`).join('') : `<p>${items}</p>`}
        </div>
    ` : '';

    content.innerHTML = `
        <h2 class="modal-title">${project.title}</h2>
        ${project.image ? `
            <div class="project-modal-image-frame">
                ${projectPicture(project, `
                    <img src="${project.image}" alt="${project.title}" class="project-modal-image"
                         onerror="this.closest('.project-modal-image-frame').style.display='none'" />
                `)}
            </div>
        ` : ''}
        <dl class="modal-facts">
            ${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
        </dl>
        <h3 class="modal-section-title">Project Description</h3>
        <p class="modal-text">${project.description || project.detailed_description}</p>
        ${listSection('Problem &amp; Challenges', project.problem)}
        ${listSection('Objectives', project.objectives)}
        ${listSection('Methodology', project.methodology)}
        ${project.workflow_stages ? `
            <h3 class="modal-section-title">Workflow</h3>
            <div class="modal-steps">
                ${project.workflow_stages.map(s => `
                    <div>
                        <div>
                            <strong>${s.stage}</strong>
                            <p>${s.description}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        ` : ''}
        ${listSection('Contribution', project.contribution)}
        ${project.technologies ? `
            <h3 class="modal-section-title">Technologies Used</h3>
            <div class="chip-list">
                ${(Array.isArray(project.technologies) ? project.technologies : [project.technologies])
                    .map(tech => `<span class="chip">${tech}</span>`).join('')}
            </div>
        ` : ''}
        ${calloutSection('Key Outcomes', project.outcomes)}
        ${calloutSection('Outputs', project.outputs)}
    `;

    showModal(modal);
}

// ==========================================================================
// Seminars & Presentations Functions
// ==========================================================================

/**
 * Render the Seminars & Presentations list inside the Activities tab.
 * Entries that carry a certificate image open in the shared certificate modal.
 */
function loadSeminarsContent() {
    const container = document.getElementById('seminars-container');
    if (!container) return;

    const seminars = (seminarsData || [])
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    if (seminars.length === 0) {
        container.innerHTML = `
            <div class="seminars-empty">
                <i class="fas fa-chalkboard-user"></i>
                <p>No seminars or presentations listed yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = seminars.map(seminar => {
        const hasCertificate = Boolean(seminar.image);
        const metaLine = [seminar.date, seminar.location].filter(Boolean).map(escapeHtml).join(' &middot; ');
        const label = [seminar.type, seminar.role].filter(Boolean).map(escapeHtml).join(' &middot; ');

        return `
        <div class="seminar-item${hasCertificate ? ' clickable-seminar' : ''}"
             ${hasCertificate ? `data-seminar-id="${escapeHtml(seminar.id)}" role="button" tabindex="0"` : ''}>
            <div class="seminar-thumb">
                ${hasCertificate
                    ? `<img src="${escapeHtml(seminar.image)}" alt="${escapeHtml(seminar.title)} certificate" data-fallback-icon="fas fa-chalkboard-user">`
                    : `<i class="fas fa-chalkboard-user"></i>`
                }
            </div>
            <div class="seminar-info">
                ${label ? `<span class="seminar-badge">${label}</span>` : ''}
                <strong class="seminar-title">${escapeHtml(seminar.title)}</strong>
                ${seminar.organizer ? `<p class="seminar-meta"><i class="fas fa-building"></i> ${escapeHtml(seminar.organizer)}</p>` : ''}
                ${metaLine ? `<p class="seminar-meta"><i class="fas fa-calendar-day"></i> ${metaLine}</p>` : ''}
                ${hasCertificate ? `<span class="seminar-action"><i class="fas fa-certificate"></i> View Certificate</span>` : ''}
            </div>
        </div>
        `;
    }).join('');

    attachImageFallbacks(container);
}

/**
 * Open a seminar's certificate in the shared certificate modal
 * @param {string} seminarId - ID of the seminar entry
 */
function openSeminarModal(seminarId) {
    const modal = document.getElementById('certificateModal');
    const content = document.getElementById('certificateModalContent');
    if (!modal || !content) return;

    const seminar = (seminarsData || []).find(item => item.id === seminarId);
    if (!seminar) return;

    const title = escapeHtml(seminar.title);
    const facts = [
        ['Organized by', seminar.organizer],
        ['Date', seminar.date],
        ['Location', seminar.location],
        ['Role', seminar.role],
        ['Description', seminar.description]
    ].filter(([, value]) => value);

    content.innerHTML = `
        <h2 class="modal-title">${title}</h2>
        ${seminar.image ? `
            <figure class="modal-figure modal-certificate-image">
                <img src="${escapeHtml(seminar.image)}" alt="${title} certificate" class="modal-certificate-preview" data-image-zoom-src="${escapeHtml(seminar.image)}" data-image-zoom-alt="${title}" data-fallback-icon="fas fa-chalkboard-user">
                <figcaption class="modal-hint">Click image to enlarge</figcaption>
            </figure>
        ` : ''}
        <dl class="modal-facts">
            ${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}
        </dl>
        ${(seminar.topics && seminar.topics.length) ? `
            <h3 class="modal-section-title">Topics</h3>
            <div class="chip-list">
                ${seminar.topics.map(topic => `<span class="chip">${escapeHtml(topic)}</span>`).join('')}
            </div>
        ` : ''}
        ${seminar.verification_url ? `
            <a class="modal-link" href="${escapeHtml(seminar.verification_url)}" target="_blank" rel="noopener">
                <i class="fas fa-external-link-alt"></i> More Information
            </a>
        ` : ''}
    `;
    attachImageFallbacks(content);

    showModal(modal);
}

// ==========================================================================
// Certificates Functions
// ==========================================================================

/**
 * Load certificates content dynamically with image support
 */
function loadCertificatesContent() {
    const certificatesContainer = document.getElementById('certificates-container');
    if (!certificatesContainer) return;

    const awards = certificatesData.awards || [];
    const certifications = certificatesData.certifications || [];

    // Awards as a dated ledger, grouped by category in order of first appearance
    const awardsContainer = document.querySelector('.awards-container');
    if (awardsContainer && certificatesData.awards) {
        const awardGroups = new Map();
        awards.forEach(award => {
            const category = award.category || 'Awards';
            if (!awardGroups.has(category)) awardGroups.set(category, []);
            awardGroups.get(category).push(award);
        });
        awardsContainer.innerHTML = [...awardGroups].map(([category, items]) => `
            <h3 class="compact-list-heading">${category}</h3>
            <ul class="award-list">
                ${items.map(award => `
                    <li class="award-item">
                        <span class="award-date">${award.date}</span>
                        <span class="award-content">
                            <strong>${award.title}</strong>
                            <span class="award-issuer">${award.issuer}</span>
                            ${award.description ? `<span class="award-desc">${award.description}</span>` : ''}
                        </span>
                    </li>
                `).join('')}
            </ul>
        `).join('');
    }

    // Clear existing content
    certificatesContainer.innerHTML = '';

    if (certifications.length === 0) {
        certificatesContainer.innerHTML = `
            <div class="pub-filter-empty">
                <h2>No certifications found</h2>
                <p>Please check the certificates.json file.</p>
            </div>
        `;
        return;
    }

    const groups = new Map(CERTIFICATE_GROUPS.map(name => [name, []]));
    certifications.forEach(cert => {
        const name = cert.group || 'Other Training';
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(certificateCard(cert));
    });

    certificatesContainer.innerHTML = [...groups].filter(([, cards]) => cards.length).map(([name, cards]) => `
        <h3 class="compact-list-heading">${escapeHtml(name)}</h3>
        <div class="certificates-grid">${cards.join('')}</div>
    `).join('');
    attachImageFallbacks(certificatesContainer);
}

// Order of the certificate groups; any other group follows them
const CERTIFICATE_GROUPS = ['Award Certificates', 'Peer Review', 'Conferences & Publications', 'Unity & XR', 'Programming & BIM', 'Other Training'];

/**
 * One certificate. Peer reviews are captioned with the journal, since their
 * titles are all alike.
 */
function certificateCard(cert) {
    const src = cert.thumb || cert.image;
    const caption = cert.journal
        ? `${escapeHtml(cert.journal)} <span class="certificate-note">${escapeHtml(cert.issuer)}, ${escapeHtml(cert.date)}</span>`
        : cert.title;
    return `
        <div class="certificate-card" data-certificate-id="${cert.id}" role="button" tabindex="0">
            <div class="certificate-image">
                ${src
                    ? `<img src="${src}" alt="" loading="lazy" data-fallback-icon="fas fa-certificate">`
                    : `<i class="fas fa-certificate"></i>`
                }
            </div>
            <div class="certificate-caption">${caption}</div>
        </div>`;
}

/**
 * Open certificate modal with detailed information and image
 * @param {string} certId - ID of the certificate
 */
function openCertificateModal(certId) {
    const modal = document.getElementById('certificateModal');
    const content = document.getElementById('certificateModalContent');

    const certifications = certificatesData.certifications || [];
    const cert = certifications.find(c => c.id === certId);
    if (!cert) return;

    const facts = [
        ['Issued by', cert.issuer],
        ['Date', cert.date],
        ['Category', cert.category],
        ['Credential ID', cert.credential_id],
        ['Description', cert.description]
    ].filter(([, value]) => value);

    content.innerHTML = `
        <h2 class="modal-title">${cert.title}</h2>
        ${cert.image ? `
            <figure class="modal-figure modal-certificate-image">
                <img src="${cert.preview || cert.image}" alt="${cert.title}" class="modal-certificate-preview" data-image-zoom-src="${cert.image}" data-image-zoom-alt="${cert.title}">
                <figcaption class="modal-hint">Click image to enlarge</figcaption>
            </figure>
        ` : `
            <div class="modal-figure modal-placeholder">
                <i class="fas fa-certificate"></i>
            </div>
        `}
        <dl class="modal-facts">
            ${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
        </dl>
        ${cert.skills ? `
            <h3 class="modal-section-title">Skills Acquired</h3>
            <div class="chip-list">
                ${cert.skills.map(skill => `<span class="chip">${skill}</span>`).join('')}
            </div>
        ` : ''}
        ${cert.verification_url ? `
            <a class="modal-link" href="${cert.verification_url}" target="_blank" rel="noopener">
                <i class="fas fa-external-link-alt"></i> Verify Certificate
            </a>
        ` : ''}
    `;
    attachImageFallbacks(content);

    showModal(modal);
}

// ==========================================================================
// Image Zoom Functions
// ==========================================================================

/**
 * Open image zoom overlay
 * @param {string} imageSrc - Source of the image
 * @param {string} altText - Alt text for the image
 */
function openImageZoom(imageSrc, altText) {
    const overlay = document.getElementById('imageZoomOverlay');
    const zoomedImage = document.getElementById('zoomedImage');

    if (overlay && zoomedImage) {
        zoomedImage.src = imageSrc;
        zoomedImage.alt = altText;
        showModal(overlay);
    }
}

/**
 * Close image zoom overlay
 */
function closeImageZoom() {
    hideModal(document.getElementById('imageZoomOverlay'));
}

// ==========================================================================
// Modal Functions
// ==========================================================================

// Elements that had focus when each open dialog was opened, innermost last,
// so closing a dialog hands focus back to whatever opened it.
const modalFocusStack = [];

const MODAL_SELECTOR = '.modal, .image-zoom-overlay';

function isModalOpen(modal) {
    return Boolean(modal) && modal.style.display === 'block';
}

/**
 * The dialog on top: the image zoom when it is open, else any open modal.
 */
function topOpenModal() {
    const zoom = document.getElementById('imageZoomOverlay');
    if (isModalOpen(zoom)) return zoom;
    return Array.from(document.querySelectorAll('.modal')).find(isModalOpen) || null;
}

/**
 * Show a dialog (modal or image zoom) and move focus into it.
 * @param {HTMLElement} modal
 */
function showModal(modal) {
    if (!modal || isModalOpen(modal)) return;

    modalFocusStack.push(document.activeElement);
    modal.style.display = 'block';
    modal.scrollTop = 0;
    document.body.style.overflow = 'hidden';

    const closeButton = modal.querySelector('.close, .close-zoom');
    if (closeButton) closeButton.focus({ preventScroll: true });
}

/**
 * Hide a dialog and return focus to the element that opened it.
 * @param {HTMLElement} modal
 */
function hideModal(modal) {
    if (!isModalOpen(modal)) return;

    modal.style.display = 'none';
    // The page stays locked while another dialog (or the menu sheet) is open
    const header = document.getElementById('site-header');
    const stillCovered = Boolean(topOpenModal()) || Boolean(header && header.classList.contains('is-open'));
    document.body.style.overflow = stillCovered ? 'hidden' : '';

    const opener = modalFocusStack.pop();
    if (opener && document.contains(opener) && typeof opener.focus === 'function') {
        opener.focus({ preventScroll: true });
    }
}

/**
 * Keep Tab inside the open dialog.
 */
function trapModalFocus(event) {
    if (event.key !== 'Tab') return;
    const modal = topOpenModal();
    if (!modal) return;

    const focusable = Array.from(modal.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const inside = modal.contains(document.activeElement);

    if (event.shiftKey && (!inside || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
        event.preventDefault();
        first.focus();
    }
}

/**
 * Close modal
 * @param {string} modalId - ID of the modal to close
 */
function closeModal(modalId) {
    hideModal(document.getElementById(modalId));
}

/**
 * Close modal when clicking outside content area
 */
function handleModalClick(event) {
    const projectModal = document.getElementById('projectModal');
    const certificateModal = document.getElementById('certificateModal');
    const awardCertificateModal = document.getElementById('awardCertificateModal');
    const imageZoomOverlay = document.getElementById('imageZoomOverlay');
    
    if (event.target === projectModal) {
        closeModal('projectModal');
    }
    if (event.target === certificateModal) {
        closeModal('certificateModal');
    }
    if (event.target === awardCertificateModal) {
        closeModal('awardCertificateModal');
    }
    if (event.target === imageZoomOverlay) {
        closeImageZoom();
    }
}

// ==========================================================================
// Scroll to Top Functionality
// ==========================================================================

/**
 * Scroll to the top of the page
 */
function scrollToTop() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
}

/**
 * Show the scroll-to-top button once the page has been scrolled
 */
function initializeScrollToTop() {
    const scrollButton = document.getElementById('scrollToTop');
    if (!scrollButton) return;

    const handleScroll = throttle(() => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        scrollButton.classList.toggle('visible', scrollTop > 400);
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
}

// ==========================================================================
// Animation and UI Functions
// ==========================================================================

/**
 * Initialize keyboard navigation
 */
function initializeKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        // Escape closes the top-most layer: image zoom, then a modal, then the menu
        if (e.key === 'Escape') {
            const zoom = document.getElementById('imageZoomOverlay');
            if (isModalOpen(zoom)) {
                closeImageZoom();
            } else if (topOpenModal()) {
                closeModal('projectModal');
                closeModal('certificateModal');
                closeModal('awardCertificateModal');
            } else {
                setMobileMenu(false);
            }
        }

        trapModalFocus(e);

        // Move between sections with the arrow keys (when focused on the nav)
        if (e.target instanceof Element && e.target.classList.contains('nav-btn')) {
            const navButtons = Array.from(document.querySelectorAll('.nav-btn'));
            const currentIndex = navButtons.indexOf(e.target);
            const step = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1
                : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1
                : 0;
            const next = navButtons[currentIndex + step];

            if (step && next) {
                e.preventDefault();
                next.focus();
            }
        }
    });
}

// ==========================================================================
// Event Listeners and Initialization
// ==========================================================================

// ==========================================================================
// Research interests and their 3D simulations (Home)
// ==========================================================================

/**
 * Number of publications tagged with any of the given topics.
 * @param {string} topics - publications.json topics, separated by "|"
 */
function countPublicationsForTopic(topics) {
    const wanted = topics.split('|');
    return PUB_TYPES.flatMap(pubTypeList)
        .filter(pub => (pub.topics || []).some(topic => wanted.includes(topic))).length;
}

/**
 * Research interests (Home): the list of interests and, beside it, a viewer
 * that plays a small 3D simulation of the interest in focus.
 *
 * Each interest in #research-interests is a button that only chooses the
 * simulation: hovering, focusing or clicking it brings it into focus, where
 * it opens to show its details, and it navigates nowhere. Each names its
 * simulation in data-scene. The viewer (Three.js, in
 * research-viewer.js with the scenes in research-scenes.js) is an ES module
 * loaded only when the section nears the viewport. Without WebGL the stage
 * shows the picture of the interest instead.
 */
function initializeResearchModel() {
    const stage = document.getElementById('model-stage');
    const links = Array.from(document.querySelectorAll('#research-interests .research-card'));
    if (!stage || !links.length || stage.dataset.ready) return;
    stage.dataset.ready = 'true';

    links.forEach(link => {
        const isProjects = link.dataset.count === 'projects';
        const count = isProjects ? projectsData.length : countPublicationsForTopic(link.dataset.topic || '');
        const noun = isProjects ? 'project' : 'publication';
        const countEl = link.querySelector('.research-count');
        if (countEl) countEl.textContent = `${count} ${noun}${count === 1 ? '' : 's'}`;

        if (link.dataset.image && !link.querySelector('.research-thumb')) {
            const thumb = document.createElement('img');
            thumb.className = 'research-thumb';
            thumb.src = link.dataset.image;
            thumb.alt = '';
            thumb.loading = 'lazy';
            thumb.width = 724;
            thumb.height = 543;
            link.appendChild(thumb);
        }
    });

    let active = -1;
    let viewer = null;
    let fallback = null;

    function select(index, immediate) {
        if (index === active || !links[index]) return;
        active = index;
        links.forEach((link, i) => link.classList.toggle('is-active', i === index));
        if (viewer) viewer.select(index, immediate);
        if (fallback) fallback.src = links[index].dataset.image || '';
    }

    links.forEach((link, i) => {
        link.addEventListener('mouseenter', () => select(i));
        link.addEventListener('focus', () => select(i));
        // A click or tap only selects (on touch there is no hover to do it)
        link.addEventListener('click', () => select(i, true));
    });

    select(0);

    function showFallback() {
        fallback = document.createElement('img');
        fallback.className = 'model-fallback';
        fallback.alt = '';
        fallback.src = links[active].dataset.image || '';
        stage.appendChild(fallback);
    }

    function startViewer() {
        import('./research-viewer.js')
            .then(module => {
                viewer = module.createResearchViewer(stage, links.map(link => ({ key: link.dataset.scene, link })));
                if (viewer) viewer.select(active, true);
                else showFallback();
            })
            .catch(error => {
                console.warn('Research viewer unavailable:', error);
                showFallback();
            });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            startViewer();
        }, { rootMargin: '400px' });
        observer.observe(stage);
    } else {
        startViewer();
    }
}

/**
 * Describe every publication to search engines as schema.org structured data
 * (JSON-LD), built from data/publications.json so it never drifts from the
 * list on the page. index.html carries a short static list for crawlers
 * that do not run scripts; this adds the complete one.
 */
function injectPublicationsStructuredData() {
    if (document.getElementById('publications-jsonld')) return;

    const person = { '@id': 'https://isaddiq.github.io/#person' };
    const items = [];

    PUB_TYPES.forEach(type => {
        pubTypeList(type).forEach(pub => {
            if (!pub.title) return;
            const venue = pub.journal || pub.conference;
            const url = [pub.doi, pub.link].find(u => /^https?:/i.test(u || ''));
            const article = {
                '@type': type.tab === 'reports' ? 'Report' : 'ScholarlyArticle',
                headline: pub.title,
                name: pub.title,
                author: (pub.authors || []).map(name =>
                    name.includes(PUB_SELF) ? person : { '@type': 'Person', name })
            };
            if (pub.year) article.datePublished = String(pub.year);
            if (venue) {
                article.isPartOf = {
                    '@type': type.tab === 'journals' ? 'Periodical' : 'PublicationEvent',
                    name: venue
                };
            }
            if (url) {
                article.url = url;
                article.sameAs = url;
            }
            if (Array.isArray(pub.topics) && pub.topics.length) article.keywords = pub.topics.join(', ');
            if (pub.pages) article.pagination = String(pub.pages);
            items.push(article);
        });
    });
    if (!items.length) return;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'publications-jsonld';
    script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': 'https://isaddiq.github.io/#publications-list',
        name: 'Publications by Saddiq Ur Rehman',
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item }))
    });
    document.head.appendChild(script);
}

/**
 * Initialize the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', async function() {
    // Load all data from JSON files
    const dataPromise = loadDataFromJSON();

    // Initialize critical components immediately
    initializeTheme();
    initializeStaticEventHandlers();
    syncHeaderHeight();

    // Wait for data to load
    await dataPromise;

    initializeKeyboardNavigation();
    initializeScrollToTop();
    initializeResearchModel();
    injectPublicationsStructuredData();

    // Initialize tab from URL hash on page load
    initializeTabFromUrl();

    // Render the Home news: the first few items as highlight cards, the rest
    // as a list below them (data already loaded)
    renderHighlights();
    renderNewsList();

    // Populate the Google Scholar metrics, then keep a long-lived tab in
    // step with the server-side refresh
    renderScholarMetrics();
    initializeScholarAutoRefresh();

    // Set up modal click handlers
    window.addEventListener('click', handleModalClick);

    // Add mobile menu click outside listener
    document.addEventListener('click', closeMobileMenuOnClickOutside);

    initializeFlagCounterPopup();

    // Handle browser back/forward navigation. showTab() sets the hash itself,
    // so a change to the tab already on screen needs nothing more.
    window.addEventListener('hashchange', function() {
        const currentTab = getCurrentTab();
        if (currentTab === requestedTab) return;
        showTab(currentTab);
    });

    // Add resize handler for responsive adjustments with debounce
    const handleResize = debounce(() => {
        syncHeaderHeight();

        // The menu sheet only exists below the width where the tabs fold
        if (window.innerWidth >= 1180) {
            setMobileMenu(false);
        }
    }, 250);

    window.addEventListener('resize', handleResize);

    // Re-measure the top bar once the webfont has settled
    setTimeout(syncHeaderHeight, 100);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncHeaderHeight);
    }

    // Alternate the hover portrait: Profile_2 on one hover, Profile_3 on the
    // next. Flipping on leave lets the current one fade out before switching.
    const profileFrame = document.querySelector('.profile-image-container');
    if (profileFrame) {
        profileFrame.addEventListener('mouseleave', () => {
            profileFrame.dataset.hover = profileFrame.dataset.hover === '1' ? '2' : '1';
        });
    }
});

// ==========================================================================
// Error Handling
// ==========================================================================

/**
 * Global error handler
 */
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
});

// ==========================================================================
// Export functions for global access
// ==========================================================================

// Make functions available globally
window.showTab = showTab;
window.showPublications = showPublications;
window.openProjectModal = openProjectModal;
window.openCertificateModal = openCertificateModal;
window.openAwardCertificate = openAwardCertificate;
window.closeModal = closeModal;
window.openImageZoom = openImageZoom;
window.closeImageZoom = closeImageZoom;
window.scrollToTop = scrollToTop;
window.toggleMobileMenu = toggleMobileMenu;

// FLAG COUNTER JS

// Loading the counter image is what counts the visit, so it is requested on
// every page view, but only once the page itself has finished loading. The
// popup is just that image and only decides when it is shown.
function initializeFlagCounterPopup() {
    const popup = document.getElementById("flag-counter-popup");
    const icon  = document.querySelector(".social-icon.flag-counter-icon");
    if (!popup || !icon) return;

    const img = popup.querySelector("img");
    let isOpen = false;

    function loadCounter() {
        if (img && !img.src) img.src = img.dataset.src;
    }
    if (document.readyState === "complete") loadCounter();
    else window.addEventListener("load", loadCounter, { once: true });

    function positionPopup() {
        const gap  = 12;
        const rect = icon.getBoundingClientRect();
        const vw   = document.documentElement.clientWidth;
        const vh   = window.innerHeight;
        const w    = popup.offsetWidth;
        const h    = popup.offsetHeight;

        let x;
        let y;
        if (getComputedStyle(icon.parentElement).position === "fixed") {
            // Floating toolbar on the right edge: open to the left of the icon
            x = rect.left - gap - w;
            if (x < gap) x = (vw - w) / 2;
            y = Math.max(gap, Math.min(rect.top, vh - h - gap));
        } else {
            // Row in the footer (narrow screens): open above the icon, or
            // below it when there is no room above
            x = Math.max(gap, Math.min(rect.left, vw - w - gap));
            y = rect.top - gap - h;
            if (y < gap) y = Math.min(rect.bottom + gap, vh - h - gap);
        }

        popup.style.left = x + "px";
        popup.style.top  = y + "px";
    }

    function closePopup() {
        popup.style.display = "none";
        icon.setAttribute("aria-expanded", "false");
        isOpen = false;
    }

    function openPopup() {
        loadCounter();
        // Render invisibly first so the popup can be measured and placed
        popup.style.visibility = "hidden";
        popup.style.display    = "block";
        positionPopup();
        popup.style.visibility = "";
        icon.setAttribute("aria-expanded", "true");
        isOpen = true;
    }

    icon.addEventListener("click", (evt) => {
        // If the counter image failed to load there is nothing to pop up, so
        // let the icon's link open Flag Counter's own page instead
        if (img && img.complete && !img.naturalWidth) return;
        evt.preventDefault();
        if (isOpen) closePopup();
        else openPopup();
    });

    // Close when clicking anywhere outside both the popup and the icon
    window.addEventListener("click", (evt) => {
        if (!isOpen || !(evt.target instanceof Element)) return;
        if (!popup.contains(evt.target) && !evt.target.closest(".social-icon.flag-counter-icon")) {
            closePopup();
        }
    });

    document.addEventListener("keydown", (evt) => {
        if (isOpen && evt.key === "Escape") closePopup();
    });

    window.addEventListener("resize", () => {
        if (isOpen) positionPopup();
    });

    // The image's height depends on how many countries are listed, so place
    // the popup again if it finishes loading while open
    if (img) img.addEventListener("load", () => {
        if (isOpen) positionPopup();
    });

    // The popup can change size when the counter image arrives, so re-place it to stay on screen
    if ("ResizeObserver" in window) {
        new ResizeObserver(() => {
            if (isOpen) positionPopup();
        }).observe(popup);
    }
}

// ==========================================================================
// Software/Tools Tab Functions
// ==========================================================================

/**
 * Render the Software tab (nav buttons + tool sections) from data/software.json.
 * Reproduces the original markup so existing CSS continues to apply.
 */
function renderSoftwareContent() {
    const nav = document.querySelector('.tools-nav');
    const container = document.querySelector('.tools-content-container');
    if (!nav || !container) return;
    if (!Array.isArray(softwareData) || softwareData.length === 0) return;

    nav.innerHTML = softwareData.map((tool, i) => `
        <button type="button" class="tool-nav-btn${i === 0 ? ' active' : ''}" data-tool="${escapeHtml(tool.id)}">
            <span class="tool-nav-number">${i + 1}</span>
            <i class="${escapeHtml(tool.navIcon || 'fas fa-cube')}"></i>
            ${escapeHtml(tool.navLabel || tool.title)}
        </button>
    `).join('');

    container.innerHTML = softwareData.map((tool, i) => renderSoftwareTool(tool, i === 0)).join('');
}

function renderSoftwareTool(tool, active) {
    const badges = (tool.badges || []).map(b =>
        `<span class="pub-badge ${escapeHtml(b.variant || 'impact-factor')}">${escapeHtml(b.label)}</span>`).join('');
    const badgesHtml = badges ? `<div class="tool-badges">${badges}</div>` : '';

    const actions = (tool.actions || []).map(a =>
        `<a href="${escapeHtml(a.href)}" target="_blank" rel="noopener" class="doi-link${a.variant ? ' ' + escapeHtml(a.variant) : ''}">
            <i class="${escapeHtml(a.icon || 'fas fa-link')}"></i> ${escapeHtml(a.label)}
        </a>`).join('');
    const actionsHtml = actions ? `<div class="tool-actions">${actions}</div>` : '';

    const sections = (tool.sections || []).map(renderSoftwareSection).join('');

    // Optional wordmark, with a separate file for the dark theme.
    const logo = tool.logo;
    const logoAlt = escapeHtml((logo && logo.alt) || tool.title);
    const logoHtml = logo && logo.light ? `<div class="tool-logo">
                    <img src="${escapeHtml(logo.light)}" alt="${logoAlt}" class="tool-logo-light">
                    ${logo.dark ? `<img src="${escapeHtml(logo.dark)}" alt="${logoAlt}" class="tool-logo-dark">` : ''}
                </div>` : '';

    return `
        <div id="${escapeHtml(tool.id)}" class="tool-content${active ? ' active' : ''}">
            <div class="tool-header">
                ${logoHtml}
                <h2 class="${logoHtml ? 'sr-only' : 'section-title'}">${escapeHtml(tool.title)}</h2>
                <p class="tool-description">${escapeHtml(tool.description || '')}</p>
                ${badgesHtml}
                ${actionsHtml}
            </div>
            <div class="tool-details">
                ${sections}
            </div>
        </div>
    `;
}

function renderSoftwareSection(section) {
    switch (section.type) {
        case 'info':
            // Paragraphs may contain trusted inline HTML (<strong>, <code>).
            return `<div class="tool-info-section">
                <h3 class="info-title">${escapeHtml(section.title)}</h3>
                ${(section.paragraphs || []).map(p => `<p class="bio-text">${p}</p>`).join('')}
            </div>`;
        case 'features':
            return `<div class="tool-info-section">
                <h3 class="info-title">${escapeHtml(section.title)}</h3>
                <ul class="software-features-list">
                    ${(section.items || []).map(it => `<li><i class="${escapeHtml(it.icon || 'fas fa-check')}"></i>${it.html}</li>`).join('')}
                </ul>
            </div>`;
        case 'featureGrid':
            return `<div class="tool-features-grid">
                ${(section.cards || []).map(renderSoftwareFeatureCard).join('')}
            </div>`;
        case 'code':
            return `<div class="tool-info-section">
                <h3 class="info-title">${escapeHtml(section.title)}</h3>
                ${(section.paragraphs || []).map(p => `<p class="bio-text">${p}</p>`).join('')}
                <pre class="install-code-block" tabindex="0"><code>${escapeHtml(section.code || '')}</code></pre>
            </div>`;
        case 'media':
            return renderSoftwareMedia(section);
        default:
            return '';
    }
}

function renderSoftwareFeatureCard(card) {
    const caps = (card.capabilities || []).map(c =>
        `<div class="capability-item"><i class="${escapeHtml(c.icon || 'fas fa-check')}"></i><span>${escapeHtml(c.label)}</span></div>`).join('');
    const capsHtml = caps ? `<div class="capabilities-grid">${caps}</div>` : '';
    return `<div class="experience-item">
        <div class="exp-header">
            <div class="company-logo"><i class="${escapeHtml(card.icon || 'fas fa-cube')}"></i></div>
            <div class="exp-details">
                <h3>${escapeHtml(card.title)}</h3>
                <p class="company-name">${escapeHtml(card.subtitle || '')}</p>
                <p class="exp-duration">${escapeHtml(card.duration || '')}</p>
            </div>
        </div>
        ${capsHtml}
    </div>`;
}

function renderSoftwareMedia(section) {
    const sectionClass = section.media === 'video' ? 'tool-video-section' : 'tool-info-section';
    const wrapClass = section.autoWrap ? 'video-wrapper media-wrapper-auto' : 'video-wrapper';
    const inner = section.media === 'video'
        ? `<button type="button" class="video-play" data-video-src="${escapeHtml(section.src)}" data-video-title="${escapeHtml(section.iframeTitle || section.title || '')}"
                aria-label="Play video: ${escapeHtml(section.iframeTitle || section.title || '')}">
                ${section.poster ? `<img src="${escapeHtml(section.poster)}" alt="" loading="lazy">` : ''}
                <i class="fas fa-play" aria-hidden="true"></i>
           </button>`
        : `<img loading="lazy" src="${escapeHtml(section.src)}" alt="${escapeHtml(section.alt || '')}" class="${escapeHtml(section.imageClass || 'media-image-contain')}">`;
    return `<div class="${sectionClass}">
        <h3 class="info-title">${escapeHtml(section.title)}</h3>
        <div class="${wrapClass}">
            ${inner}
        </div>
    </div>`;
}

/**
 * Swap a video's poster for the YouTube player, so nothing is requested from
 * YouTube until the visitor presses play.
 */
function playVideo(button) {
    const url = new URL(button.dataset.videoSrc);
    url.hostname = 'www.youtube-nocookie.com';
    url.searchParams.set('autoplay', '1');
    const frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = button.dataset.videoTitle;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    button.replaceWith(frame);
    frame.focus();
}

/**
 * Show specific software tool
 * @param {string} toolId - ID of the tool to show
 */
function showTool(toolId) {
    document.querySelectorAll('.tool-content').forEach(content => {
        content.classList.toggle('active', content.id === toolId);
    });

    document.querySelectorAll('.tool-nav-btn').forEach(btn => {
        const on = btn.dataset.tool === toolId;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
}

/**
 * Initialize software tools functionality
 */
function initializeSoftwareTools() {
    // Build the tab from data/software.json first, then wire up the nav.
    renderSoftwareContent();


    const navButtons = document.querySelectorAll('.tool-nav-btn');

    // Add click event listeners to nav buttons
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const toolId = btn.getAttribute('data-tool');
            showTool(toolId);
        });
    });

    // Show the first tool by default
    const defaultTool = (softwareData[0] && softwareData[0].id) || 'reunixchange';
    showTool(defaultTool);
}

// ==========================================================================
// Contact Tab Functions
// ==========================================================================

const LEAFLET_URL = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
const LEAFLET_SRI = 'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==';
const LEAFLET_CSS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
const LEAFLET_CSS_SRI = 'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==';
let leafletPromise = null;

/**
 * Load Leaflet the first time a map is shown (Contact, and the country view
 * of the collaboration network).
 */
function loadLeaflet() {
    if (leafletPromise) return leafletPromise;
    const add = (tag, attributes) => new Promise((resolve, reject) => {
        const el = Object.assign(document.createElement(tag), attributes,
            { crossOrigin: 'anonymous', referrerPolicy: 'no-referrer', onload: resolve, onerror: reject });
        // Ahead of the site's stylesheet, which adjusts some of Leaflet's styles
        document.head.insertBefore(el, document.querySelector('link[href^="assets/css/styles.css"]'));
    });
    leafletPromise = Promise.all([
        add('link', { rel: 'stylesheet', href: LEAFLET_CSS_URL, integrity: LEAFLET_CSS_SRI }),
        add('script', { src: LEAFLET_URL, integrity: LEAFLET_SRI })
    ]).catch(error => {
        leafletPromise = null; // try again the next time a map is shown
        throw error;
    });
    return leafletPromise;
}

// Outline of the College of Engineering building (공학관), from OpenStreetMap
// way 455725718, highlighted on the Contact map
const ENGINEERING_BUILDING = [
    [37.246944, 127.081021], [37.246746, 127.081030], [37.246740, 127.080847], [37.246695, 127.080849],
    [37.246696, 127.080876], [37.246352, 127.080890], [37.246354, 127.080940], [37.246281, 127.080943],
    [37.246280, 127.080896], [37.246001, 127.080908], [37.246000, 127.080890], [37.245895, 127.080894],
    [37.245901, 127.081119], [37.245732, 127.081126], [37.245709, 127.080269], [37.245567, 127.080275],
    [37.245561, 127.080045], [37.245845, 127.080032], [37.245851, 127.080253], [37.245910, 127.080251],
    [37.245922, 127.080702], [37.245962, 127.080700], [37.245962, 127.080677], [37.246665, 127.080645],
    [37.246666, 127.080669], [37.246733, 127.080666], [37.246721, 127.080259], [37.246754, 127.080258],
    [37.246752, 127.080177], [37.246784, 127.080175], [37.246778, 127.079971], [37.247003, 127.079961],
    [37.247010, 127.080202], [37.246921, 127.080206]
];

/**
 * Initialize Leaflet Map
 */
let mapInstance = null;

async function initializeMap() {
    try {
        await loadLeaflet();
    } catch (error) {
        console.error('Leaflet not loaded');
        return;
    }

    const mapElement = document.getElementById('map');
    if (!mapElement) return;

    // If map already exists, remove it
    if (mapInstance) {
        mapInstance.remove();
    }

    // Exact coordinates for Kyung Hee University College of Engineering
    const lat = 37.2464;
    const lng = 127.08078;

    // Initialize the map with center coordinates
    mapInstance = L.map('map', {
        center: [lat, lng],
        zoom: 18,
        scrollWheelZoom: true,
        zoomControl: true
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
    }).addTo(mapInstance);

    // Add marker
    const marker = L.marker([lat, lng]).addTo(mapInstance);

    // Highlight the building
    const accent = getComputedStyle(document.documentElement)
        .getPropertyValue('--secondary-color').trim() || '#2148c0';
    const building = L.polygon(ENGINEERING_BUILDING, {
        color: accent,
        weight: 3,
        fillColor: accent,
        fillOpacity: 0.3,
        interactive: false
    }).addTo(mapInstance);

    // Once the map has its final size, show the whole building
    setTimeout(() => {
        mapInstance.invalidateSize();
        mapInstance.fitBounds(building.getBounds(), { padding: [12, 12], maxZoom: 18 });
    }, 250);

    console.log('Map initialized successfully');
}

/**
 * Copy text to the clipboard, falling back to execCommand on browsers or
 * non-secure origins where the async Clipboard API is unavailable.
 * @param {string} text
 * @returns {Promise<boolean>} whether the copy succeeded
 */
async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            /* fall through to the legacy path below */
        }
    }

    const scratch = document.createElement('textarea');
    scratch.value = text;
    scratch.setAttribute('readonly', '');
    scratch.style.position = 'fixed';
    scratch.style.opacity = '0';
    document.body.appendChild(scratch);
    scratch.select();

    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (err) {
        ok = false;
    }
    document.body.removeChild(scratch);
    return ok;
}

/**
 * Bind every [data-copy] control on the contact tab. Each button briefly
 * swaps to a confirmation state instead of relying on a global alert
 * element, so the feedback stays next to what the user clicked.
 */
function initializeCopyButtons() {
    document.querySelectorAll('#contact [data-copy]').forEach((btn) => {
        if (btn.dataset.copyBound === 'true') return;
        btn.dataset.copyBound = 'true';

        btn.addEventListener('click', async (event) => {
            event.preventDefault();

            const original = btn.innerHTML;
            const label = btn.getAttribute('aria-label') || '';
            const copied = await copyTextToClipboard(btn.dataset.copy || '');
            const hasText = btn.textContent.trim().length > 0;

            btn.classList.add(copied ? 'is-copied' : 'is-failed');
            btn.innerHTML = copied
                ? '<i class="fas fa-check" aria-hidden="true"></i>' +
                  (hasText ? ' Copied' : '')
                : '<i class="fas fa-xmark" aria-hidden="true"></i>' +
                  (hasText ? ' Failed' : '');
            btn.setAttribute('aria-label', copied ? 'Copied' : 'Copy failed');

            setTimeout(() => {
                btn.classList.remove('is-copied', 'is-failed');
                btn.innerHTML = original;
                btn.setAttribute('aria-label', label);
            }, 1800);
        });
    });
}

// ==========================================================================
// Academic Collaboration Network (co-authorship graph + country map)
//
// Modelled on the "Network" view of research-portal profiles: the researcher
// sits at the centre, collaborators are grouped by organisation around a ring,
// the line to each one is weighted by joint publications, and faint curves
// inside the ring show collaborators who have also published with each other.
// The organisation view draws each one as a circle holding its co-authors. The
// country view is a map: collaborating countries shaded, with arcs from home.
// Each view also has a 3D form: a sphere, glass spheres and a globe.
// ==========================================================================

const collabNet = {
    initialized: false,
    canvas: null,
    ctx: null,
    tooltip: null,
    legend: null,
    panel: null,
    wrap: null,
    mode: 'author',
    dim: '2d',
    nodes: [],
    links: [],
    groups: [],
    layout: null,
    center: null,
    width: 0,
    height: 0,
    dpr: 1,
    alpha: 1,
    intro: 1,
    running: false,
    rafId: null,
    hovered: null,
    // 3D camera / rotation state
    rotX: 0,
    rotY: 0,
    autoSpin: 0.0024,
    focal: 820,
    radius: 260,
    caps: [],
    clock: 0,          // seconds of animation, for the globe
    sway: true,        // the globe rocks gently until it is dragged
    turnTo: null,      // [pitch, yaw] being turned to
    keepOut: null,     // boxes over the canvas that labels stay clear of
    panelNode: null,   // node picked from the list, whose tooltip follows it
    globeFacing: null,
    home: null,
    land: null,
    landPromise: null,
    shapesPromise: null,
    visible: true,
    reducedMotion: false,
    // Shared camera (zoom + pan) for both 2D and 3D
    zoom: 1,
    panX: 0,
    panY: 0,
    minZoom: 0.35,
    maxZoom: 5,
    action: 'none', // 'none' | 'orbit' | 'pan' | 'dragNode'
    dragNode: null,
    lastPx: 0,
    lastPy: 0,
    // Palette slot per organisation / country, shared by every view so an
    // organisation keeps its colour when switching modes. The colours
    // themselves are CSS tokens (--collab-c0..7) so they follow the theme.
    groupIndex: {},
    countryIndex: {},
    paletteSize: 8,
    // Publications as lists of collaborator indices (built once)
    pubAuthorSets: [],
    coauthoredOutputs: 0,
    // Leaflet state for the country map
    map: null,
    mapTiles: null,
    mapLayer: null,
    mapItems: {},
    mapBounds: null,
    countryShapes: null,
    hoveredMember: null
};

// Fallback for CanvasRenderingContext2D.roundRect (older browsers)
if (typeof CanvasRenderingContext2D !== 'undefined' &&
    !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
        if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
        else r = { tl: r[0], tr: r[1] || r[0], br: r[2] || r[0], bl: r[3] || r[0] };
        this.moveTo(x + r.tl, y);
        this.lineTo(x + w - r.tr, y);
        this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
        this.lineTo(x + w, y + h - r.br);
        this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
        this.lineTo(x + r.bl, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
        this.lineTo(x, y + r.tl);
        this.quadraticCurveTo(x, y, x + r.tl, y);
        return this;
    };
}

/**
 * Read a collaborator's affiliation regardless of the key used in JSON
 * (supports "university", "Industry", "industry", "affiliation").
 */
function collabAffiliation(item) {
    return item.university || item.Industry || item.industry || item.affiliation || '';
}

/**
 * Normalise a person's name for matching against publication author lists.
 */
function collabNameKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * CSS custom property for a palette slot (used by the HTML panel and legend).
 */
function collabColorVar(slot) {
    if (slot == null || slot < 0) return 'var(--text-muted)';
    return `var(--collab-c${slot % collabNet.paletteSize})`;
}

/**
 * Resolve the palette tokens to concrete colours for canvas / Leaflet drawing.
 */
function collabReadPalette() {
    const styles = getComputedStyle(document.documentElement);
    const read = (name, fallback) => (styles.getPropertyValue(name) || '').trim() || fallback;
    const colors = [];
    for (let i = 0; i < collabNet.paletteSize; i++) colors.push(read(`--collab-c${i}`, '#2b6a99'));
    return {
        colors,
        text: read('--text-primary', '#15222d'),
        sub: read('--text-secondary', '#465563'),
        muted: read('--text-muted', '#6b7a88'),
        bg: read('--bg-secondary', '#ffffff'),
        ink: read('--primary-color', '#183247'),
        line: read('--border-color', '#d3d9e0')
    };
}

function collabSlotColor(theme, slot) {
    if (slot == null || slot < 0) return theme.muted;
    return theme.colors[slot % theme.colors.length];
}

/**
 * Assign palette slots: organisations by joint publications, then any
 * affiliation that only appears on an author; countries likewise.
 */
function collabAssignSlots(data) {
    const byPapers = (a, b) => (b.papers || 0) - (a.papers || 0) || String(a.name).localeCompare(String(b.name));

    const groups = {};
    (data.byUniversity || []).slice().sort(byPapers).forEach(org => {
        if (!(org.name in groups)) groups[org.name] = Object.keys(groups).length;
    });
    (data.byAuthor || []).forEach(author => {
        const org = collabAffiliation(author);
        if (org && !(org in groups)) groups[org] = Object.keys(groups).length;
    });
    collabNet.groupIndex = groups;

    const countries = {};
    (data.byCountry || []).slice().sort(byPapers).forEach(c => {
        if (!(c.name in countries)) countries[c.name] = Object.keys(countries).length;
    });
    collabNet.countryIndex = countries;
}

/**
 * Turn publications.json into lists of collaborator indices, so co-author to
 * co-author links can be drawn. Names are matched loosely, plus any "aliases"
 * listed for an author in collaborations.json.
 */
function collabIndexPublications(data) {
    const byKey = {};
    (data.byAuthor || []).forEach((author, i) => {
        [author.name].concat(author.aliases || []).forEach(name => {
            byKey[collabNameKey(name)] = i;
        });
    });

    const sets = [];
    let outputs = 0;
    const lists = (publicationsData && typeof publicationsData === 'object')
        ? Object.values(publicationsData).filter(Array.isArray)
        : [];
    for (const list of lists) {
        for (const pub of list) {
            if (!pub || !Array.isArray(pub.authors)) continue;
            const found = new Set();
            for (const name of pub.authors) {
                const idx = byKey[collabNameKey(name)];
                if (idx != null) found.add(idx);
            }
            if (found.size) {
                outputs++;
                sets.push(Array.from(found));
            }
        }
    }
    collabNet.pubAuthorSets = sets;
    collabNet.coauthoredOutputs = outputs;
}

/**
 * Entry point, called when the Activities tab is shown.
 */
function initCollaborationNetwork() {
    const canvas = document.getElementById('collab-canvas');
    if (!canvas || !collaborationsData) return;

    if (!collabNet.initialized) {
        collabNet.canvas = canvas;
        collabNet.ctx = canvas.getContext('2d');
        collabNet.tooltip = document.getElementById('collab-tooltip');
        collabNet.legend = document.getElementById('collab-legend');
        collabNet.panel = document.getElementById('collab-panel');
        collabNet.wrap = canvas.closest('.collab-canvas-wrap');
        collabNet.reducedMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        collabAssignSlots(collaborationsData);

        // View mode buttons (author / organisation / country)
        document.querySelectorAll('.collab-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.collab-mode-btn').forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                collabNet.mode = btn.dataset.mode;
                collabResetCamera();
                buildCollabGraph();
            });
        });

        // Dimension buttons (2D / 3D)
        document.querySelectorAll('.collab-dim-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.collab-dim-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                collabNet.dim = btn.dataset.dim;
                collabResetCamera();
                buildCollabGraph();
            });
        });

        const resetBtn = document.getElementById('collab-reset');
        if (resetBtn) resetBtn.addEventListener('click', () => {
            if (collabIsMap()) {
                collabFitMap();
                return;
            }
            collabResetCamera();
            buildCollabGraph();
        });

        bindCollabPointerEvents();
        bindCollabPanelEvents();
        window.addEventListener('resize', throttle(collabResize, 150), { passive: true });

        // Pause the loop when the graph scrolls out of view / tab is hidden
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                collabNet.visible = entries[0].isIntersecting;
                if (collabNet.visible) ensureCollabRunning();
            }, { threshold: 0.01 });
            io.observe(collabNet.wrap);
        }

        // Canvas and map colours come from theme tokens; repaint on a switch.
        new MutationObserver(() => {
            if (collabIsMap()) renderCollabMap(false);
            else ensureCollabRunning();
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        collabNet.initialized = true;
    }

    // Publications may have loaded after the first visit; index them each time.
    collabIndexPublications(collaborationsData);
    renderCollabSummary();

    // The Activities tab becomes visible inside a requestAnimationFrame, so the
    // container may still be display:none (zero width) right now. Wait until it
    // has a real size before sizing the canvas and laying out the graph.
    collabWhenVisible(() => {
        collabResize(true);
        buildCollabGraph();
    });
}

/**
 * The country view in 2D is a Leaflet map; everything else is on the canvas.
 */
function collabIsMap() {
    return collabNet.mode === 'country' && collabNet.dim !== '3d';
}

function collabResetCamera() {
    collabNet.zoom = 1;
    collabNet.panX = 0;
    collabNet.panY = 0;
}

/**
 * Run a callback once the network container has a non-zero width, retrying on
 * subsequent animation frames (capped) while the tab finishes becoming visible.
 */
function collabWhenVisible(cb, attempts) {
    attempts = attempts || 0;
    const wrap = collabNet.wrap;
    if (wrap && wrap.getBoundingClientRect().width > 0) {
        cb();
    } else if (attempts < 60) {
        requestAnimationFrame(() => collabWhenVisible(cb, attempts + 1));
    }
}

/**
 * Size the canvas to its container with device-pixel-ratio support. On a
 * later resize the layout is recomputed in place, without the intro motion.
 */
function collabResize(skipRebuild) {
    const { canvas, wrap } = collabNet;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    collabNet.width = rect.width;
    collabNet.height = rect.height;
    collabNet.dpr = dpr;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    collabNet.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (skipRebuild === true) return;
    if (collabIsMap()) {
        if (collabNet.map) {
            collabNet.map.invalidateSize();
            collabFitMap();
        }
    } else if (collabNet.center) {
        buildCollabGraph({ animate: false });
    }
}

/**
 * Show the canvas or the map for the current mode.
 */
function collabSyncView() {
    const isMap = collabIsMap();
    const wrap = collabNet.wrap;
    if (wrap) {
        wrap.classList.toggle('is-map', isMap);
        wrap.classList.toggle('is-3d', !isMap && collabNet.dim === '3d');
    }
}

/**
 * Build the node set for the currently selected mode/dimension and (re)start
 * the layout. Works for both the 2D (radial) and 3D (model-space) paths.
 */
function buildCollabGraph(opts) {
    const data = collaborationsData;
    if (!data) return;
    const animate = !(opts && opts.animate === false) && !collabNet.reducedMotion;

    collabSyncView();
    renderCollabPanel();
    collabNet.hovered = null;
    collabNet.panelNode = null;
    collabNet.turnTo = null;
    collabNet.keepOut = null;
    hideCollabTooltip();

    if (collabIsMap()) {
        renderCollabLegend();
        renderCollabMap(true);
        return;
    }

    const isAuthor = collabNet.mode === 'author';
    const isCountry = collabNet.mode === 'country';
    const items = (isAuthor ? data.byAuthor : isCountry ? data.byCountry : data.byUniversity) || [];
    const cx = collabNet.width / 2;
    const cy = collabNet.height / 2;
    const maxPapers = Math.max(1, ...items.map(i => i.papers || 1));
    const is3D = collabNet.dim === '3d';
    const n = items.length;
    // Nodes shrink with the canvas so a phone-sized ring doesn't overlap.
    const sizeScale = Math.max(0.55, Math.min(1, Math.min(collabNet.width, collabNet.height) / 620));

    collabNet.center = {
        id: '__center__',
        label: (data.center && data.center.shortName) || 'Me',
        isCenter: true,
        papers: 0,
        x: cx, y: cy, tx: cx, ty: cy,
        mx: 0, my: 0, mz: 0,
        r: (isAuthor ? 24 : 28) * Math.max(0.75, sizeScale),
        sr: 24,
        sx: cx, sy: cy,
        scale: 1,
        depth: 0,
        slot: -1,
        neighbours: new Set(),
        meta: data.center || {}
    };

    collabNet.nodes = items.map((item, i) => {
        const group = isAuthor ? collabAffiliation(item) : item.name;
        const papers = item.papers || 1;
        const share = Math.sqrt(papers / maxPapers);
        const r = (isAuthor ? 5 + 11 * share : 9 + 17 * share) * sizeScale;

        return {
            id: 'n' + i,
            index: i,
            label: item.name,
            papers,
            isCenter: false,
            group,
            slot: group in collabNet.groupIndex ? collabNet.groupIndex[group] : -1,
            x: cx, y: cy, tx: cx, ty: cy,
            angle: 0,
            mx: 0, my: 0, mz: 0,
            tmx: 0, tmy: 0, tmz: 0,
            r,
            sr: r,
            sx: cx, sy: cy,
            scale: 1,
            depth: 0,
            fixed: false,
            neighbours: new Set(),
            meta: {
                affiliation: isAuthor ? collabAffiliation(item) : item.name,
                country: item.country || '',
                authors: item.authors
            }
        };
    });

    collabNet.links = isCountry ? [] : collabBuildLinks(collabNet.nodes,
        isAuthor ? collabNet.pubAuthorSets : collabOrganizationSets(collabNet.nodes));
    collabNet.maxPapers = maxPapers;
    collabNet.is3D = is3D;
    if (isCountry) {
        collabLayoutGlobe();
    } else if (is3D) {
        collabLayout3D(animate);
    } else if (!isAuthor && n <= 12) {
        collabLayoutClusters(animate);
    } else {
        collabLayoutRadial(animate);
    }
    // A resize keeps the current angle; anything else starts from the front
    if (is3D && !(opts && opts.animate === false)) {
        const { rotX, rotY } = isCountry ? collabNet.globeFacing : isAuthor ? { rotX: 0.2, rotY: -0.25 } : { rotX: 0.3, rotY: -0.55 };
        collabNet.rotX = rotX;
        collabNet.rotY = rotY;
        collabNet.sway = true;
    }
    collabNet.intro = animate ? 0 : 1;

    renderCollabLegend();
    startCollabSim();
}

/**
 * Each publication as a list of the organisations its co-authors belong to.
 */
function collabOrganizationSets(nodes) {
    const nodeOf = new Map(nodes.map(node => [node.label, node.index]));
    const authors = collaborationsData.byAuthor || [];
    return collabNet.pubAuthorSets.map(set => [...new Set(
        set.map(i => nodeOf.get(collabAffiliation(authors[i]))).filter(i => i != null)
    )]);
}

/**
 * Links between collaborators (or organisations): every pair that appears on
 * the same publication, weighted by how many they share.
 */
function collabBuildLinks(nodes, sets) {
    const counts = new Map();
    for (const set of sets) {
        for (let i = 0; i < set.length; i++) {
            for (let j = i + 1; j < set.length; j++) {
                const a = Math.min(set[i], set[j]);
                const b = Math.max(set[i], set[j]);
                const key = a + ':' + b;
                counts.set(key, (counts.get(key) || 0) + 1);
            }
        }
    }
    const links = [];
    counts.forEach((count, key) => {
        const [ai, bi] = key.split(':').map(Number);
        const a = nodes[ai];
        const b = nodes[bi];
        if (!a || !b) return;
        a.neighbours.add(b);
        b.neighbours.add(a);
        links.push({ a, b, count });
    });
    return links;
}

/**
 * Radial ego layout. Collaborators are grouped by organisation into sectors of
 * one ring (largest organisation first, clockwise from the top) and sorted by
 * joint publications within each sector; tie strength shows in node size and
 * line weight. Each sector is marked by an arc just outside the ring, and the
 * labels run outward along each spoke beyond it, so they never collide
 * however many names there are. With only a few nodes, stronger ties are
 * pulled closer to the centre instead and labels sit beside the nodes.
 */
function collabLayoutRadial(animate) {
    const { nodes, width, height } = collabNet;
    const cx = width / 2;
    const cy = height / 2;
    const n = nodes.length;
    const rotated = n > 10;
    const maxNodeR = Math.max(...nodes.map(nd => nd.r), 0);
    const S = Math.min(width, height) / 2 - 12;
    const font = S < 220 ? 10 : 11.5;

    let labelMax, rOut, rIn, rArc, labelStart;
    if (rotated) {
        labelMax = Math.max(52, Math.min(128, S * 0.42));
        rOut = S - labelMax - 14 - maxNodeR;
        if (rOut < S * 0.4) {
            // Narrow screens: give the ring its room and shorten the labels.
            rOut = S * 0.4;
            labelMax = Math.max(40, S - rOut - 14 - maxNodeR);
        }
        rIn = rOut;
        rArc = rOut + maxNodeR + 5;
        labelStart = rArc + 6;
    } else {
        // Few nodes: horizontal labels beside each node, so the ring can use
        // more of the height and the labels spill into the spare width.
        labelMax = Math.max(80, Math.min(190, width / 2 - S * 0.62 - maxNodeR - 16));
        rOut = S * 0.62;
        rIn = S * 0.4;
        rArc = 0;
        labelStart = 0;
    }

    // Order: by organisation slot, then joint publications, then name.
    const order = nodes.slice().sort((a, b) =>
        (a.slot < 0 ? 999 : a.slot) - (b.slot < 0 ? 999 : b.slot) ||
        b.papers - a.papers ||
        a.label.localeCompare(b.label));

    const groupsInOrder = [];
    order.forEach(nd => {
        const last = groupsInOrder[groupsInOrder.length - 1];
        if (!last || last.group !== nd.group) {
            groupsInOrder.push({ group: nd.group, slot: nd.slot, members: [nd] });
        } else {
            last.members.push(nd);
        }
    });

    const gap = rotated && groupsInOrder.length > 1 ? 0.9 : 0;
    const units = n + gap * groupsInOrder.length;
    const unit = (Math.PI * 2) / Math.max(1, units);
    const maxPapers = collabNet.maxPapers || 1;
    const logMax = Math.log(Math.max(2, maxPapers));

    let cursor = gap / 2;
    const start = -Math.PI / 2;
    const groups = [];
    for (const g of groupsInOrder) {
        const a0 = start + cursor * unit;
        for (const nd of g.members) {
            const angle = start + (cursor + 0.5) * unit;
            const t = Math.log(Math.max(1, nd.papers)) / logMax;
            const radius = rOut - t * (rOut - rIn);
            nd.angle = angle;
            nd.tx = cx + Math.cos(angle) * radius;
            nd.ty = cy + Math.sin(angle) * radius;
            if (!animate) {
                nd.x = nd.tx;
                nd.y = nd.ty;
            } else {
                nd.x = cx;
                nd.y = cy;
            }
            cursor += 1;
        }
        groups.push({ name: g.group, slot: g.slot, a0, a1: start + cursor * unit });
        cursor += gap;
    }

    collabNet.groups = groups;
    collabNet.layout = { cx, cy, rArc, rRing: rOut, labelStart, labelMax, font, rotated };
}

/**
 * Pack an organisation's co-authors into a circle, most joint publications in
 * the middle. Returns the dots (relative to the circle's centre) and its radius.
 */
function collabPackMembers(authors, maxPapers, k) {
    const gap = 3 * k;
    const dots = [];
    authors.slice()
        .sort((a, b) => (b.papers || 0) - (a.papers || 0) || a.name.localeCompare(b.name))
        .forEach(author => {
            const r = (6 + 13 * Math.sqrt((author.papers || 1) / maxPapers)) * k;
            // Walk out along a spiral to the first free spot
            let dx = 0;
            let dy = 0;
            for (let t = 0; dots.some(d => Math.hypot(d.dx - dx, d.dy - dy) < d.r + r + gap); t++) {
                dx = Math.cos(t * 0.35) * t * 0.35 * k;
                dy = Math.sin(t * 0.35) * t * 0.35 * k;
            }
            dots.push({ name: author.name, papers: author.papers || 1, dx, dy, r });
        });
    if (!dots.length) return { dots, r: 16 * k };

    const mid = (min, max) => (Math.min(...dots.map(min)) + Math.max(...dots.map(max))) / 2;
    const mx = mid(d => d.dx - d.r, d => d.dx + d.r);
    const my = mid(d => d.dy - d.r, d => d.dy + d.r);
    dots.forEach(d => { d.dx -= mx; d.dy -= my; });
    return { dots, r: Math.max(...dots.map(d => Math.hypot(d.dx, d.dy) + d.r)) + 8 * k };
}

/**
 * Organisation layout: every organisation is a circle holding its co-authors.
 * The two with the most people sit either side of the centre and the rest fill
 * the places above and below, so the picture uses the width of the canvas.
 */
function collabLayoutClusters(animate) {
    const { nodes, width, height, ctx } = collabNet;
    const cx = width / 2;
    const cy = height / 2;
    const n = nodes.length;
    const narrow = width < 560;
    const k = Math.max(0.6, Math.min(1, width / 830, height / 620));
    const font = narrow ? 10.5 : 12.5;
    const authors = collaborationsData.byAuthor || [];
    const maxPapers = Math.max(1, ...authors.map(a => a.papers || 1));

    nodes.forEach(node => {
        const pack = collabPackMembers(authors.filter(a => collabAffiliation(a) === node.label), maxPapers, k);
        node.members = pack.dots;
        node.r = pack.r;
    });

    const bySize = nodes.slice().sort((a, b) => b.members.length - a.members.length || b.papers - a.papers);
    const opposite = Math.floor(n / 2);
    const slots = [];
    slots[0] = bySize[0];
    if (n > 1) slots[opposite] = bySize[1];
    let next = 2;
    for (let i = 0; i < n; i++) if (!slots[i]) slots[i] = bySize[next++];

    const labelMax = narrow ? width / 2 - 24 : 210;
    slots.forEach((node, i) => {
        const angle = (i / n) * Math.PI * 2;
        const cos = Math.cos(angle);
        const ry = height / 2 - node.r - 52;
        const rx = Math.min(width / 2 - node.r - (narrow ? 10 : 40), (height / 2 - 70) * 1.35);
        node.angle = angle;
        node.tx = cx + Math.sign(cos) * Math.pow(Math.abs(cos), 0.6) * rx;
        node.ty = cy + Math.sin(angle) * ry;
        node.x = animate ? cx : node.tx;
        node.y = animate ? cy : node.ty;
        node.labelAbove = Math.sin(angle) < -0.2;
        node.sub = `${node.papers} publication${node.papers === 1 ? '' : 's'}` +
            (narrow ? '' : ` · ${node.members.length} co-author${node.members.length === 1 ? '' : 's'}`);
        // Keep the label inside the canvas when its circle is near the edge
        ctx.font = `600 ${font}px Archivo, sans-serif`;
        const half = Math.min(labelMax, ctx.measureText(node.label).width) / 2 + 8;
        const right = node.ty > height - 130 ? width - 48 : width; // clear of the zoom buttons
        node.labelShift = Math.max(half, Math.min(right - half, node.tx)) - node.tx;
    });

    collabNet.groups = [];
    collabNet.layout = { cx, cy, font, labelMax, clusters: true };
}

/**
 * Render the colour key: organisations in the author view. The other views
 * label every node directly, so they need no key.
 */
function renderCollabLegend() {
    const legend = collabNet.legend;
    if (!legend) return;
    if (collabNet.mode !== 'author') {
        legend.innerHTML = '';
        legend.hidden = true;
        return;
    }
    const seen = new Map();
    (collaborationsData.byAuthor || []).forEach(author => {
        const org = collabAffiliation(author);
        if (org && !seen.has(org)) seen.set(org, collabNet.groupIndex[org]);
    });
    const items = Array.from(seen.entries()).sort((a, b) => a[1] - b[1]);
    legend.innerHTML = '<div class="legend-title">Affiliation</div>' + items
        .map(([org, slot]) => `<div class="legend-item"><span class="legend-dot" style="background:${collabColorVar(slot)}"></span>${escapeHtml(org)}</div>`)
        .join('');
    // Toggled with [hidden] rather than an inline display, so the stylesheet
    // can still hide the key on small screens.
    legend.hidden = !items.length;
}

/**
 * Headline figures above the graph.
 */
function renderCollabSummary() {
    const el = document.getElementById('collab-summary');
    const data = collaborationsData;
    if (!el || !data) return;
    const stats = [
        [(data.byAuthor || []).length, 'Co-authors'],
        [(data.byUniversity || []).length, 'Organizations'],
        [(data.byCountry || []).length, 'Countries'],
        [collabNet.coauthoredOutputs, 'Co-authored publications']
    ].filter(([value]) => value > 0);
    el.innerHTML = stats
        .map(([value, label]) => `<div class="collab-stat"><span class="collab-stat-value">${value}</span><span class="collab-stat-label">${label}</span></div>`)
        .join('');
}

/**
 * Ranked list beside the graph: one row per collaborator, organisation or
 * country, with a bar for joint publications. Rows and nodes highlight each
 * other on hover.
 */
function renderCollabPanel() {
    const panel = collabNet.panel;
    const data = collaborationsData;
    if (!panel || !data) return;

    const mode = collabNet.mode;
    const items = (mode === 'university' ? data.byUniversity
        : mode === 'country' ? data.byCountry
            : data.byAuthor) || [];
    const max = Math.max(1, ...items.map(item => item.papers || 0));
    const sorted = items
        .map((item, index) => ({ item, index }))
        .sort((a, b) => (b.item.papers || 0) - (a.item.papers || 0) ||
            String(a.item.name).localeCompare(String(b.item.name)));

    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const rows = sorted.map(({ item, index }) => {
        let slot;
        let meta;
        if (mode === 'country') {
            slot = collabNet.countryIndex[item.name];
            meta = item.authors ? plural(item.authors, 'co-author') : '';
        } else if (mode === 'university') {
            slot = collabNet.groupIndex[item.name];
            meta = [item.country, item.authors ? plural(item.authors, 'co-author') : '']
                .filter(Boolean).join(' · ');
        } else {
            const org = collabAffiliation(item);
            slot = collabNet.groupIndex[org];
            meta = [org, item.country].filter(Boolean).join(' · ');
        }
        const papers = item.papers || 0;
        const pct = Math.max(4, Math.round((papers / max) * 100));
        return `
            <li${mode === 'author' ? '' : ' class="collab-item"'}>
                <button type="button" class="collab-row" data-idx="${index}" style="--row-color:${collabColorVar(slot)}"
                    aria-label="${escapeHtml(item.name)}, ${plural(papers, 'joint publication')}">
                    <span class="collab-row-dot" aria-hidden="true"></span>
                    <span class="collab-row-text">
                        <span class="collab-row-name">${escapeHtml(item.name)}</span>
                        ${meta ? `<span class="collab-row-meta">${escapeHtml(meta)}</span>` : ''}
                    </span>
                    <span class="collab-row-count" aria-hidden="true">${papers}</span>
                    <span class="collab-row-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
                </button>
                ${collabRowDetail(mode, item)}
            </li>`;
    }).join('');

    const title = mode === 'university' ? 'Organizations' : mode === 'country' ? 'Countries' : 'Co-authors';
    panel.innerHTML = `
        <div class="collab-panel-head">
            <h3>${title}</h3>
            <span>Joint publications</span>
        </div>
        <ol class="collab-list">${rows}</ol>`;

    const note = document.getElementById('collab-note');
    if (note) note.textContent = `Based on the co-authored publications listed on this site. ${(collabNet.dim === '3d' && COLLAB_NOTES[mode + '3d']) || COLLAB_NOTES[mode]}`;
}

const COLLAB_NOTES = {
    author: 'Line weight shows the number of joint publications; the curves inside the ring connect co-authors who have also published with each other.',
    author3d: 'Each patch is an organization. Line weight shows the number of joint publications; the lines over the sphere connect co-authors who have also published with each other.',
    university: 'Each dot is a co-author, sized by joint publications. Line weight shows the number of joint publications; dotted lines connect organizations that appear on the same publication.',
    country: 'Line weight and shading show the number of joint publications. A publication with co-authors from several countries counts once for each.'
};

/**
 * What a panel row stands for: the people of an organisation, or the
 * organisations of a country.
 */
function collabRowDetail(mode, item) {
    const byPapers = (a, b) => (b.papers || 0) - (a.papers || 0) || a.name.localeCompare(b.name);
    if (mode === 'university') {
        const people = (collaborationsData.byAuthor || [])
            .filter(author => collabAffiliation(author) === item.name).sort(byPapers);
        return people.length
            ? `<p class="collab-row-detail">${people.map(a => escapeHtml(a.name)).join(', ')}</p>` : '';
    }
    if (mode === 'country') {
        const orgs = (collaborationsData.byUniversity || [])
            .filter(org => org.country === item.name).sort(byPapers);
        return orgs.length
            ? `<ul class="collab-row-detail">${orgs.map(o =>
                `<li><span>${escapeHtml(o.name)}</span><span>${o.papers || 0}</span></li>`).join('')}</ul>` : '';
    }
    return '';
}

/**
 * Mark the panel row for a node (or clear with -1).
 */
function collabMarkRow(index) {
    const panel = collabNet.panel;
    if (!panel) return;
    panel.querySelectorAll('.collab-row.is-active').forEach(row => row.classList.remove('is-active'));
    if (index == null || index < 0) return;
    const row = panel.querySelector(`.collab-row[data-idx="${index}"]`);
    if (row) row.classList.add('is-active');
}

/**
 * Hovering or focusing a panel row highlights its node (or map marker).
 */
function bindCollabPanelEvents() {
    const panel = collabNet.panel;
    if (!panel) return;

    const activate = (row) => {
        const index = Number(row.dataset.idx);
        collabMarkRow(index);
        if (collabIsMap()) {
            collabMarkCountry(index);
            return;
        }
        const node = collabNet.nodes[index];
        if (!node) return;
        collabNet.hovered = node;
        collabNet.hoveredMember = null;
        if (collabNet.is3D) {
            // Turn toward it, but keep the centre (or the other countries) in view
            const [rotX, rotY] = collabFacing([node.tmx, node.tmy, node.tmz]);
            if (collabNet.mode === 'country') {
                const from = collabNet.globeFacing;
                const dy = rotY - from.rotY;
                collabNet.turnTo = [
                    from.rotX + (rotX - from.rotX) * 0.4,
                    from.rotY + Math.atan2(Math.sin(dy), Math.cos(dy)) * 0.4
                ];
            } else {
                collabNet.turnTo = [rotX + 0.3, rotY + 0.45];
            }
            collabNet.panelNode = node;
        }
        if (collabNet.mode !== 'country') collabComputeScreen();
        showCollabTooltip(node, node.sx, node.sy - node.sr);
        ensureCollabRunning();
    };

    const clear = () => {
        collabMarkRow(-1);
        if (collabIsMap()) {
            collabMarkCountry(-1);
            return;
        }
        collabNet.hovered = null;
        collabNet.panelNode = null;
        collabNet.turnTo = null;
        hideCollabTooltip();
        ensureCollabRunning();
    };

    panel.addEventListener('mouseover', (e) => {
        const row = e.target.closest('.collab-row');
        if (row) activate(row);
    });
    panel.addEventListener('mouseleave', clear);
    panel.addEventListener('focusin', (e) => {
        const row = e.target.closest('.collab-row');
        if (row) activate(row);
    });
    panel.addEventListener('focusout', (e) => {
        if (!panel.contains(e.relatedTarget)) clear();
    });
}

/**
 * Begin / re-heat the layout (resets layout energy).
 */
function startCollabSim() {
    collabNet.alpha = 1;
    ensureCollabRunning();
}

/**
 * Resume the render loop without re-heating the layout (e.g. hover, orbit).
 */
function ensureCollabRunning() {
    if (!collabNet.running && collabNet.visible && !collabIsMap()) {
        collabNet.running = true;
        collabNet.rafId = requestAnimationFrame(collabTick);
    }
}

/**
 * Main animation tick: advance the layout (while warm), spin (3D) and draw.
 */
function collabTick() {
    if (!collabNet.visible || collabIsMap()) {
        collabNet.running = false;
        return;
    }

    const warm = collabNet.alpha > 0.01;
    if (warm) stepCollabPhysics();
    if (collabNet.intro < 1) collabNet.intro = Math.min(1, collabNet.intro + 0.028);

    if (collabNet.is3D) collabTurn();
    drawCollab();
    if (collabNet.panelNode && collabNet.is3D) collabMoveTooltip(collabNet.panelNode);

    const moving = collabNet.is3D && !collabNet.reducedMotion;
    if (warm || moving || collabNet.intro < 1 || collabNet.hovered || collabNet.action !== 'none') {
        collabNet.rafId = requestAnimationFrame(collabTick);
    } else {
        collabNet.running = false;
    }
}

/**
 * Turn the 3D view: toward a node picked from the list, otherwise a slow spin
 * (the globe rocks around the collaborating countries instead). Holds still
 * while the pointer is on something or dragging.
 */
function collabTurn() {
    const still = collabNet.reducedMotion;
    const isGlobe = collabNet.mode === 'country';
    if (!still) collabNet.clock += 1 / 60;
    if (collabNet.action !== 'none') return;
    const ease = (rotX, rotY, amount) => {
        const dy = rotY - collabNet.rotY;
        collabNet.rotY += Math.atan2(Math.sin(dy), Math.cos(dy)) * amount;
        collabNet.rotX += (rotX - collabNet.rotX) * amount;
    };
    if (collabNet.turnTo) {
        ease(...collabNet.turnTo, still ? 1 : 0.1);
    } else if (still || collabNet.hovered) {
        return;
    } else if (!isGlobe) {
        collabNet.rotY += collabNet.autoSpin;
    } else if (collabNet.sway) {
        const { rotX, rotY } = collabNet.globeFacing;
        ease(rotX, rotY + 0.3 * Math.sin(collabNet.clock * 0.35), 0.04);
    }
}

/**
 * One layout step. In 2D every node eases toward its place on the ring (and
 * springs back there after being dragged); in 3D, toward its place in space.
 */
function stepCollabPhysics() {
    if (collabNet.is3D) {
        const amount = collabNet.alpha > 0.02 ? 0.1 : 1;
        for (const node of collabNet.nodes) {
            node.mx += (node.tmx - node.mx) * amount;
            node.my += (node.tmy - node.my) * amount;
            node.mz += (node.tmz - node.mz) * amount;
        }
        collabNet.alpha *= 0.95;
        return;
    }

    for (const node of collabNet.nodes) {
        if (node.fixed) continue;
        node.x += (node.tx - node.x) * 0.14;
        node.y += (node.ty - node.y) * 0.14;
    }
    collabNet.alpha *= 0.94;
    if (collabNet.alpha <= 0.01) {
        for (const node of collabNet.nodes) {
            if (node.fixed) continue;
            node.x = node.tx;
            node.y = node.ty;
        }
    }
}

/**
 * Project a model-space point (x,y,z) to screen space using the current
 * rotation and a simple perspective camera.
 */
function collabProject(x, y, z) {
    const cosY = Math.cos(collabNet.rotY), sinY = Math.sin(collabNet.rotY);
    const cosX = Math.cos(collabNet.rotX), sinX = Math.sin(collabNet.rotX);
    // Yaw (around Y), then pitch (around X)
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const focal = collabNet.focal;
    const scale = focal / (focal + z2);
    return {
        x: collabNet.width / 2 + x1 * scale,
        y: collabNet.height / 2 + y2 * scale,
        scale,
        depth: z2
    };
}

/**
 * Apply the shared camera (zoom about the canvas centre + pan) to a point.
 */
function collabApplyCamera(px, py) {
    const cx = collabNet.width / 2, cy = collabNet.height / 2;
    return {
        x: (px - cx) * collabNet.zoom + cx + collabNet.panX,
        y: (py - cy) * collabNet.zoom + cy + collabNet.panY
    };
}

/**
 * Inverse of collabApplyCamera: screen point -> pre-camera (world) point.
 */
function collabScreenToWorld(sx, sy) {
    const cx = collabNet.width / 2, cy = collabNet.height / 2;
    return {
        x: (sx - collabNet.panX - cx) / collabNet.zoom + cx,
        y: (sy - collabNet.panY - cy) / collabNet.zoom + cy
    };
}

/**
 * Compute final screen coords (sx, sy, sr, depth) for every node + the centre,
 * handling the 2D and 3D (projected) cases plus the camera.
 */
function collabComputeScreen() {
    const { center, nodes } = collabNet;
    if (!center) return;
    const is3D = collabNet.is3D;
    const z = collabNet.zoom;

    const place = (node, pre) => {
        const s = collabApplyCamera(pre.x, pre.y);
        node.sx = s.x;
        node.sy = s.y;
        node.scale = pre.scale;
        node.depth = pre.depth;
        node.sr = node.r * pre.scale * z;
    };

    const cPre = is3D
        ? collabProject(center.mx, center.my, center.mz)
        : { x: collabNet.width / 2, y: collabNet.height / 2, scale: 1, depth: 0 };
    place(center, cPre);

    for (const node of nodes) {
        const pre = is3D
            ? collabProject(node.mx, node.my, node.mz)
            : { x: node.x, y: node.y, scale: 1, depth: 0 };
        place(node, pre);
    }
}

function collabEase(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Draw the graph. Layers, back to front: organisation arcs, co-author links,
 * links to the centre, nodes, labels, and the hovered link's count.
 * Hovering a collaborator isolates them, their link to the centre and their
 * own co-authors; everything else fades back.
 */
function drawCollab() {
    const { ctx, width, height, center, nodes, hovered } = collabNet;
    if (!ctx || !center) return;
    if (collabNet.is3D) {
        drawCollab3D();
        return;
    }

    collabComputeScreen();
    ctx.clearRect(0, 0, width, height);

    const theme = collabReadPalette();
    const z = collabNet.zoom;
    const zs = Math.max(0.6, Math.min(1.6, z));
    const maxPapers = collabNet.maxPapers || 1;
    const layout = collabNet.layout || {};
    const intro = collabEase(collabNet.intro);
    const labelIntro = collabEase(Math.max(0, (collabNet.intro - 0.45) / 0.55));
    const focus = hovered && !hovered.isCenter ? hovered : null;
    const related = (node) => !focus || node === focus || focus.neighbours.has(node);
    const colorOf = (node) => collabSlotColor(theme, node.slot);

    ctx.lineCap = 'round';

    // 1. Organisation arcs around the outside of the ring
    if (layout.rotated && collabNet.groups.length > 1) {
        const c = collabApplyCamera(layout.cx, layout.cy);
        const pad = 0.012;
        for (const g of collabNet.groups) {
            const dim = focus && focus.slot !== g.slot;
            ctx.beginPath();
            ctx.arc(c.x, c.y, layout.rArc * z, g.a0 + pad, Math.max(g.a0 + pad, g.a1 - pad));
            ctx.strokeStyle = collabSlotColor(theme, g.slot);
            ctx.globalAlpha = (dim ? 0.25 : 0.85) * labelIntro;
            ctx.lineWidth = 3 * zs;
            ctx.lineCap = 'butt';
            ctx.stroke();
        }
        ctx.lineCap = 'round';
    }

    // 2. Co-author to co-author links, bowed toward the centre so they bundle
    for (const link of collabNet.links) {
        const { a, b } = link;
        const on = focus && (a === focus || b === focus);
        const clusters = layout.clusters;
        const alpha = focus ? (on ? 0.7 : 0.04) : (clusters ? 0.6 : 0.2);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        const mx = (a.sx + b.sx) / 2;
        const my = (a.sy + b.sy) / 2;
        const bow = clusters ? 0.12 : 0.6;
        const qx = mx + (center.sx - mx) * bow;
        const qy = my + (center.sy - my) * bow;
        ctx.quadraticCurveTo(qx, qy, b.sx, b.sy);
        ctx.strokeStyle = on ? colorOf(focus) : theme.muted;
        ctx.globalAlpha = alpha * intro;
        ctx.lineWidth = ((clusters ? 1 : 0.6) + 0.45 * Math.min(link.count, 6)) * zs;
        if (clusters) ctx.setLineDash([1, 6 * zs]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // 3. Links to the centre, weighted by joint publications
    for (const node of nodes) {
        const w = (0.8 + 3.6 * Math.sqrt(node.papers / maxPapers)) * zs;
        const alpha = focus ? (node === focus ? 0.9 : 0.06) : 0.42;
        ctx.beginPath();
        ctx.moveTo(center.sx, center.sy);
        ctx.lineTo(node.sx, node.sy);
        ctx.strokeStyle = colorOf(node);
        ctx.globalAlpha = alpha * intro;
        ctx.lineWidth = w;
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 4. Nodes
    for (const node of nodes.concat([center])) {
        const alpha = node.isCenter || related(node) ? 1 : 0.22;
        collabDrawNode(ctx, node, theme, alpha, node.isCenter ? theme.ink : colorOf(node));
    }

    // 5. Labels on top, each with a halo so it stays legible over the lines
    for (const node of nodes) {
        const strong = focus && (node === focus || focus.neighbours.has(node));
        const alpha = (related(node) ? 1 : 0.2) * labelIntro;
        collabDrawLabel(ctx, node, theme, alpha, strong || node === hovered);
    }
    collabDrawCenterLabel(ctx, center, theme, labelIntro);

    // 6. Joint-publication count on the hovered link
    if (focus) {
        const mx = center.sx + (focus.sx - center.sx) * 0.5;
        const my = center.sy + (focus.sy - center.sy) * 0.5;
        collabDrawEdgeLabel(ctx, String(focus.papers), mx, my, colorOf(focus), zs, 1);
    }
    ctx.globalAlpha = 1;
}

/**
 * Draw a single node: a flat disc with a surface-coloured rim. The centre
 * node carries the researcher's initials.
 */
function collabDrawNode(ctx, node, theme, alpha, color) {
    const r = Math.max(2, node.sr || node.r);
    const isHovered = collabNet.hovered === node;

    if (node.members) {
        collabDrawCluster(ctx, node, theme, alpha, color, isHovered);
        return;
    }

    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(node.sx, node.sy, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = node.isCenter ? 3 : 1.5;
    ctx.strokeStyle = theme.bg;
    ctx.stroke();

    if (isHovered) {
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, r + 4, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = color;
        ctx.stroke();
    }

    if (node.isCenter) {
        const words = String(node.label).split(/\s+/).filter(Boolean);
        const initials = words.length > 1
            ? words[0][0] + words[words.length - 1][0]
            : (words[0] || '').slice(0, 2);
        ctx.fillStyle = theme.bg;
        ctx.font = `600 ${(r * 0.72).toFixed(1)}px Archivo, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initials, node.sx, node.sy + r * 0.04);
    }
    ctx.globalAlpha = 1;
}

/**
 * Draw an organisation: a tinted circle with a dot for each co-author.
 */
function collabDrawCluster(ctx, node, theme, alpha, color, isHovered) {
    const z = collabNet.zoom;
    const disc = (x, y, r) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
    };
    // Opaque base first, so the lines behind stop at the edge
    disc(node.sx, node.sy, node.sr);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha * (isHovered ? 0.2 : 0.12);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.fillStyle = color;
    for (const dot of node.members) {
        disc(node.sx + dot.dx * z, node.sy + dot.dy * z, dot.r * z);
        ctx.fill();
        if (isHovered && dot === collabNet.hoveredMember) {
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = theme.text;
            ctx.stroke();
        }
    }
    ctx.globalAlpha = 1;
}

/**
 * The co-author dot under a point inside an organisation's circle.
 */
function collabMemberAt(node, x, y) {
    if (!node || !node.members) return null;
    if (collabNet.is3D) {
        return node.members.slice().sort((a, b) => a.depth - b.depth)
            .find(d => Math.hypot(x - d.sx, y - d.sy) <= d.sr + 1.5) || null;
    }
    const z = collabNet.zoom;
    return node.members.find(d =>
        Math.hypot(x - node.sx - d.dx * z, y - node.sy - d.dy * z) <= d.r * z + 1.5) || null;
}

/**
 * Draw a collaborator's name: along its spoke in the ring layout, or beside
 * the node when there are only a few.
 */
function collabDrawLabel(ctx, node, theme, alpha, strong) {
    if (alpha <= 0.01) return;
    const layout = collabNet.layout || {};
    const z = collabNet.zoom;
    const zs = Math.max(0.85, Math.min(1.35, z));
    const fs = (layout.font || 11.5) * zs;
    const maxW = (layout.labelMax || 128) * zs;

    ctx.globalAlpha = alpha;
    ctx.font = `${strong ? 600 : 500} ${fs.toFixed(1)}px Archivo, sans-serif`;
    const text = collabTruncate(ctx, node.label, maxW);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = theme.bg;
    ctx.fillStyle = strong ? theme.text : theme.sub;

    if (layout.rotated) {
        const flip = Math.cos(node.angle) < 0;
        // Start past the organisation arc; a node dragged off the ring keeps
        // its label just outside the disc instead.
        const settled = !node.fixed && Math.abs(node.x - node.tx) + Math.abs(node.y - node.ty) < 2;
        const gap = settled ? (layout.labelStart - layout.rRing) * z : node.sr + 5;
        const off = gap * (flip ? -1 : 1);
        ctx.save();
        ctx.translate(node.sx, node.sy);
        ctx.rotate(flip ? node.angle + Math.PI : node.angle);
        ctx.textAlign = flip ? 'right' : 'left';
        ctx.textBaseline = 'middle';
        ctx.strokeText(text, off, 0);
        ctx.fillText(text, off, 0);
        ctx.restore();
    } else if (layout.clusters) {
        // Name and figures above or below the circle
        const x = node.sx + node.labelShift;
        const lineH = fs * 1.3;
        const y = node.labelAbove ? node.sy - node.sr - 6 - lineH * 2 : node.sy + node.sr + 7;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = `600 ${fs.toFixed(1)}px Archivo, sans-serif`;
        ctx.fillStyle = theme.text;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
        ctx.font = `500 ${(fs * 0.9).toFixed(1)}px Archivo, sans-serif`;
        ctx.fillStyle = theme.sub;
        ctx.strokeText(node.sub, x, y + lineH);
        ctx.fillText(node.sub, x, y + lineH);
    } else {
        const right = node.sx >= collabNet.center.sx - 1;
        const x = node.sx + (node.sr + 8) * (right ? 1 : -1);
        ctx.textAlign = right ? 'left' : 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.strokeText(text, x, node.sy - 1);
        ctx.fillText(text, x, node.sy - 1);
        // Second line: the tie strength, in the node's colour
        const sub = `${node.papers} joint publication${node.papers === 1 ? '' : 's'}`;
        ctx.font = `500 ${(fs * 0.88).toFixed(1)}px Archivo, sans-serif`;
        ctx.textBaseline = 'top';
        ctx.fillStyle = theme.muted;
        ctx.strokeText(sub, x, node.sy + 3);
        ctx.fillText(sub, x, node.sy + 3);
    }
    ctx.globalAlpha = 1;
}

function collabDrawCenterLabel(ctx, center, theme, alpha) {
    const zs = Math.max(0.85, Math.min(1.35, collabNet.zoom * (collabNet.is3D ? center.scale : 1)));
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${(12.5 * zs).toFixed(1)}px Archivo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.bg;
    ctx.fillStyle = theme.text;
    const y = center.sy + center.sr + 6;
    ctx.strokeText(center.label, center.sx, y);
    ctx.fillText(center.label, center.sx, y);
    ctx.globalAlpha = 1;
}

/**
 * Draw an edge weight pill (the joint-paper count).
 */
function collabDrawEdgeLabel(ctx, label, mx, my, color, scale, alpha) {
    const fs = Math.max(9, 11 * scale);
    ctx.font = '700 ' + fs.toFixed(1) + 'px Archivo, sans-serif';
    const tw = ctx.measureText(label).width;
    const padX = 7 * scale, h = 19 * scale;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.roundRect(mx - tw / 2 - padX, my - h / 2, tw + padX * 2, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, my + 0.5);
    ctx.globalAlpha = 1;
}

// --------------------------------------------------------------------------
// 3D views: co-authors on a sphere, organisations as glass spheres, countries
// on a globe
// --------------------------------------------------------------------------

/**
 * Spread caps of the given angular radii over a sphere without overlaps. The
 * first two (the largest) start `apart` radians from each other, either side of
 * the front. Returns unit vectors.
 */
function collabSpreadCaps(radii, apart) {
    const n = radii.length;
    const dirs = radii.map((_, i) => {
        if (i < 2) return [(i === 0 ? 1 : -1) * Math.sin(apart / 2), 0, -Math.cos(apart / 2)];
        const a = ((i - 2) / Math.max(1, n - 2)) * Math.PI * 2 + 0.6;
        return [0, Math.sin(a), -Math.cos(a)];
    });
    const unit = v => {
        const len = Math.hypot(...v) || 1;
        return v.map(c => c / len);
    };
    for (let step = 0; step < 300; step++) {
        let moved = false;
        for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
                const a = dirs[i];
                const b = dirs[j];
                const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
                const lack = radii[i] + radii[j] + 0.07 - angle;
                if (lack <= 0.001) continue;
                moved = true;
                // The larger cap gives way less
                const share = radii[j] / (radii[i] + radii[j]);
                const push = lack * 0.6;
                dirs[i] = unit(a.map((c, k) => c - (b[k] - c) * push * share));
                dirs[j] = unit(b.map((c, k) => c + (c - a[k]) * push * (1 - share)));
            }
        }
        if (!moved) break;
    }
    return dirs;
}

/**
 * Two unit vectors at right angles to a direction and to each other.
 */
function collabTangents([x, y, z]) {
    const ref = Math.abs(y) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let u = [y * ref[2] - z * ref[1], z * ref[0] - x * ref[2], x * ref[1] - y * ref[0]];
    const len = Math.hypot(...u) || 1;
    u = u.map(c => c / len);
    return [u, [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]]];
}

/**
 * The point `rho` away from a direction, at bearing `theta` around it.
 */
function collabOffAxis(dir, [u, v], rho, theta) {
    const c = Math.cos(rho);
    const s = Math.sin(rho);
    return dir.map((d, k) => d * c + (u[k] * Math.cos(theta) + v[k] * Math.sin(theta)) * s);
}

/**
 * 3D places for the co-author and organisation views. Co-authors sit on one
 * sphere, each organisation on its own patch with the strongest ties in the
 * middle. Organisations are spheres of their own, holding their co-authors.
 */
function collabLayout3D(animate) {
    const { nodes, width, height } = collabNet;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const R = Math.max(90, Math.min(width / 2 - 30, height / 2 - 62));
    const put = (node, dir, dist) => {
        [node.tmx, node.tmy, node.tmz] = dir.map(c => c * dist);
        const from = animate ? 0.3 : 1;
        node.mx = node.tmx * from;
        node.my = node.tmy * from;
        node.mz = node.tmz * from;
    };
    collabNet.radius = R;
    collabNet.focal = R * 3.6;
    collabNet.caps = [];

    if (collabNet.mode === 'author') {
        const groups = new Map();
        nodes.forEach(node => {
            if (!groups.has(node.group)) groups.set(node.group, []);
            groups.get(node.group).push(node);
        });
        const list = [...groups.values()].sort((a, b) => b.length - a.length || a[0].slot - b[0].slot);
        const total = list.reduce((sum, g) => sum + g.length + 0.6, 0);
        const radii = list.map(g => Math.acos(1 - 1.04 * (g.length + 0.6) / total));
        const dirs = collabSpreadCaps(radii, radii[0] + (radii[1] || 0) + 0.07);
        list.forEach((members, i) => {
            const axes = collabTangents(dirs[i]);
            members.sort((a, b) => b.papers - a.papers || a.label.localeCompare(b.label));
            members.forEach((node, j) => {
                const rho = members.length === 1 ? 0
                    : members.length === 2 ? radii[i] * 0.5
                        : radii[i] * 0.86 * Math.sqrt((j + 0.15) / (members.length - 0.85));
                const theta = members.length === 2 ? j * Math.PI : j * golden;
                put(node, collabOffAxis(dirs[i], axes, rho, theta), R);
            });
            collabNet.caps.push({ slot: members[0].slot, dir: dirs[i], axes, radius: radii[i] });
        });
        return;
    }

    const k = Math.max(0.5, Math.min(1, R / 266));
    const authors = collaborationsData.byAuthor || [];
    const maxPapers = Math.max(1, ...authors.map(a => a.papers || 1));
    const order = nodes.slice();
    order.forEach(node => {
        const people = authors.filter(a => collabAffiliation(a) === node.label)
            .sort((a, b) => (b.papers || 0) - (a.papers || 0) || a.name.localeCompare(b.name));
        const m = people.length;
        node.r = 27 * Math.cbrt(Math.max(1, m)) * k;
        node.sub = `${node.papers} publication${node.papers === 1 ? '' : 's'}`;
        // Strongest tie in the middle, the rest on a shell around it
        node.members = people.map((a, j) => {
            const shell = m > 4 ? m - 1 : m;
            const s = m > 4 ? j - 1 : j;
            const inMiddle = m === 1 || s < 0;
            const y = inMiddle ? 0 : 1 - (2 * (s + 0.5)) / shell;
            const ring = inMiddle ? 0 : Math.sqrt(1 - y * y);
            const dist = inMiddle ? 0 : node.r * (m > 4 ? 0.66 : 0.45);
            return {
                name: a.name,
                papers: a.papers || 1,
                r: (4 + 8 * Math.sqrt((a.papers || 1) / maxPapers)) * k,
                mx: Math.cos(s * golden) * ring * dist,
                my: y * dist,
                mz: Math.sin(s * golden) * ring * dist
            };
        });
    });
    order.sort((a, b) => b.r - a.r || b.papers - a.papers);
    const orbit = R - order[0].r * 0.8;
    const dirs = collabSpreadCaps(order.map(node => Math.asin(Math.min(0.9, (node.r + 14 * k) / orbit))), Math.PI);
    order.forEach((node, i) => put(node, dirs[i], orbit));
}

/**
 * Meridians and parallels of a unit sphere, as lists of points.
 */
function collabGraticule() {
    if (collabNet.graticule) return collabNet.graticule;
    const lines = [];
    for (let lng = -180; lng < 180; lng += 30) {
        const line = [];
        for (let lat = -90; lat <= 90; lat += 6) line.push(collabGlobeVector(lat, lng));
        lines.push(line);
    }
    for (let lat = -60; lat <= 60; lat += 30) {
        const line = [];
        for (let lng = -180; lng <= 180; lng += 6) line.push(collabGlobeVector(lat, lng));
        lines.push(line);
    }
    collabNet.graticule = lines;
    return lines;
}

/**
 * Stroke a line of { x, y, depth } points: the near side at one opacity, the
 * far side at another.
 */
function collabStrokeSplit(ctx, points, nearAlpha, farAlpha) {
    [[true, nearAlpha], [false, farAlpha]].forEach(([near, alpha]) => {
        if (alpha <= 0) return;
        ctx.beginPath();
        for (let i = 1; i < points.length; i++) {
            if ((points[i - 1].depth + points[i].depth < 0) !== near) continue;
            ctx.moveTo(points[i - 1].x, points[i - 1].y);
            ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.globalAlpha = alpha;
        ctx.stroke();
    });
}

/**
 * A `#rrggbb` palette colour with an opacity, for gradients.
 */
function collabTint(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * A shaded ball, lit from the upper left.
 */
function collabDrawBall(ctx, x, y, r, color, alpha, theme) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fill();
    const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    shade.addColorStop(0.45, 'rgba(255, 255, 255, 0.06)');
    shade.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.26)');
    ctx.fillStyle = shade;
    ctx.fill();
    ctx.globalAlpha = 1;
}

/**
 * Draw the 3D co-author or organisation view, far to near.
 */
function drawCollab3D() {
    const { ctx, width, height, center, nodes, hovered, radius: R, zoom: z } = collabNet;
    const theme = collabReadPalette();
    ctx.clearRect(0, 0, width, height);
    if (collabNet.mode === 'country') {
        drawCollabGlobe(theme);
        return;
    }
    collabComputeScreen();

    const isAuthor = collabNet.mode === 'author';
    const zs = Math.max(0.6, Math.min(1.6, z));
    const intro = collabEase(collabNet.intro);
    const labelIntro = collabEase(Math.max(0, (collabNet.intro - 0.45) / 0.55));
    const maxPapers = collabNet.maxPapers || 1;
    const focus = hovered && !hovered.isCenter ? hovered : null;
    const related = node => !focus || node === focus || focus.neighbours.has(node);
    const far = depth => Math.max(0, Math.min(1, (depth + R) / (2 * R)));
    const fade = depth => 1 - 0.62 * far(depth) ** 2;
    const colorOf = node => collabSlotColor(theme, node.slot);
    const at = (x, y, zz) => {
        const p = collabProject(x, y, zz);
        const s = collabApplyCamera(p.x, p.y);
        return { x: s.x, y: s.y, depth: p.depth };
    };

    // The sphere everything sits on
    const edge = R * z * collabNet.focal / Math.sqrt(collabNet.focal ** 2 - R * R);
    const body = ctx.createRadialGradient(center.sx - edge * 0.3, center.sy - edge * 0.35, edge * 0.1, center.sx, center.sy, edge);
    body.addColorStop(0, collabTint(theme.muted, 0));
    body.addColorStop(1, collabTint(theme.muted, 0.13));
    ctx.beginPath();
    ctx.arc(center.sx, center.sy, edge, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = theme.muted;
    ctx.lineWidth = 1;
    collabGraticule().forEach(line => {
        collabStrokeSplit(ctx, line.map(([x, y, zz]) => at(x * R, y * R, zz * R)), 0.16, 0.06);
    });

    // Organisation patches on the co-author sphere
    collabNet.caps.forEach(cap => {
        const color = collabSlotColor(theme, cap.slot);
        const dim = focus && focus.slot !== cap.slot ? 0.35 : 1;
        const rim = [];
        for (let i = 0; i <= 60; i++) {
            const [x, y, zz] = collabOffAxis(cap.dir, cap.axes, cap.radius, (i / 60) * Math.PI * 2);
            rim.push(at(x * R, y * R, zz * R));
        }
        ctx.beginPath();
        rim.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.fillStyle = color;
        ctx.globalAlpha = (0.14 - 0.1 * far(at(...cap.dir.map(c => c * R)).depth)) * dim * intro;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 * zs;
        collabStrokeSplit(ctx, rim, 0.8 * dim * intro, 0.2 * dim * intro);
    });

    const items = [];
    ctx.lineCap = 'round';

    collabNet.links.forEach(link => {
        const { a, b } = link;
        const on = focus && (a === focus || b === focus);
        const depth = (a.depth + b.depth) / 2;
        items.push({
            depth: depth + 1,
            draw() {
                ctx.strokeStyle = on ? colorOf(focus) : theme.muted;
                ctx.lineWidth = (0.7 + 0.4 * Math.min(link.count, 6)) * zs * (isAuthor ? 1 : 1.5);
                const alpha = (focus ? (on ? 0.85 : 0.05) : (isAuthor ? 0.34 : 0.7)) * intro;
                if (!isAuthor) {
                    ctx.setLineDash([1, 6 * zs]);
                    ctx.globalAlpha = alpha * fade(depth);
                    ctx.beginPath();
                    ctx.moveTo(a.sx, a.sy);
                    ctx.lineTo(b.sx, b.sy);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    return;
                }
                // Over the surface of the sphere rather than through it
                const points = [];
                for (let i = 0; i <= 10; i++) {
                    const t = i / 10;
                    const p = [a.mx + (b.mx - a.mx) * t, a.my + (b.my - a.my) * t, a.mz + (b.mz - a.mz) * t];
                    const reach = Math.hypot(a.mx, a.my, a.mz) / (Math.hypot(...p) || 1);
                    points.push(at(...p.map(c => c * reach)));
                }
                collabStrokeSplit(ctx, points, alpha, alpha * 0.25);
            }
        });
    });

    nodes.forEach(node => {
        const alpha = focus ? (node === focus ? 0.95 : 0.06) : 0.5 * fade(node.depth);
        items.push({
            depth: Math.max(1, node.depth / 2), // never across the centre
            draw() {
                ctx.strokeStyle = colorOf(node);
                ctx.globalAlpha = alpha * intro;
                ctx.lineWidth = (1 + 3.8 * Math.sqrt(node.papers / maxPapers)) * zs * node.scale;
                ctx.beginPath();
                ctx.moveTo(center.sx, center.sy);
                ctx.lineTo(node.sx, node.sy);
                ctx.stroke();
            }
        });
        items.push({
            depth: node.depth,
            draw() {
                const shown = fade(node.depth) * (related(node) ? 1 : 0.25);
                if (node.members) {
                    collabDrawGlass(ctx, node, theme, shown, colorOf(node), at);
                    return;
                }
                collabDrawBall(ctx, node.sx, node.sy, Math.max(2, node.sr), colorOf(node), shown, theme);
                if (node === hovered) {
                    ctx.beginPath();
                    ctx.arc(node.sx, node.sy, node.sr + 4, 0, Math.PI * 2);
                    ctx.strokeStyle = colorOf(node);
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            }
        });
    });

    items.push({
        depth: 0,
        draw() {
            collabDrawNode(ctx, center, theme, 1, theme.ink);
            collabDrawCenterLabel(ctx, center, theme, labelIntro * (focus ? 0.4 : 1));
        }
    });

    items.sort((a, b) => b.depth - a.depth).forEach(item => item.draw());
    collabDrawLabels3D(ctx, theme, far, related, labelIntro);
}

/**
 * An organisation in 3D: a glass sphere with its co-authors inside.
 */
function collabDrawGlass(ctx, node, theme, alpha, color, at) {
    const { sx: x, sy: y, sr: r } = node;
    const isHovered = collabNet.hovered === node;
    const disc = () => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
    };
    disc();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.globalAlpha = alpha;
    const glass = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    glass.addColorStop(0, collabTint(color, 0.08));
    glass.addColorStop(0.75, collabTint(color, 0.16));
    glass.addColorStop(1, collabTint(color, isHovered ? 0.6 : 0.42));
    ctx.fillStyle = glass;
    ctx.fill();

    node.members.forEach(dot => {
        const p = at(node.mx + dot.mx, node.my + dot.my, node.mz + dot.mz);
        dot.sx = p.x;
        dot.sy = p.y;
        dot.sr = dot.r * node.scale * collabNet.zoom;
        dot.depth = p.depth;
    });
    node.members.slice().sort((a, b) => b.depth - a.depth).forEach(dot => {
        collabDrawBall(ctx, dot.sx, dot.sy, dot.sr, color, alpha, theme);
        if (isHovered && dot === collabNet.hoveredMember) {
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = theme.text;
            ctx.stroke();
        }
    });

    // Reflection and rim over the top
    disc();
    const shine = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x - r * 0.4, y - r * 0.5, r * 0.7);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
    shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = shine;
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.globalAlpha = 1;
}

/**
 * The corners of the canvas covered by the colour key and the zoom buttons.
 */
function collabKeepOut() {
    if (!collabNet.keepOut) {
        collabNet.keepOut = [collabNet.legend, document.getElementById('collab-controls')]
            .filter(el => el && el.offsetWidth)
            .map(el => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }));
    }
    return collabNet.keepOut;
}

/**
 * Names in 3D, nearest first. A name that would cover another one, or sits on
 * the far side, fades out; it fades back as the model turns.
 */
function collabDrawLabels3D(ctx, theme, far, related, intro) {
    const { nodes, hovered, center } = collabNet;
    const zs = Math.max(0.9, Math.min(1.35, collabNet.zoom));
    const fs = (collabNet.mode === 'author' ? 11.5 : 12.5) * zs * (collabNet.width < 560 ? 0.9 : 1);
    const taken = [{ x: center.sx - 58 * zs, y: center.sy - center.sr, w: 116 * zs, h: center.sr * 2 + 24 * zs },
        ...collabKeepOut()];
    const clash = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = theme.bg;

    nodes.slice().sort((a, b) => (b === hovered) - (a === hovered) || a.depth - b.depth).forEach(node => {
        const strong = node === hovered;
        ctx.font = `600 ${fs.toFixed(1)}px Archivo, sans-serif`;
        const w = ctx.measureText(node.label).width;
        const h = fs * (node.sub ? 2.35 : 1.2);
        const left = Math.max(4, Math.min(collabNet.width - w - 4, node.sx - w / 2));
        const spot = below => ({
            x: left,
            y: below ? node.sy + node.sr + 4 : node.sy - node.sr - 4 - h,
            w,
            h
        });
        // Keep the side used last time, so names do not jump about
        const sides = node.labelBelow === false ? [false, true] : [true, false];
        const free = sides.find(below => !taken.some(box => clash(spot(below), box)));
        const reach = node.members ? 0.8 : 0.52;
        const wanted = strong || (free !== undefined && far(node.depth) < reach);
        if (free !== undefined) node.labelBelow = free;
        const box = spot(node.labelBelow !== false);
        if (wanted) taken.push(box);
        // Names of organisations further back stay off this sphere
        if (node.members) {
            const half = node.sr * 0.85;
            taken.push({ x: node.sx - half, y: node.sy - half, w: half * 2, h: half * 2 });
        }

        const goal = wanted ? 1 : 0;
        const shown = node.labelShown || 0;
        node.labelShown = collabNet.reducedMotion || strong ? goal : shown + (goal - shown) * 0.14;
        const alpha = node.labelShown * intro * (related(node) ? 1 : 0.2) * (strong ? 1 : 1 - 0.45 * far(node.depth));
        if (alpha < 0.02) return;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = theme.text;
        ctx.strokeText(node.label, left + w / 2, box.y);
        ctx.fillText(node.label, left + w / 2, box.y);
        if (node.sub) {
            ctx.font = `500 ${(fs * 0.9).toFixed(1)}px Archivo, sans-serif`;
            ctx.fillStyle = theme.sub;
            ctx.strokeText(node.sub, left + w / 2, box.y + fs * 1.25);
            ctx.fillText(node.sub, left + w / 2, box.y + fs * 1.25);
        }
    });
    ctx.globalAlpha = 1;
}

/**
 * Unit vector for a place on the globe. Turning the model by (lat, lng) brings
 * that place to the front.
 */
function collabGlobeVector(lat, lng) {
    const phi = lat * Math.PI / 180;
    const lambda = lng * Math.PI / 180;
    return [Math.cos(phi) * Math.sin(lambda), -Math.sin(phi), -Math.cos(phi) * Math.cos(lambda)];
}

/**
 * World outline for the globe, loaded the first time it is shown.
 */
function loadWorldLand() {
    if (!collabNet.landPromise) {
        collabNet.landPromise = fetch('data/world-land.json')
            .then(response => {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            })
            .then(json => {
                collabNet.land = json.rings.map(ring => {
                    const points = [];
                    for (let i = 0; i < ring.length; i += 2) points.push(collabGlobeVector(ring[i + 1], ring[i]));
                    return points;
                });
            })
            .catch(error => {
                console.error('Could not load world-land.json:', error);
                collabNet.landPromise = null;
            });
    }
    return collabNet.landPromise;
}

/**
 * Set up the globe: a node for each country, facing their common middle.
 */
function collabLayoutGlobe() {
    const { nodes, center, width, height } = collabNet;
    collabNet.radius = Math.max(90, Math.min(width / 2 - 14, height / 2 - 52));
    center.hidden = true;
    const home = collaborationsData.center || {};
    const middle = [0, 0, 0];
    nodes.forEach((node, i) => {
        const country = collaborationsData.byCountry[i];
        node.place = collabGlobeVector(country.lat || 0, country.lng || 0);
        [node.tmx, node.tmy, node.tmz] = node.place;
        node.isHome = country.name === home.country;
        node.r = 6;
        node.place.forEach((c, k) => { middle[k] += c; });
    });
    collabNet.home = home.lat != null ? collabGlobeVector(home.lat, home.lng) : null;
    const [rotX, rotY] = collabFacing(middle);
    collabNet.globeFacing = { rotX: rotX + 0.08, rotY };

    Promise.all([loadCountryShapes(), loadWorldLand()]).then(() => {
        nodes.forEach(node => {
            const shape = collabNet.countryShapes[node.label];
            if (!shape) return;
            const { type, coordinates } = shape.geometry;
            const rings = (type === 'Polygon' ? [coordinates] : coordinates).map(polygon => polygon[0]);
            const lats = rings.flat().map(point => point[1]);
            node.rings = rings.map(ring => ring.map(([lng, lat]) => collabGlobeVector(lat, lng)));
            node.labelPlace = collabGlobeVector(node.isHome ? Math.max(...lats) : Math.min(...lats),
                collaborationsData.byCountry[node.index].lng);
        });
        ensureCollabRunning();
    });
}

/**
 * Rotation (pitch, yaw) that brings a direction to the front.
 */
function collabFacing([x, y, z]) {
    return [Math.asin(Math.max(-1, Math.min(1, -y / (Math.hypot(x, y, z) || 1)))), Math.atan2(x, -z)];
}

/**
 * Draw the globe: sea, land, the collaborating countries, raised arcs from
 * home, and a label for each country on the near side.
 */
function drawCollabGlobe(theme) {
    const { ctx, nodes, hovered, width, height, zoom: z } = collabNet;
    const R = collabNet.radius * z;
    const intro = collabEase(collabNet.intro);
    const { x: cx, y: cy } = collabApplyCamera(width / 2, height / 2);
    const cosY = Math.cos(collabNet.rotY), sinY = Math.sin(collabNet.rotY);
    const cosX = Math.cos(collabNet.rotX), sinX = Math.sin(collabNet.rotX);
    const at = ([x, y, zz], lift = 1) => {
        const z1 = -x * sinY + zz * cosY;
        return {
            x: cx + (x * cosY + zz * sinY) * R * lift,
            y: cy + (y * cosX - z1 * sinX) * R * lift,
            depth: y * sinX + z1 * cosX
        };
    };
    // Outline of some rings, cut at the horizon: where a coast goes over the
    // edge, follow the edge the short way round to where it comes back.
    const outline = rings => {
        const path = new Path2D();
        rings.forEach(ring => {
            const points = ring.map(point => at(point));
            const first = points.findIndex(p => p.depth < 0);
            if (first < 0) return;
            const crossing = (p, q) => {
                const t = p.depth / (p.depth - q.depth);
                return Math.atan2(p.y + (q.y - p.y) * t - cy, p.x + (q.x - p.x) * t - cx);
            };
            let gone = null;
            let last = points[first];
            path.moveTo(last.x, last.y);
            for (let i = 1; i <= points.length; i++) {
                const p = points[(first + i) % points.length];
                if (last.depth < 0 && p.depth >= 0) {
                    gone = crossing(last, p);
                    path.lineTo(cx + Math.cos(gone) * R, cy + Math.sin(gone) * R);
                } else if (last.depth >= 0 && p.depth < 0) {
                    const turn = crossing(last, p) - gone;
                    const short = Math.atan2(Math.sin(turn), Math.cos(turn));
                    path.arc(cx, cy, R, gone, gone + short, short < 0);
                }
                if (p.depth < 0) path.lineTo(p.x, p.y);
                last = p;
            }
            path.closePath();
        });
        return path;
    };
    const colorOf = node => collabSlotColor(theme, collabNet.countryIndex[node.label]);
    const dim = node => (hovered && hovered !== node ? 0.45 : 1);

    // Glow, sea
    const glow = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.09);
    glow.addColorStop(0, collabTint(theme.colors[0], 0.22));
    glow.addColorStop(1, collabTint(theme.colors[0], 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.fillStyle = collabTint(theme.colors[0], 0.1);
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.strokeStyle = theme.muted;
    ctx.lineWidth = 1;
    collabGraticule().forEach(line => collabStrokeSplit(ctx, line.map(point => at(point)), 0.14, 0));
    if (collabNet.land) {
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = theme.muted;
        ctx.fill(outline(collabNet.land));
    }
    nodes.forEach(node => {
        node.path = node.rings ? outline(node.rings) : null;
        if (!node.path) return;
        ctx.fillStyle = ctx.strokeStyle = colorOf(node);
        ctx.globalAlpha = (hovered === node ? 0.95 : 0.72) * dim(node) * intro;
        ctx.fill(node.path);
        ctx.lineWidth = 1.25;
        ctx.stroke(node.path);
    });
    // Light from the upper left
    const shade = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.1, cx, cy, R);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    shade.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = shade;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // Arcs, lifted off the surface; a dot runs along each one from home
    const seen = p => p.depth < 0 || Math.hypot(p.x - cx, p.y - cy) > R;
    if (collabNet.home) nodes.forEach(node => {
        if (node.isHome) return;
        const a = collabNet.home;
        const b = node.place;
        const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
        const along = t => {
            const wa = Math.sin((1 - t) * angle) / Math.sin(angle);
            const wb = Math.sin(t * angle) / Math.sin(angle);
            return at(a.map((c, k) => c * wa + b[k] * wb), 1 + Math.sin(Math.PI * t) * angle * 0.16);
        };
        const steps = 60;
        const reach = Math.round(steps * intro);
        ctx.beginPath();
        let last = along(0);
        for (let i = 1; i <= reach; i++) {
            const p = along(i / steps);
            if (seen(last) && seen(p)) {
                ctx.moveTo(last.x, last.y);
                ctx.lineTo(p.x, p.y);
            }
            last = p;
        }
        ctx.strokeStyle = colorOf(node);
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.8 + 3 * Math.sqrt(node.papers / collabNet.maxPapers);
        ctx.globalAlpha = 0.95 * dim(node);
        ctx.stroke();
        if (collabNet.reducedMotion || intro < 1) return;
        const p = along((collabNet.clock * 0.35 + node.index * 0.3) % 1);
        if (!seen(p)) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ctx.lineWidth * 0.5 + 2.2, 0, Math.PI * 2);
        ctx.fillStyle = theme.bg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Dots and labels
    nodes.forEach(node => {
        const p = at(node.place);
        node.sx = p.x;
        node.sy = p.y;
        node.sr = node.r;
        node.depth = p.depth;
        node.hidden = p.depth > -0.08;
        node.card = null;
        if (node.hidden) return;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, node.isHome ? 6 : 5, 0, Math.PI * 2);
        ctx.fillStyle = node.isHome ? theme.ink : colorOf(node);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = theme.bg;
        ctx.stroke();
    });
    nodes.filter(node => !node.hidden).sort((a, b) => b.depth - a.depth).forEach(node => {
        const p = at(node.labelPlace || node.place);
        const figures = `${node.papers} publication${node.papers === 1 ? '' : 's'}` +
            (node.meta.authors ? ` · ${node.meta.authors} co-author${node.meta.authors === 1 ? '' : 's'}` : '');
        ctx.font = '500 11.5px Archivo, sans-serif';
        const figuresWidth = ctx.measureText(figures).width;
        ctx.font = '600 13px Archivo, sans-serif';
        const w = Math.max(figuresWidth, ctx.measureText(node.label).width) + 18;
        const h = 42;
        const y = node.isHome ? Math.min(p.y, node.sy) - h - 11 : Math.max(p.y, node.sy) + 11;
        const right = Math.min(width, ...collabKeepOut().filter(box => y + h > box.y).map(box => box.x));
        const x = Math.max(4, Math.min(right - w - 4, p.x - w / 2));
        node.card = { x, y, w, h };
        ctx.globalAlpha = Math.min(1, (-node.depth - 0.08) * 5) * intro * dim(node);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 3);
        ctx.fillStyle = theme.bg;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = hovered === node ? theme.muted : theme.line;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = theme.text;
        ctx.fillText(node.label, x + w / 2, y + 7);
        ctx.font = '500 11.5px Archivo, sans-serif';
        ctx.fillStyle = theme.sub;
        ctx.fillText(figures, x + w / 2, y + 24);
    });
    ctx.globalAlpha = 1;
}

/**
 * The country under a point on the globe: its label, or its shape.
 */
function collabCountryAt(x, y) {
    const { ctx, nodes, dpr } = collabNet;
    const near = nodes.filter(node => !node.hidden).sort((a, b) => a.depth - b.depth);
    const inside = ({ x: left, y: top, w, h }) => x >= left && x <= left + w && y >= top && y <= top + h;
    return near.find(node => node.card && inside(node.card)) ||
        near.find(node => Math.hypot(x - node.sx, y - node.sy) < 12 ||
            (node.path && ctx.isPointInPath(node.path, x * dpr, y * dpr))) || null;
}

// --------------------------------------------------------------------------
// Country view: collaborating countries shaded, with arcs from home
// --------------------------------------------------------------------------

/**
 * Points along a gentle arc between two [lat, lng] positions.
 */
function collabArc(from, to) {
    const [lat1, lng1] = from;
    const [lat2, lng2] = to;
    const dx = lng2 - lng1;
    const dy = lat2 - lat1;
    // Control point off to one side of the midpoint, a fifth of the length out
    const cx = (lng1 + lng2) / 2 - dy * 0.2;
    const cy = (lat1 + lat2) / 2 + dx * 0.2;
    const points = [];
    for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const u = 1 - t;
        points.push([
            u * u * lat1 + 2 * u * t * cy + t * t * lat2,
            u * u * lng1 + 2 * u * t * cx + t * t * lng2
        ]);
    }
    return points;
}

function collabSetMapTiles() {
    const map = collabNet.map;
    if (!map) return;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    // Esri's grey canvas basemaps: quiet enough for the arcs to carry the
    // colour, and served without an API key.
    const style = dark ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base';
    if (collabNet.mapTiles && collabNet.mapTiles._collabStyle === style) return;
    if (collabNet.mapTiles) collabNet.mapTiles.remove();
    collabNet.mapTiles = L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${style}/MapServer/tile/{z}/{y}/{x}`, {
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
        maxZoom: 16
    }).addTo(map);
    collabNet.mapTiles._collabStyle = style;
}

function collabFitMap() {
    const map = collabNet.map;
    if (!map || !collabNet.mapBounds) return;
    map.invalidateSize();
    // Room for the labels: above the northern country and below the southern one
    const side = collabNet.width < 560 ? 62 : 90;
    map.fitBounds(collabNet.mapBounds, {
        paddingTopLeft: [side, 66],
        paddingBottomRight: [side, 72],
        maxZoom: 4
    });
}

/**
 * Country outlines for the map, by name. Loaded the first time it is shown; a
 * country without an outline still gets its dot, arc and label.
 */
function loadCountryShapes() {
    if (!collabNet.shapesPromise) {
        collabNet.shapesPromise = fetch('data/country-shapes.json')
            .then(response => {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            })
            .then(json => Object.fromEntries(json.features.map(f => [f.properties.name, f])))
            .catch(error => {
                console.error('Could not load country-shapes.json:', error);
                return {};
            })
            .then(shapes => { collabNet.countryShapes = shapes; });
    }
    return collabNet.shapesPromise;
}

/**
 * Emphasise one country on the map (or clear with -1).
 */
function collabMarkCountry(index) {
    Object.entries(collabNet.mapItems).forEach(([key, item]) => {
        const on = Number(key) === index;
        if (item.shape) item.shape.setStyle({ fillOpacity: on ? 0.75 : item.opacity, weight: on ? 2.5 : 1.25 });
        const label = item.label.getElement();
        if (label) label.classList.toggle('is-active', on);
        if (on) item.label.setZIndexOffset(1000);
        else item.label.setZIndexOffset(0);
    });
}

/**
 * Draw (or redraw) the country map. `fit` re-frames the view on all markers.
 */
function renderCollabMap(fit) {
    const el = document.getElementById('collab-map');
    const data = collaborationsData;
    if (!el || !data) return;
    if (typeof L === 'undefined' || !collabNet.countryShapes) {
        Promise.all([loadLeaflet(), loadCountryShapes()]).then(() => {
            if (collabIsMap()) renderCollabMap(fit);
        }).catch(() => console.error('Leaflet not loaded'));
        return;
    }

    if (!collabNet.map) {
        collabNet.map = L.map(el, {
            worldCopyJump: true,
            scrollWheelZoom: false,
            zoomSnap: 0.25,
            minZoom: 1
        });
        // Wheel zoom only once the map has been clicked, so it never traps
        // the page scroll on the way past.
        collabNet.map.on('click focus', () => collabNet.map.scrollWheelZoom.enable());
        collabNet.map.on('mouseout blur', () => collabNet.map.scrollWheelZoom.disable());
    }
    const map = collabNet.map;
    collabSetMapTiles();

    if (collabNet.mapLayer) collabNet.mapLayer.remove();
    const layer = L.layerGroup().addTo(map);
    collabNet.mapLayer = layer;
    collabNet.mapItems = {};

    const theme = collabReadPalette();
    const home = data.center || {};
    const hasHome = home.lat != null && home.lng != null;
    const countries = (data.byCountry || []);
    const max = Math.max(1, ...countries.map(c => c.papers || 0));
    const points = [];
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    const onMap = countries
        .map((country, index) => ({ country, index }))
        .filter(({ country }) => country.lat != null && country.lng != null);
    const colorOf = country => collabSlotColor(theme, collabNet.countryIndex[country.name]);
    const share = country => Math.sqrt((country.papers || 1) / max);

    // Shapes, then arcs, then dots and labels on top
    onMap.forEach(({ country, index }) => {
        const outline = collabNet.countryShapes[country.name];
        const opacity = 0.25 + 0.3 * share(country);
        const shape = outline ? L.geoJSON(outline, {
            style: { color: colorOf(country), weight: 1.25, fillColor: colorOf(country), fillOpacity: opacity }
        }).addTo(layer) : null;
        collabNet.mapItems[index] = { shape, opacity };
        if (shape) points.push(shape.getBounds().getSouthWest(), shape.getBounds().getNorthEast());
        points.push([country.lat, country.lng]);
    });

    onMap.forEach(({ country }) => {
        if (!hasHome || country.name === home.country) return;
        L.polyline(collabArc([home.lat, home.lng], [country.lat, country.lng]), {
            color: colorOf(country),
            weight: 1.5 + 3 * share(country),
            opacity: 0.85,
            smoothFactor: 0,
            interactive: false
        }).addTo(layer);
    });

    onMap.forEach(({ country, index }) => {
        const isHome = country.name === home.country;
        L.circleMarker([country.lat, country.lng], {
            radius: isHome ? 6 : 5,
            color: theme.bg,
            weight: 2,
            fillColor: isHome ? theme.ink : colorOf(country),
            fillOpacity: 1,
            interactive: false
        }).addTo(layer);

        // Name and figures: above the country for home, below it for the rest
        const { shape } = collabNet.mapItems[index];
        const bounds = shape && shape.getBounds();
        const lat = !bounds ? country.lat : isHome ? bounds.getNorth() : bounds.getSouth();
        const figures = [
            plural(country.papers || 0, 'publication'),
            country.authors ? plural(country.authors, 'co-author') : ''
        ].filter(Boolean).join(' · ');
        const label = L.marker([lat, country.lng], {
            keyboard: false,
            icon: L.divIcon({
                className: `collab-map-label${isHome ? ' is-above' : ''}`,
                iconSize: null,
                html: `<span><strong>${escapeHtml(country.name)}</strong>${figures}</span>`
            })
        }).addTo(layer);

        const item = collabNet.mapItems[index];
        item.label = label;
        const enter = () => { collabMarkCountry(index); collabMarkRow(index); };
        const leave = () => { collabMarkCountry(-1); collabMarkRow(-1); };
        [item.shape, label].filter(Boolean).forEach(part => {
            part.on('mouseover', enter);
            part.on('mouseout', leave);
        });
    });

    collabNet.mapBounds = points.length ? L.latLngBounds(points) : null;
    if (fit) {
        // The map container has only just become visible; size it first.
        requestAnimationFrame(collabFitMap);
    }
}

// --------------------------------------------------------------------------
// Camera, hit testing and interaction
// --------------------------------------------------------------------------

/**
 * Zoom by a multiplicative factor about a screen anchor (defaults to centre).
 */
function collabZoomBy(factor, anchorX, anchorY) {
    const cx = collabNet.width / 2, cy = collabNet.height / 2;
    if (anchorX == null) { anchorX = cx + collabNet.panX; anchorY = cy + collabNet.panY; }
    const world = collabScreenToWorld(anchorX, anchorY);
    const newZoom = Math.max(collabNet.minZoom, Math.min(collabNet.maxZoom, collabNet.zoom * factor));
    collabNet.zoom = newZoom;
    // Keep the anchored world point under the same screen position
    collabNet.panX = anchorX - (world.x - cx) * newZoom - cx;
    collabNet.panY = anchorY - (world.y - cy) * newZoom - cy;
    ensureCollabRunning();
}

/**
 * Fit the whole graph within the viewport. Every view is laid out to fit, so
 * this only undoes the zooming and panning.
 */
function collabZoomToExtent() {
    collabResetCamera();
    ensureCollabRunning();
}

/**
 * Truncate a label to a pixel width, adding an ellipsis.
 */
function collabTruncate(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) {
        t = t.slice(0, -1);
    }
    return t + '…';
}

/**
 * Find the node under a given canvas coordinate. In 3D, ties are broken by
 * depth so the nearest (front-most) node wins.
 */
function collabNodeAt(x, y) {
    if (collabNet.mode === 'country') return collabCountryAt(x, y);
    const all = collabNet.nodes.concat(collabNet.center ? [collabNet.center] : []);
    let best = null;
    for (const node of all) {
        const rr = Math.max(8, (node.sr || node.r) + 4);
        const dx = x - (node.sx != null ? node.sx : node.x);
        const dy = y - (node.sy != null ? node.sy : node.y);
        if (dx * dx + dy * dy <= rr * rr) {
            if (!best || node.depth < best.depth) best = node;
        }
    }
    return best;
}

/**
 * Pointer interactions: hover/tooltip, orbit (3D), pan (both) and node drag (2D).
 * - Plain drag: rotate in 3D, pan in 2D (or move a node when grabbed).
 * - Shift-drag or middle-button drag: pan in either mode.
 * - Mouse wheel: zoom toward the cursor.
 */
function bindCollabPointerEvents() {
    const canvas = collabNet.canvas;

    const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const src = e.touches ? e.touches[0] : e;
        return { x: src.clientX - rect.left, y: src.clientY - rect.top };
    };

    const setCursor = (c) => { canvas.style.cursor = c; };

    const onMove = (e) => {
        const { x, y } = getPos(e);
        const dx = x - collabNet.lastPx;
        const dy = y - collabNet.lastPy;

        if (collabNet.action === 'pan') {
            collabNet.panX += dx;
            collabNet.panY += dy;
            collabNet.lastPx = x; collabNet.lastPy = y;
            hideCollabTooltip();
            ensureCollabRunning();
            if (e.cancelable) e.preventDefault();
            return;
        }

        if (collabNet.action === 'orbit') {
            collabNet.sway = false;
            // Horizontal drag rotates yaw (intuitive direction), vertical rotates pitch
            collabNet.rotY -= dx * 0.008;
            collabNet.rotX += dy * 0.008;
            collabNet.rotX = Math.max(-1.45, Math.min(1.45, collabNet.rotX));
            collabNet.lastPx = x; collabNet.lastPy = y;
            hideCollabTooltip();
            ensureCollabRunning();
            if (e.cancelable) e.preventDefault();
            return;
        }

        if (collabNet.action === 'dragNode' && collabNet.dragNode) {
            const w = collabScreenToWorld(x, y);
            collabNet.dragNode.x = w.x;
            collabNet.dragNode.y = w.y;
            showCollabTooltip(collabNet.dragNode, x, y);
            startCollabSim();
            if (e.cancelable) e.preventDefault();
            return;
        }

        const node = collabNodeAt(x, y);
        collabNet.hovered = node;
        collabNet.panelNode = null;
        collabNet.turnTo = null;
        collabNet.hoveredMember = collabMemberAt(node, x, y);
        collabMarkRow(node && !node.isCenter ? node.index : -1);
        setCursor(node ? 'pointer' : 'grab');
        if (node) showCollabTooltip(node, x, y);
        else hideCollabTooltip();
        ensureCollabRunning();
    };

    const onDown = (e) => {
        const { x, y } = getPos(e);
        collabNet.lastPx = x; collabNet.lastPy = y;
        const wantPan = e.shiftKey || e.button === 1;
        const node = collabNodeAt(x, y);

        if (wantPan) {
            collabNet.action = 'pan';
            setCursor('grabbing');
        } else if (node && !node.isCenter && !collabNet.is3D) {
            // 2D: pull a node out; it springs back to the ring on release
            collabNet.action = 'dragNode';
            collabNet.dragNode = node;
            collabNet.hovered = node;
            node.fixed = true;
            if (e.touches) {
                collabNet.hoveredMember = collabMemberAt(node, x, y);
                showCollabTooltip(node, x, y);
                ensureCollabRunning();
            }
        } else if (node) {
            // Clicked a node (or centre): keep the tooltip, don't start a drag gesture
            collabNet.hovered = node;
            collabNet.action = 'none';
            if (e.touches) showCollabTooltip(node, x, y);
            ensureCollabRunning();
            return;
        } else if (collabNet.is3D) {
            collabNet.action = 'orbit';
            setCursor('grabbing');
        } else {
            collabNet.action = 'pan';
            setCursor('grabbing');
        }
        if (e.cancelable) e.preventDefault();
    };

    const onUp = () => {
        if (collabNet.action === 'dragNode' && collabNet.dragNode) {
            collabNet.dragNode.fixed = false;
            collabNet.dragNode = null;
            startCollabSim();
        }
        collabNet.action = 'none';
        setCursor('grab');
    };

    const onWheel = (e) => {
        const { x, y } = getPos(e);
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        collabZoomBy(factor, x, y);
        e.preventDefault();
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('mouseleave', () => {
        if (collabNet.action === 'none') {
            collabNet.hovered = null;
            collabMarkRow(-1);
            hideCollabTooltip();
            ensureCollabRunning();
        }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('touchstart', onDown, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    // Zoom / fit control buttons
    const controls = document.getElementById('collab-controls');
    if (controls) {
        controls.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-act]');
            if (!btn) return;
            const act = btn.dataset.act;
            if (act === 'zoom-in') collabZoomBy(1.2);
            else if (act === 'zoom-out') collabZoomBy(1 / 1.2);
            else if (act === 'fit') collabZoomToExtent();
        });
    }
}

/**
 * Show the hover tooltip for a node.
 */
function showCollabTooltip(node, x, y) {
    const tt = collabNet.tooltip;
    // Countries carry their figures in their labels
    if (!tt || collabNet.mode === 'country') return;
    const m = node.meta || {};
    const row = (icon, text) => `<div class="tt-row"><i class="fas ${icon}"></i>${escapeHtml(String(text))}</div>`;
    let rows = '';
    const member = node.members ? collabNet.hoveredMember : null;
    if (member) {
        rows += row('fa-building-columns', node.label);
        rows += row('fa-file-lines', `${member.papers} joint publication${member.papers === 1 ? '' : 's'}`);
    } else if (node.isCenter) {
        if (m.university) rows += row('fa-building-columns', m.university);
        if (m.country) rows += row('fa-globe', m.country);
    } else {
        if (collabNet.mode === 'author') {
            if (m.affiliation) rows += row('fa-building-columns', m.affiliation);
            if (m.country) rows += row('fa-globe', m.country);
        } else {
            if (m.country) rows += row('fa-globe', m.country);
            if (m.authors) rows += row('fa-users', `${m.authors} co-author${m.authors === 1 ? '' : 's'}`);
        }
        rows += row('fa-file-lines', `${node.papers} joint publication${node.papers === 1 ? '' : 's'}`);
        const shared = node.neighbours ? node.neighbours.size : 0;
        const kind = collabNet.mode === 'author' ? 'co-author' : 'organization';
        if (shared) rows += row('fa-share-nodes', `Also published with ${shared} other ${kind}${shared === 1 ? '' : 's'} here`);
    }
    tt.innerHTML = `<div class="tt-title">${escapeHtml(member ? member.name : node.label)}</div>${rows}`;
    tt.style.left = x + 'px';
    tt.style.top = y + 'px';
    tt.hidden = false;
}

/**
 * Keep the tooltip on a node while the 3D view turns.
 */
function collabMoveTooltip(node) {
    if (!collabNet.tooltip) return;
    collabNet.tooltip.style.left = node.sx + 'px';
    collabNet.tooltip.style.top = (node.sy - node.sr) + 'px';
}

function hideCollabTooltip() {
    if (collabNet.tooltip) collabNet.tooltip.hidden = true;
}
