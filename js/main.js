(async function () {
  "use strict";

  const page = document.body.dataset.page || "";
  const enc = encodeURIComponent;
  const pathPrefix = document.location.pathname.split("/").slice(0, -1).join("/") + "/";
  const isRoot = pathPrefix === "/";

  /* ---------- Helpers ---------- */
  const waLink = (o, msg) => `https://wa.me/${o.wa}?text=${enc(msg)}`;
  const DEFAULT_MSG = `Hello ${SITE.short}, I'm interested in a property.`;

  /* Refined inline icons — no external icon library */
  const ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.26-4.37c0-4.52 3.68-8.2 8.2-8.2 2.19 0 4.25.86 5.8 2.41a8.14 8.14 0 0 1 2.4 5.8c0 4.52-3.68 8.2-8.17 8.2Zm4.5-6.14c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.13-.16.25-.64.8-.78.97-.14.16-.29.18-.53.06-.25-.13-1.04-.38-1.99-1.22-.73-.65-1.23-1.45-1.37-1.7-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.3-.02-.42-.06-.13-.56-1.35-.76-1.85-.2-.48-.4-.42-.56-.43h-.48c-.16 0-.42.06-.64.3-.22.25-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.68 2.56 4.07 3.59.57.25 1.01.4 1.36.51.57.18 1.09.16 1.5.1.46-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.16-.48-.28Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/></svg>',
    bath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM6 12V6a2 2 0 0 1 4 0M6 19l-1 2M18 19l1 2"/></svg>',
    area: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4zM4 9h4M4 15h4M9 4v4M15 4v4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="1"/><path d="m2 7 10 7 10-7"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>'
  };

  const isPropertyPage = !!document.getElementById("property-detail");
  const isBlogPage = !!document.getElementById("blog-article");
  const isLocationPage = !!document.getElementById("location-page");

  /* ---------- Fetch properties from CMS data ---------- */
  function imageUrl(item) {
    if (typeof item === "string") return item;
    if (item && typeof item === "object") return item.image || item.src || item.path || item.url || "";
    return "";
  }

  function normalizeProperty(p) {
    const photos = (Array.isArray(p.photographs) ? p.photographs : []).map(imageUrl).filter(Boolean);
    const fallbackSlug = String(p.id || p.title || "property")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {
      ...p,
      slug: p.slug || fallbackSlug,
      tags: Array.isArray(p.tags) ? p.tags : [],
      amenities: Array.isArray(p.amenities) ? p.amenities : [],
      photographs: photos.length ? photos : (p.coverImage ? [p.coverImage] : []),
    };
  }

  let properties = [];
  try {
    const res = await fetch("/api/properties", { cache: "no-store" });
    if (!res.ok) throw new Error("Properties API returned " + res.status);
    properties = await res.json();
  } catch (e) {
    /* fall back to the static aggregate file */
    try {
      const res2 = await fetch("/data/properties.json");
      if (!res2.ok) throw new Error("Static data returned " + res2.status);
      properties = await res2.json();
    } catch (e2) {
      /* fall back to empty array */
    }
  }
  properties = (Array.isArray(properties) ? properties : []).map(normalizeProperty);
  window.PROPERTIES = properties;

  function findPropertyLocal(idOrSlug) {
    return properties.find(p => p.id === idOrSlug || p.slug === idOrSlug);
  }

  /* ---------- Navigation ---------- */
  const nav = [
    ["/", "Home", "home"],
    ["/properties/", "Properties", "properties"],
    ["/locations/havelian/", "Locations", "locations"],
    ["/about/", "About Us", "about"],
    ["/contact/", "Contact", "contact"]
  ];

  const locationsDropdown = `
    <li class="has-dropdown" id="navLocations">
      <button class="drop-btn" aria-expanded="false" aria-controls="dropLocations">Locations <span class="arrow">▾</span></button>
      <ul class="drop-menu" id="dropLocations">
        <li><a href="/locations/havelian/">Property Dealer in Havelian</a></li>
        <li><a href="/locations/sultanpur/">Real Estate in Sultanpur</a></li>
        <li><a href="/locations/abbottabad/">Property Dealer in Abbottabad</a></li>
        <li><a href="/locations/hazara/">Real Estate in Hazara</a></li>
        <li><a href="/locations/haripur/">Real Estate in Haripur</a></li>
        <li><a href="/locations/mansehra/">Real Estate in Mansehra</a></li>
      </ul>
    </li>`;

  const navItems = nav.map(n => {
    if (n[1] === "Locations") {
      const activeLoc = isLocationPage && findLocation(locationPageKey());
      return locationsDropdown.replace('class="drop-btn"', `class="drop-btn${activeLoc ? " active" : ""}"`);
    }
    const active = page === n[2] || (n[2] === "about" && page === "founders");
    return `<li><a href="${n[0]}" class="${active ? "active" : ""}">${n[1]}</a></li>`;
  }).join("");

  function locationPageKey() {
    const el = document.getElementById("location-page");
    return el ? el.dataset.key || "" : "";
  }

  const header = `
  <header class="site-header"><div class="wrap nav">
    <a class="logo" href="/" aria-label="MK Real Estate — home">
      <span class="logo-mark">MK</span>
      <span class="logo-text"><span class="logo-word">MK REAL ESTATE</span><span class="logo-sub">Property Dealers</span></span>
    </a>
    <ul class="nav-links" id="navLinks">${navItems}
      <li class="mobile-actions">
        <button class="btn btn-gold btn-sm" data-wa="${DEFAULT_MSG}">List Your Property</button>
        <a class="btn btn-outline btn-sm" href="tel:+923135820606">Call Us</a>
      </li>
    </ul>
    <div class="header-actions">
      <button class="btn btn-gold btn-sm desk" data-wa="${DEFAULT_MSG}">List Your Property</button>
      <button class="header-wa desk" data-wa="${DEFAULT_MSG}" aria-label="Chat on WhatsApp">${ICON.wa}</button>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div></header>`;
  if (!document.querySelector(".site-header")) {
    document.body.insertAdjacentHTML("afterbegin", header);
  }

  /* ---------- JSON-LD structured data ---------- */
  function ld(obj) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": SITE.url + "#organization",
    name: SITE.name,
    alternateName: SITE.short,
    url: SITE.url,
    logo: SITE.logo,
    image: SITE.logo,
    telephone: SITE.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "PK",
      addressRegion: SITE.region
    },
    areaServed: SITE.serviceAreas.map(a => ({ "@type": "City", name: a })),
    description: "Trusted property dealers in Havelian, Sultanpur, Abbottabad and the Hazara region. We help clients buy, sell and invest in plots, houses, commercial property and agricultural land.",
    priceRange: "PKR",
    sameAs: Object.values(SITE.social).filter(Boolean)
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE.url + "#website",
    url: SITE.url,
    name: SITE.name,
    potentialAction: {
      "@type": "SearchAction",
      target: SITE.url + "/properties/?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  /* Static pages ship their own JSON-LD in <head>. Only inject the shared
     schema when the page has none, so @id definitions are not duplicated. */
  if (!document.querySelector('script[type="application/ld+json"]')) {
    ld(orgSchema);
    ld(webSiteSchema);
  }

  /* ---------- Footer ---------- */
  const footerHtml = `
  <footer class="site-footer"><div class="wrap">
    <div class="footer-top">
      <div>
        <a class="logo" href="/" aria-label="MK Real Estate — home">
          <span class="logo-mark">MK</span>
          <span class="logo-text"><span class="logo-word">MK REAL ESTATE</span><span class="logo-sub">Property Dealers</span></span>
        </a>
        <p>MK Real Estate is a two-owner property dealership serving Havelian, Sultanpur, Abbottabad and the wider Hazara region. We help buyers, sellers and investors move forward with clear, personal guidance.</p>
        <div class="footer-contact" style="margin-top:20px">
          <a href="tel:${SITE.phone.replace(/\s/g,'')}">${ICON.phone} ${SITE.phone}</a>
          <a href="mailto:${SITE.email}">${ICON.mail} ${SITE.email}</a>
        </div>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/properties/">Properties</a></li>
          <li><a href="/about/">About Us</a></li>
          <li><a href="/team/">Our Team</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="/blog/">Blog &amp; Guides</a></li>
        </ul>
      </div>
      <div>
        <h4>Property Types</h4>
        <ul>
          <li><a href="/properties/?type=House">Houses</a></li>
          <li><a href="/properties/?type=Residential+Plot">Residential Plots</a></li>
          <li><a href="/properties/?type=Commercial">Commercial Properties</a></li>
          <li><a href="/properties/?type=Agricultural+Land">Agricultural Land</a></li>
        </ul>
      </div>
      <div>
        <h4>Locations</h4>
        <ul>
          <li><a href="/locations/havelian/">Havelian</a></li>
          <li><a href="/locations/sultanpur/">Sultanpur</a></li>
          <li><a href="/locations/abbottabad/">Abbottabad</a></li>
          <li><a href="/locations/hazara/">Hazara Region</a></li>
          <li><a href="/locations/haripur/">Haripur</a></li>
          <li><a href="/locations/mansehra/">Mansehra</a></li>
        </ul>
      </div>
      <div>
        <h4>Talk to the Owners</h4>
        <div class="footer-contact">
          ${OWNERS.map(o => `<div><strong style="display:block;color:#fff;font-size:.88rem">${o.name}</strong><a href="${waLink(o, DEFAULT_MSG)}" target="_blank" rel="noopener">${ICON.wa} ${o.phone}</a><a href="tel:${o.tel}">${ICON.phone} Call now</a></div>`).join("")}
          <button class="btn btn-gold btn-sm" style="justify-self:start;margin-top:8px" data-wa="${DEFAULT_MSG}">List Your Property</button>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© ${new Date().getFullYear()} ${SITE.name}. All rights reserved.</span>
      <span>Commission: ${SITE.commission.seller}% seller · ${SITE.commission.buyer}% buyer · <a href="/about/">Terms</a></span>
    </div>
  </div></footer>`;

  /* WhatsApp widgets are appended separately so pages with a static footer
     (crawlable HTML links) still get the chat button and chooser modal. */
  const waWidgets = `
  <button class="wa-float" data-wa="${DEFAULT_MSG}" aria-label="Chat on WhatsApp">${ICON.wa}</button>

  <div class="modal" id="waModal"><div class="modal-box">
    <button class="modal-close" id="waClose" aria-label="Close">×</button>
    <h3>Chat on WhatsApp</h3>
    <p>Choose who you'd like to talk to. Your message is already written for you.</p>
    <div id="waOwners"></div>
  </div></div>`;
  if (!document.querySelector(".site-footer")) {
    document.body.insertAdjacentHTML("beforeend", footerHtml + waWidgets);
  } else if (!document.getElementById("waModal")) {
    document.body.insertAdjacentHTML("beforeend", waWidgets);
  }

  /* ---------- WhatsApp chooser ---------- */
  const modal = document.getElementById("waModal");
  function openChooser(msg) {
    document.getElementById("waOwners").innerHTML = OWNERS.map(o => `
      <div class="owner-opt">
        <b>${o.name}</b><small>${o.phone} · ${o.role}</small>
        <div class="owner-actions">
          <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${waLink(o, msg)}">${ICON.wa} WhatsApp</a>
          <a class="btn btn-solid btn-sm" href="tel:${o.tel}">${ICON.phone} Call</a>
        </div>
      </div>`).join("");
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeChooser() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.getElementById("waClose").onclick = closeChooser;
  modal.addEventListener("click", e => { if (e.target === modal) closeChooser(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeChooser(); });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-wa]");
    if (t) { e.preventDefault(); openChooser(t.dataset.wa); }
  });

  /* ---------- Share a listing ---------- */
  function showToast(message) {
    let el = document.getElementById("shareToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "shareToast";
      el.className = "share-toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function shareProperty(p) {
    const url = location.origin + "/properties/" + encodeURIComponent(p.slug) + ".html";
    const title = p.title + " | " + SITE.name;
    const text = `${p.title} in ${p.location} · ${formatPrice(p.price, p.purpose)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied — send it to your contacts!");
    } catch (err) {
      window.prompt("Copy this link to share:", url);
    }
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-share]");
    if (!btn) return;
    e.preventDefault();
    const p = findPropertyLocal(btn.dataset.share);
    if (p) shareProperty(p);
  });

  /* Mobile menu */
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");
  const headerEl = document.querySelector(".site-header");
  function setMenu(open) {
    if (!navLinks || !headerEl) return;
    navLinks.classList.toggle("open", open);
    headerEl.classList.toggle("menu-open", open);
    if (burger) {
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  }
  if (burger) burger.onclick = () => setMenu(!navLinks.classList.contains("open"));
  if (navLinks) navLinks.addEventListener("click", e => {
    if (e.target.closest("a:not(.drop-btn)")) setMenu(false);
  });

  /* Sticky header background transition */
  function updateHeader() {
    if (headerEl) headerEl.classList.toggle("scrolled", window.scrollY > 40);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* Locations dropdown */
  const dropWrap = document.getElementById("navLocations");
  const dropBtn = document.querySelector(".drop-btn");
  const dropMenu = document.getElementById("dropLocations");
  if (dropBtn && dropMenu) {
    dropBtn.onclick = (e) => {
      e.stopPropagation();
      const open = !dropMenu.classList.contains("open");
      dropMenu.classList.toggle("open", open);
      if (dropWrap) dropWrap.classList.toggle("open", open);
      dropBtn.setAttribute("aria-expanded", String(open));
    };
    document.addEventListener("click", e => {
      if (!e.target.closest("#navLocations")) {
        dropMenu.classList.remove("open");
        if (dropWrap) dropWrap.classList.remove("open");
        dropBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Only verified (non-sample) listings are shown in public galleries.
     Sample records remain available to the CMS/detail templates but are never
     presented as real properties. */
  const listings = properties.filter(p => !p.sample);

  /* ---------- Property card ---------- */
  function propCard(p) {
    const msg = `Hello ${SITE.short},\n\nI am interested in this property:\n\nProperty: ${p.title}\nLocation: ${p.location}\nType: ${p.type}\nArea: ${formatArea(p.area, p.areaUnit)}\nAsking Price: ${formatPrice(p.price, p.purpose)}\nListing ID: ${p.id}\n\nPlease share more details.`;
    const purl = "/properties/" + p.slug + ".html";
    const statusBadge = p.status && p.status !== "active" ? `<span class="badge status-${p.status}">${encHTML(p.status.charAt(0).toUpperCase() + p.status.slice(1))}</span>` : "";
    const hasPrice = typeof p.price === "number" && !isNaN(p.price);
    const priceHtml = hasPrice ? `<div class="price">${formatPrice(p.price, p.purpose)}</div>` : "";
    const perMarla = typeof p.pricePerMarla === "number" && p.pricePerMarla >= 1000 ? `<div class="price-per-marla">${formatPricePerMarla(p.pricePerMarla)}</div>` : "";
    const pricingTypeHtml = p.pricingType === "negotiable" ? `<span class="pricing-negotiable">Negotiable</span>` : p.pricingType === "onRequest" || !hasPrice ? `<span class="pricing-onrequest">Price on request</span>` : "";
    const specs = [];
    if (p.area !== null && p.area !== undefined && p.areaUnit) specs.push(`${ICON.area} ${formatArea(p.area, p.areaUnit)}`);
    if (p.bedrooms) specs.push(`${ICON.bed} ${p.bedrooms} Beds`);
    if (p.bathrooms) specs.push(`${ICON.bath} ${p.bathrooms} Baths`);
    const specsHtml = specs.length ? `<div class="card-specs">${specs.map(s => `<span>${s}</span>`).join("")}</div>` : "";
    return `
    <article class="property-card reveal">
      <div class="card-media">
        <img src="${p.coverImage}" alt="${encHTML(p.title)} in ${encHTML(p.location)}" loading="lazy">
        <span class="badge">${encHTML(p.type)}</span>
        ${p.sample ? '<span class="badge sample">Sample</span>' : ""}
        ${statusBadge}
        <span class="sale-tag">For ${encHTML(p.purpose)}</span>
      </div>
      <div class="card-body">
        <div class="card-eyebrow">${encHTML(p.purpose)} · ${encHTML(p.type)}</div>
        <h3><a href="${purl}">${encHTML(p.title)}</a></h3>
        <div class="prop-loc">${ICON.pin} ${encHTML(p.location)}</div>
        ${specsHtml}
        ${p.tags.length ? `<div class="tags">${p.tags.map(t => `<span>${encHTML(t)}</span>`).join("")}</div>` : ""}
        <div style="margin-top:18px">${pricingTypeHtml}${priceHtml}${perMarla}</div>
        <div class="card-foot">
          <a href="${purl}" class="btn btn-link">View Property ${ICON.arrow}</a>
          <div class="card-foot-actions">
            <button class="btn btn-icon" data-share="${enc(p.slug)}" aria-label="Share ${encHTML(p.title)}">${ICON.share}</button>
            <button class="btn btn-wa btn-sm" data-wa="${msg.replace(/"/g, "&quot;")}" aria-label="Inquire on WhatsApp about ${encHTML(p.title)}">${ICON.wa}</button>
          </div>
        </div>
      </div>
    </article>`;
  }

  /* ---------- Homepage featured + search ---------- */
  const featured = document.getElementById("featuredGrid");
  if (featured) {
    const featuredListings = listings.filter(p => p.featured);
    const shown = (featuredListings.length ? featuredListings : listings).slice(0, 3);
    featured.innerHTML = shown.length ? shown.map(propCard).join("")
      : `<div class="empty-state"><h3>No verified listings right now</h3><p>We are always working with buyers and sellers across the Hazara region. Tell us what you are looking for and we will get back to you with suitable options.</p><button class="btn btn-gold" data-wa="${DEFAULT_MSG}">Tell Us What You Need</button></div>`;
  }

  const search = document.getElementById("searchForm");
  if (search) search.addEventListener("submit", e => {
    e.preventDefault();
    const v = n => (search.elements[n] && search.elements[n].value) || "Any";
    openChooser(`Hello ${SITE.short}, I'm looking for a property.\nLocation: ${v("loc")}\nProperty type: ${v("type")}\nPurpose: ${v("purpose")}`);
  });

  /* ---------- Properties listing page ---------- */
  const list = document.getElementById("propList");
  const fLoc = document.getElementById("fLoc");
  const fType = document.getElementById("fType");
  const fPurpose = document.getElementById("fPurpose");
  const fMin = document.getElementById("fMin");
  const fMax = document.getElementById("fMax");
  const fSort = document.getElementById("fSort");
  const btnReset = document.getElementById("btnResetFilters");
  if (list && fLoc && fType && fPurpose) {
    const locs = [...new Set(listings.map(p => p.location))];
    fLoc.innerHTML = '<option value="">All locations</option>' + locs.map(l => `<option>${encHTML(l)}</option>`).join("");
    const types = [...new Set(listings.map(p => p.type))];
    fType.innerHTML = '<option value="">All types</option>' + types.map(t => `<option>${encHTML(t)}</option>`).join("");
    const q = new URLSearchParams(location.search);
    if (q.get("loc")) fLoc.value = q.get("loc");
    if (q.get("type")) fType.value = q.get("type");
    if (q.get("purpose")) fPurpose.value = q.get("purpose");
    if (q.get("min")) fMin.value = q.get("min");
    if (q.get("max")) fMax.value = q.get("max");
    if (q.get("sort")) fSort.value = q.get("sort");
    const render = () => {
      const res = listings.filter(p =>
        (!fLoc.value || p.location === fLoc.value) &&
        (!fType.value || p.type === fType.value) &&
        (!fPurpose.value || p.purpose === fPurpose.value) &&
        (!fMin.value || p.price >= parseFloat(fMin.value)) &&
        (!fMax.value || p.price <= parseFloat(fMax.value))
      );
      const sorted = [...res].sort((a, b) => {
        if (fSort.value === "price-asc") return a.price - b.price;
        if (fSort.value === "price-desc") return b.price - a.price;
        return 0;
      });
      list.innerHTML = sorted.length ? sorted.map(propCard).join("")
        : `<div class="empty-state"><h3>No listing matches your filters yet</h3><p>Send us your requirement on WhatsApp and we will find matching options for you.</p><button class="btn btn-gold" data-wa="${encodeURIComponent(`Hello ${SITE.short}, I'm looking for a property. Please help me find one.`)}">Tell Us What You Need</button></div>`;
    };
    [fLoc, fType, fPurpose, fMin, fMax, fSort].forEach(f => f.addEventListener("change", render));
    if (btnReset) btnReset.addEventListener("click", () => {
      fLoc.value = ""; fType.value = ""; fPurpose.value = ""; fMin.value = ""; fMax.value = ""; fSort.value = "";
      render();
    });
    render();
  }

  /* ---------- Property detail page ---------- */
  const propDetail = document.getElementById("property-detail");
  if (propDetail) {
    let slug = propDetail.dataset.slug || "";
    if (!slug) {
      // CMS-created listings use the shared detail template, so read the slug
      // from /properties/<slug>.html in the address bar.
      const match = location.pathname.match(/\/properties\/([^/]+)\.html$/);
      if (match) slug = decodeURIComponent(match[1]);
    }
    const p = findPropertyLocal(slug);
    if (!p) {
      propDetail.innerHTML = `<div class="empty-state"><h3>This listing is no longer available</h3><p>It may have been sold, rented or removed. Browse our current listings, or tell us what you are looking for and we will help you find something similar.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a href="/properties/" class="btn btn-solid">Browse All Properties</a><button class="btn btn-gold" data-wa="${DEFAULT_MSG}">Tell Us What You Need</button></div></div>`;
    } else {
      const waMsg = `Hello ${SITE.short},\n\nI am interested in this property:\n\nProperty: ${p.title}\nLocation: ${p.location}\nType: ${p.type}\nArea: ${formatArea(p.area, p.areaUnit)}\nAsking Price: ${formatPrice(p.price, p.purpose)}\nListing ID: ${p.id}\n\nPlease share more details and arrange a site visit.`;
      const hasPrice = typeof p.price === "number" && !isNaN(p.price);
      const hasArea = p.area !== null && p.area !== undefined && p.areaUnit;
      const spec = (val, lab) => `<div class="spec"><span class="spec-val">${encHTML(val)}</span><span class="spec-lab">${lab}</span></div>`;
      const bedsHtml = p.bedrooms ? spec(p.bedrooms, "Bedrooms") : "";
      const bathsHtml = p.bathrooms ? spec(p.bathrooms, "Bathrooms") : "";
      const areaHtml = hasArea ? spec(formatArea(p.area, p.areaUnit), "Area") : "";
      const purposeHtml = p.purpose ? spec(p.purpose, "Purpose") : "";
      const pricingTypeHtml = p.pricingType === "negotiable" ? spec("Negotiable", "Pricing Type") : p.pricingType === "onRequest" ? spec("On request", "Pricing Type") : "";
      const statusHtml = p.status && p.status !== "active" ? spec(p.status.charAt(0).toUpperCase() + p.status.slice(1), "Status") : "";
      const pricePerMarlaHtml = typeof p.pricePerMarla === "number" && p.pricePerMarla >= 1000 ? spec(formatPricePerMarla(p.pricePerMarla), "Price per Marla") : "";
      const specCount = [areaHtml, bedsHtml, bathsHtml, purposeHtml, pricingTypeHtml, statusHtml, pricePerMarlaHtml].filter(Boolean).length;
      const photoList = p.photographs.length ? p.photographs : (p.coverImage ? [p.coverImage] : []);
      const galleryHtml = photoList.map((img, i) => `
        <div class="thumb${i === 0 ? " active" : ""}" data-photo="${enc(img)}" role="button" tabindex="0" aria-label="View photo ${i + 1}">
          <img src="${img}" alt="${encHTML(p.title)} — photo ${i + 1}" loading="lazy">
        </div>`).join("");
      const amenitiesHtml = p.amenities.length
        ? `<div class="detail-section"><h3>Amenities &amp; Features</h3><div class="amenities">${p.amenities.map(a => `<span class="amenity">${encHTML(a)}</span>`).join("")}</div></div>`
        : "";
      const priceBlock = hasPrice ? `
        <div class="price-block">
          <span class="price-big">${formatPrice(p.price, p.purpose)}</span>
          <span class="price-note">Asking price · ${encHTML(p.purpose || "Sale")} · ${encHTML(p.location)}</span>
        </div>` : "";
      const sampleNotice = p.sample ? `<p class="note" style="margin:0 0 22px">Sample listing — shown for demonstration only. Contact us for verified availability.</p>` : "";
      const related = listings.filter(x => x.id !== p.id && x.location === p.location).slice(0, 3);
      const relatedHtml = related.length ? `<section class="related-wrap"><div class="section-head"><span class="eyebrow">More in ${encHTML(p.location)}</span><h2>Related <em>Properties</em></h2></div><div class="grid g3">${related.map(propCard).join("")}</div></section>` : "";
      propDetail.innerHTML = `
      <div class="detail-gallery gallery" id="mainGallery">
        <img id="mainImg" src="${p.coverImage || photoList[0] || ""}" alt="${encHTML(p.title)} in ${encHTML(p.location)}" loading="eager">
        <span class="badge">${encHTML(p.type)}</span>
        <span class="sale-tag">For ${encHTML(p.purpose)}</span>
        ${p.sample ? '<span class="badge sample">Sample</span>' : ""}
        ${statusHtml ? `<span class="badge status-${p.status}">${encHTML(p.status)}</span>` : ""}
      </div>
      <div class="gallery-thumbs">${galleryHtml}</div>
      <div class="detail-layout">
        <div class="detail-main">
          <div class="card-eyebrow">${encHTML(p.type)} · ${encHTML(p.purpose)}</div>
          <h1>${encHTML(p.title)}</h1>
          <div class="prop-loc" style="font-size:.95rem">${ICON.pin} ${encHTML(p.location)}${p.address ? ` · ${encHTML(p.address)}` : ""}</div>
          ${specCount ? `<div class="detail-meta">${[areaHtml, bedsHtml, bathsHtml, purposeHtml, pricingTypeHtml, statusHtml].join("")}</div>` : ""}
          ${p.description ? `<div class="detail-section" style="margin-top:0"><h3>About this property</h3><p class="lead">${encHTML(p.description).replace(/\n+/g, "<br>")}</p></div>` : ""}
          ${sampleNotice}
          ${priceBlock}
          ${amenitiesHtml}
          <div class="detail-actions">
            <button class="btn btn-wa" data-wa="${waMsg.replace(/"/g, "&quot;")}">${ICON.wa} Inquire on WhatsApp</button>
            <button class="btn btn-outline" data-share="${enc(p.slug)}">${ICON.share} Share</button>
            <a class="btn btn-solid" href="tel:${OWNERS[0].tel}">${ICON.phone} Call ${OWNERS[0].phone}</a>
          </div>
        </div>
        <aside class="detail-sidebar">
          <h4>Enquire About This Property</h4>
          ${priceBlock || `<p style="margin-bottom:22px">Price on request — contact us for current availability.</p>`}
          ${specCount ? `<div class="divider"></div><h4>Property Specifications</h4><div class="specs-grid">${[areaHtml, bedsHtml, bathsHtml, purposeHtml, pricingTypeHtml, statusHtml, pricePerMarlaHtml].join("")}</div>` : ""}
          <div class="divider"></div>
          <h4>Location</h4>
          <p>${encHTML(p.location)}, ${SITE.region}</p>
          <div class="divider"></div>
          <h4>Direct Contact</h4>
          <p>${OWNERS[0].name} · ${OWNERS[0].role}<br>${OWNERS[0].phone}</p>
          <div class="actions">
            <button class="btn btn-wa btn-block" data-wa="${waMsg.replace(/"/g, "&quot;")}">${ICON.wa} WhatsApp</button>
            <a class="btn btn-solid btn-block" href="tel:${OWNERS[0].tel}">${ICON.phone} Call now</a>
          </div>
        </aside>
      </div>
      ${relatedHtml}`;

      propDetail.querySelectorAll(".thumb").forEach(t => {
        const activate = () => {
          propDetail.querySelectorAll(".thumb").forEach(x => x.classList.remove("active"));
          t.classList.add("active");
          document.getElementById("mainImg").src = t.dataset.photo;
        };
        t.addEventListener("click", activate);
        t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
      });
      /* Page title / meta update */
      document.title = `${p.title} | ${SITE.name} | ${p.location}`;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.href = location.origin + location.pathname;
      ld({
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": SITE.url + "/properties/" + p.slug + ".html#product",
        name: p.title,
        description: p.description,
        image: p.coverImage || p.photographs[0],
        url: SITE.url + "/properties/" + p.slug + ".html",
        brand: { "@type": "Brand", name: SITE.name },
        offers: hasPrice ? {
          "@type": "Offer",
          price: String(p.price),
          priceCurrency: "PKR",
          availability: !p.status || p.status === "active" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
          itemCondition: "https://schema.org/UsedCondition",
          seller: { "@type": "RealEstateAgent", name: SITE.name }
        } : undefined,
        category: p.type,
        additionalProperty: [
          p.purpose ? { name: "Purpose", value: p.purpose } : null,
          hasArea ? { name: "Size", value: formatArea(p.area, p.areaUnit) } : null,
          typeof p.pricePerMarla === "number" && p.pricePerMarla >= 1000 ? { name: "Price per Marla", value: formatPricePerMarla(p.pricePerMarla) } : null,
          p.bedrooms ? { name: "Bedrooms", value: String(p.bedrooms) } : null,
          p.bathrooms ? { name: "Bathrooms", value: String(p.bathrooms) } : null,
          p.pricingType ? { name: "Pricing Type", value: p.pricingType.charAt(0).toUpperCase() + p.pricingType.slice(1) } : null,
          p.status ? { name: "Status", value: p.status.charAt(0).toUpperCase() + p.status.slice(1) } : null
        ].filter(Boolean),
        address: {
          "@type": "Place",
          name: p.location,
          addressCountry: "PK",
          addressRegion: SITE.region
        }
      });
    }
  }

  /* ---------- Contact form ---------- */
  const cform = document.getElementById("contactForm");
  if (cform) cform.addEventListener("submit", e => {
    e.preventDefault();
    const f = cform.elements;
    openChooser(
`Hello ${SITE.short},
Name: ${f.name.value}
Phone: ${f.phone.value}
I want to: ${f.intent.value}
Location: ${f.loc.value || "-"}
Budget / Price: ${f.budget.value || "-"}
Message: ${f.msg.value || "-"}`);
  });

  /* ---------- Commission block ---------- */
  function initCommission() {
    document.querySelectorAll("[data-commission]:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      const { seller, buyer } = SITE.commission;
      el.innerHTML = `
    <div class="commission">
      <span class="eyebrow">Transparent Pricing</span>
      <h2>Clear, Honest <em>Commission</em></h2>
      <p class="lead">No hidden charges. Commission terms are agreed before any transaction moves forward.</p>
      <div class="rate-boxes">
        <div class="rate"><strong>${seller}%</strong><span>Selling party</span></div>
        <div class="rate"><strong>${buyer}%</strong><span>Buying party</span></div>
      </div>
      <div class="calc">
        <h3>Commission Calculator</h3>
        <div class="field"><label>Deal value (PKR)</label>
          <input type="number" min="0" step="10000" placeholder="e.g. 5000000" class="calc-in"></div>
        <div class="calc-out">
          <div class="calc-row"><span>Selling party pays (${seller}%)</span><b class="out-s">PKR 0</b></div>
          <div class="calc-row"><span>Buying party pays (${buyer}%)</span><b class="out-b">PKR 0</b></div>
        </div>
        <p class="note">Commission is calculated on the final agreed deal value. Estimate only. Terms agreed before the transaction.</p>
      </div>
      <button class="btn btn-gold" data-wa="Hello ${SITE.short}, I'd like to discuss a property deal.">${ICON.wa} Talk to Us on WhatsApp</button>
    </div>`;
    const inp = el.querySelector(".calc-in");
    const fmt = n => "PKR " + Math.round(n).toLocaleString("en-PK");
    inp.addEventListener("input", () => {
      const v = parseFloat(inp.value) || 0;
      el.querySelector(".out-s").textContent = fmt(v * seller / 100);
      el.querySelector(".out-b").textContent = fmt(v * buyer / 100);
      });
    });
  }
  initCommission();

  /* ---------- Owner buttons ---------- */
  document.querySelectorAll("[data-owner-buttons]").forEach(el => {
    const o = OWNERS.find(x => x.key === el.dataset.ownerButtons);
    if (!o) return;
    el.innerHTML = `
      <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${waLink(o, DEFAULT_MSG)}">${ICON.wa} WhatsApp ${o.phone}</a>
      <a class="btn btn-solid btn-sm" href="tel:${o.tel}">${ICON.phone} Call ${o.phone}</a>`;
  });

  /* ---------- FAQ accordion ---------- */
/* ---------- Blog listing ---------- */
  const blogList = document.getElementById("blogList");
  if (blogList) {
    blogList.innerHTML = BLOG.map(b => `
    <article class="blog-card reveal">
      <div class="blog-media" style="background-image:url('${b.image}')"><img src="${b.image}" alt="${encHTML(b.title)}" loading="lazy"></div>
      <div class="blog-body">
        <div class="blog-meta"><span>${encHTML(b.author)}</span><span>${new Date(b.date).toLocaleDateString("en-GB",{year:"numeric",month:"long",day:"numeric"})}</span></div>
        <h3><a href="${b.slug}.html">${encHTML(b.title)}</a></h3>
        <p>${encHTML(b.excerpt)}</p>
        <a href="${b.slug}.html" class="read">Read article ${ICON.arrow}</a>
      </div>
    </article>`).join("");
  }

  /* ---------- Blog article page ---------- */
  const blogArticle = document.getElementById("blog-article");
  if (blogArticle) {
    const slug = blogArticle.dataset.slug || "";
    const b = findBlog(slug);
    if (!b) {
      blogArticle.innerHTML = `<div class="empty-state"><p>Article not found.</p><a href="../blog/" class="btn btn-solid">Back to Blog</a></div>`;
    } else {
      document.title = `${b.title} | ${SITE.name}`;
      ld({
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": SITE.url + "/blog/" + b.slug + ".html#article",
        url: SITE.url + "/blog/" + b.slug + ".html",
        headline: b.title,
        image: b.image,
        datePublished: b.date,
        dateModified: b.updated || b.date,
        author: { "@type": "Person", name: b.author },
        publisher: orgSchema,
        description: b.excerpt,
        articleSection: "Real Estate",
        keywords: "real estate, property, Havelian, Sultanpur, Abbottabad, Hazara"
      });
      const faqHtml = b.faq ? b.faq.map((f,i)=>`
        <div class="faq-item">
          <div class="faq-q" aria-expanded="false">${encHTML(f.q)}<span class="arrow">▾</span></div>
          <div class="faq-a">${encHTML(f.a)}</div>
        </div>`).join("") : "";
      blogArticle.innerHTML = `
      <section class="page-hero">
        <div class="page-hero-media"><img src="${b.image}" alt="${encHTML(b.title)}" loading="eager"></div>
        <div class="overlay"></div>
        <div class="wrap">
          <span class="eyebrow plain">Insights · ${SITE.short}</span>
          <h1>${encHTML(b.title)}</h1>
          <p>${encHTML(b.excerpt)}</p>
        </div>
      </section>
      <section style="padding-top:54px">
        <div class="wrap">
          <div class="breadcrumbs"><a href="/">Home</a><span class="sep">›</span><a href="/blog/">Blog</a><span class="sep">›</span><span>Article</span></div>
          <div class="blog-article">
            <header>
              <div class="article-meta"><span>${encHTML(b.author)}</span><span>Updated ${new Date(b.updated || b.date).toLocaleDateString("en-GB",{year:"numeric",month:"long",day:"numeric"})}</span></div>
            </header>
            <div class="blog-body">${b.content}</div>
            ${b.faq ? `<section class="article-footer"><h3>Frequently Asked Questions</h3><div class="faq-grid">${faqHtml}</div></section>` : ""}
            <div class="author-card">
              <div class="author-avatar">${b.author.split(" ").map(n=>n[0]).join("")}</div>
              <div class="author-info"><strong>${encHTML(b.author)}</strong><span>Co-Owner, ${SITE.name}</span></div>
            </div>
            <div class="detail-actions" style="justify-content:center">
              <button class="btn btn-wa" data-wa="Hello ${SITE.short}, I read your article '${b.title}' and would like to discuss property in ${SITE.areas.join(", ")}.">${ICON.wa} Discuss on WhatsApp</button>
              <a class="btn btn-outline" href="../blog/">${ICON.arrow} Back to Blog</a>
            </div>
          </div>
        </div>
      </section>`;
      document.querySelectorAll(".faq-q").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = btn.closest(".faq-item");
          const open = item.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(open));
        });
      });
    }
  }

  /* ---------- Location page ---------- */
  const locationPage = document.getElementById("location-page");
  if (locationPage) {
    const key = locationPage.dataset.key || "";
    const loc = findLocation(key);
    if (loc) {
      document.title = loc.title;
      ld({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": SITE.url + "/" + loc.url + "#webpage",
        url: SITE.url + "/" + loc.url,
        name: loc.h1,
        description: loc.description,
        isPartOf: { "@id": SITE.url + "#website" },
        about: {
          "@type": "RealEstateAgent",
          name: SITE.name
        }
      });
      const keywordHtml = loc.keywords.map(k => `<li>${encHTML(k)}</li>`).join("");
      const areaHtml = loc.areas.map(a => `<li><a href="/properties/?loc=${enc(a)}">${encHTML(a)}</a></li>`).join("");
      const locImage = loc.image || (key === "abbottabad" ? IMAGE.commercial : key === "sultanpur" ? IMAGE.plot : IMAGE.house);
      locationPage.innerHTML = `
      <section class="location-hero">
        <div class="location-hero-media"><img src="${locImage}" alt="${encHTML(loc.name)} property market" loading="eager"></div>
        <div class="overlay"></div>
        <div class="wrap">
          <span class="eyebrow plain">${encHTML(loc.name)} · ${SITE.region}</span>
          <h1>${encHTML(loc.h1)}</h1>
          <p>${encHTML(loc.intro)}</p>
        </div>
      </section>
      <section class="section-tint">
        <div class="wrap">
          <div class="location-intro reveal">
            <p>${encHTML(loc.intro)}</p>
            <p>We work with buyers, sellers and investors across ${loc.areas.map(a => encHTML(a)).join(", ")}, helping with residential plots, houses, commercial property and agricultural land.</p>
          </div>
          <ul class="location-keywords reveal">${keywordHtml}</ul>
        </div>
      </section>
      <section>
        <div class="wrap">
          <div class="section-head center reveal"><span class="eyebrow">Active Areas</span><h2>Where We Work in <em>${encHTML(loc.name)}</em></h2></div>
          <div class="location-grid">
            ${loc.areas.map((a, i) => `
            <a class="area-tile reveal" href="/properties/?loc=${enc(a)}">
              <div class="area-tile-media"><img src="${locImage}" alt="${encHTML(a)} property" loading="lazy"><span class="num">0${i + 1}</span></div>
              <div class="area-tile-body">
                <h3>${encHTML(a)}</h3>
                <p>Plots · Houses · Commercial · Land</p>
                <span class="btn-link">Search ${encHTML(a)} ${ICON.arrow}</span>
              </div>
            </a>`).join("")}
          </div>
        </div>
      </section>
      <section class="section-grey">
        <div class="wrap">
          <div class="section-head center reveal"><span class="eyebrow">Available Properties</span><h2>Listings in <em>${encHTML(loc.name)}</em></h2></div>
          <div class="grid g3" id="loc-list-${key}"></div>
        </div>
      </section>
      <section class="section-tint">
        <div class="wrap">
          <div class="section-head center reveal"><span class="eyebrow">Frequently Asked Questions</span><h2>${encHTML(loc.name)} <em>FAQs</em></h2></div>
          <div class="faq-grid">
            ${loc.faq.map(f => `
            <div class="faq-item reveal">
              <div class="faq-q" aria-expanded="false">${encHTML(f.q)}<span class="arrow">▾</span></div>
              <div class="faq-a">${encHTML(f.a)}</div>
            </div>`).join("")}
          </div>
        </div>
      </section>
      <section class="dark">
        <div class="wrap" data-commission></div>
      </section>
      <section class="sell-cta">
        <div class="wrap sell-cta-inner reveal">
          <span class="eyebrow plain">Personal Assistance</span>
          <h2>Looking for Property in <em>${encHTML(loc.name)}?</em></h2>
          <p>Send us your requirement on WhatsApp and we will shortlist suitable options for you.</p>
          <div class="sell-cta-actions">
            <button class="btn btn-gold" data-wa="Hello ${SITE.short}, I'm looking for property in ${loc.name}. Please help me find one.">${ICON.wa} Message on WhatsApp</button>
            <a class="btn btn-outline-light" href="/contact/">Contact Us</a>
          </div>
        </div>
      </section>`;
      const locList = document.getElementById("loc-list-" + key);
      if (locList) {
        const filtered = listings.filter(p => p.location === loc.name);
        locList.innerHTML = filtered.length ? filtered.map(propCard).join("")
          : `<div class="empty-state"><h3>No active listings in ${encHTML(loc.name)} right now</h3><p>Send us your requirement on WhatsApp and we will let you know when matching properties become available.</p><button class="btn btn-gold" data-wa="Hello ${SITE.short}, notify me when properties become available in ${loc.name}.">${ICON.wa} Notify Me</button></div>`;
      }
    }
  }

  /* ---------- Breadcrumbs (detail pages) ---------- */
  function breadcrumbs(crumbs) {
    const container = document.querySelector(".breadcrumbs");
    if (!container) return;
    container.innerHTML = crumbs.map((c, i) => c.url ? `<a href="${c.url}">${c.label}</a><span class="sep">›</span>` : `<span>${c.label}</span>`).join("");
  }

  /* ---------- FAQ accordion (runs after all content injected) ---------- */
  document.querySelectorAll(".faq-q").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* Commission blocks injected by the location template are initialised here */
  initCommission();

  /* ---------- Subtle reveal on scroll ---------- */
  function initReveals() {
    const items = document.querySelectorAll(".reveal:not(.in)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(el => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(el => io.observe(el));
    /* Safety net: never leave content hidden if an observer callback is missed */
    setTimeout(() => items.forEach(el => el.classList.add("in")), 900);
  }
  initReveals();
})();

/* HTML escape helper */
function encHTML(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
