const CONTACT_EMAIL = '';

const header = document.querySelector('#header');
const navMenu = document.querySelector('#nav-menu');
const navToggle = document.querySelector('#nav-toggle');
const navClose = document.querySelector('#nav-close');
const navLinks = [...document.querySelectorAll('.nav__link')];
const scrollUp = document.querySelector('#scroll-up');
const desktop = window.matchMedia('(min-width: 960px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open, restoreFocus = false) {
    const visible = open && !desktop.matches;
    navMenu.classList.toggle('is-open', visible);
    navToggle.setAttribute('aria-expanded', String(visible));
    navMenu.inert = !desktop.matches && !visible;

    if (visible) navClose.focus();
    else if (restoreFocus && !desktop.matches) navToggle.focus();
}

setMenu(false);
navToggle.addEventListener('click', () => setMenu(true));
navClose.addEventListener('click', () => setMenu(false, true));
desktop.addEventListener('change', () => setMenu(false));

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (!desktop.matches) setMenu(false, true);
    });
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenu(false, true);
    }
});

document.addEventListener('click', event => {
    if (navMenu.classList.contains('is-open') && !navMenu.contains(event.target) && !navToggle.contains(event.target)) {
        setMenu(false);
    }
});

const sections = [...document.querySelectorAll('main section[id]')];
const linkBySection = new Map(navLinks.map(link => [link.hash.slice(1), link]));
let activeSection = '';
let framePending = false;

function updateScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    scrollUp.classList.toggle('is-visible', y > 450);

    const offset = header.offsetHeight + Math.min(window.innerHeight * 0.3, 180);
    let current = sections[0]?.id;

    for (const section of sections) {
        if (section.getBoundingClientRect().top > offset) break;
        if (linkBySection.has(section.id)) current = section.id;
    }

    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) current = 'contact';

    if (current !== activeSection) {
        activeSection = current;
        navLinks.forEach(link => {
            const active = link === linkBySection.get(current);
            link.classList.toggle('active-link', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    framePending = false;
}

function scheduleScrollUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
window.addEventListener('load', scheduleScrollUpdate);
updateScroll();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealItems = document.querySelectorAll('[data-reveal]');
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.08 });

    document.documentElement.classList.add('reveal-ready');
    revealItems.forEach(item => revealObserver.observe(item));

    reducedMotion.addEventListener('change', event => {
        if (!event.matches) return;
        document.documentElement.classList.remove('reveal-ready');
        revealObserver.disconnect();
    });
}

function updateAsset(image, loaded) {
    image.hidden = !loaded;
    const fallback = image.parentElement.querySelector('[aria-hidden="true"]');
    if (fallback) fallback.hidden = loaded;
}

document.querySelectorAll('img[data-asset]').forEach(image => {
    image.addEventListener('load', () => updateAsset(image, true));
    image.addEventListener('error', () => updateAsset(image, false));
    if (image.complete) updateAsset(image, image.naturalWidth > 0);
});

const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');

form.addEventListener('submit', event => {
    event.preventDefault();

    if (!CONTACT_EMAIL.trim()) {
        status.textContent = 'Email is not configured yet. Please contact me via Instagram.';
        return;
    }

    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const message = String(data.get('message')).trim();

    if (!name || !message) {
        status.textContent = 'Please enter your name and message.';
        return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Hello Alwi,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`);

    status.textContent = 'Opening your email application. Please review and send your draft there.';
    window.location.href = `mailto:${CONTACT_EMAIL.trim()}?subject=${subject}&body=${body}`;
});

document.querySelector('#year').textContent = new Date().getFullYear();
