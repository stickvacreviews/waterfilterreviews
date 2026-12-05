import {
  countByCategory,
  filterReviews,
  getFeaturedPicks,
  REVIEW_CATEGORIES,
} from './lib/reviews.mjs';
import { buildAmazonUrl } from './lib/affiliate.mjs';
import { AMAZON_AFFILIATE_TAG } from './runtime-config.js';

const els = {
  featuredGrid: document.getElementById('featured-grid'),
  compareTbody: document.getElementById('compare-tbody'),
  categoryTabs: document.getElementById('category-tabs'),
  reviewsList: document.getElementById('reviews-list'),
  printBtn: document.getElementById('print-guide-btn'),
};

let allReviews = [];
let activeCategory = 'all';

function renderFeatured() {
  const picks = getFeaturedPicks(allReviews);
  els.featuredGrid.innerHTML = '';

  for (const item of picks) {
    const url = buildAmazonUrl(item, AMAZON_AFFILIATE_TAG);
    const card = document.createElement('article');
    card.className = 'pick-card';
    card.innerHTML = `
      <div>
        <span class="award-pill">#${item.rank} · ${item.award}</span>
        <h3>${item.name}</h3>
        <p class="pick-tagline">${item.tagline}</p>
        <ul class="pick-specs">
          <li><span>Install:</span> ${item.installType}</li>
          <li><span>Certified:</span> ${item.certifications}</li>
          <li><span>Waste Ratio:</span> ${item.wasteRatio}</li>
        </ul>
      </div>
      <div class="pick-actions no-print">
        <a class="btn-primary" href="${url}" target="_blank" rel="sponsored noopener noreferrer">Check price on Amazon</a>
        <a class="btn-subtle" href="#review-${item.id}">Read full review ↓</a>
      </div>
    `;
    els.featuredGrid.appendChild(card);
  }
}

function renderComparisonTable() {
  els.compareTbody.innerHTML = '';

  for (const item of filterReviews(allReviews, 'all')) {
    const url = buildAmazonUrl(item, AMAZON_AFFILIATE_TAG);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="tbl-model">
          <span class="tbl-award">#${item.rank} · ${item.award}</span>
          <a href="#review-${item.id}">${item.name}</a>
        </div>
      </td>
      <td>${item.installType}</td>
      <td>${item.certifications}</td>
      <td>${item.wasteRatio}</td>
      <td>${item.flowCapacity}</td>
      <td>${item.storageVessel}</td>
      <td>${item.idealHousehold}</td>
      <td class="no-print">
        <a class="btn-primary btn-sm" href="${url}" target="_blank" rel="sponsored noopener noreferrer">Check Amazon</a>
      </td>
    `;
    els.compareTbody.appendChild(tr);
  }
}

function renderFilterTabs() {
  const counts = countByCategory(allReviews);
  els.categoryTabs.innerHTML = '';

  for (const cat of REVIEW_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = `filter-tab${activeCategory === cat.id ? ' active' : ''}`;
    btn.setAttribute('aria-selected', String(activeCategory === cat.id));
    btn.textContent = cat.id === 'all' ? cat.label : `${cat.label} (${counts[cat.id] || 0})`;
    btn.addEventListener('click', () => {
      activeCategory = cat.id;
      renderFilterTabs();
      renderReviewChapters();
    });
    els.categoryTabs.appendChild(btn);
  }
}

function renderReviewChapters() {
  const list = filterReviews(allReviews, activeCategory);
  els.reviewsList.innerHTML = '';

  for (const item of list) {
    const url = buildAmazonUrl(item, AMAZON_AFFILIATE_TAG);
    const article = document.createElement('article');
    article.className = 'review-chapter';
    article.id = `review-${item.id}`;
    article.innerHTML = `
      <div class="review-head">
        <div>
          <div class="rank-row">
            <span class="rank-num">#${item.rank}</span>
            <span class="award-pill" style="margin-bottom:0">${item.award}</span>
          </div>
          <h3 class="review-title">${item.name}</h3>
          <p class="review-subtitle">${item.tagline}</p>
        </div>
        <a class="btn-primary no-print" href="${url}" target="_blank" rel="sponsored noopener noreferrer">
          Check price on Amazon
        </a>
      </div>

      <div class="spec-ribbon">
        <div class="spec-chip"><span>Install Type</span><strong>${item.installType}</strong></div>
        <div class="spec-chip"><span>Certifications</span><strong>${item.certifications}</strong></div>
        <div class="spec-chip"><span>Waste Ratio</span><strong>${item.wasteRatio}</strong></div>
        <div class="spec-chip"><span>Flow / Capacity</span><strong>${item.flowCapacity}</strong></div>
        <div class="spec-chip"><span>Storage Vessel</span><strong>${item.storageVessel}</strong></div>
        <div class="spec-chip"><span>Ideal Household</span><strong>${item.idealHousehold}</strong></div>
      </div>

      <div class="review-prose">
        ${item.reviewParagraphs.map((p) => `<p>${p}</p>`).join('')}
      </div>

      <div class="pros-cons-grid">
        <div class="pc-box pc-pros">
          <h4>What We Liked</h4>
          <ul>${item.pros.map((pro) => `<li>${pro}</li>`).join('')}</ul>
        </div>
        <div class="pc-box pc-cons">
          <h4>What Could Be Better</h4>
          <ul>${item.cons.map((con) => `<li>${con}</li>`).join('')}</ul>
        </div>
      </div>

      <div class="buyer-fit-grid">
        <div class="fit-note">
          <strong>Who Should Buy It</strong>
          ${item.whoShouldBuy}
        </div>
        <div class="fit-note">
          <strong>Who Should Skip It</strong>
          ${item.whoShouldSkip}
        </div>
      </div>

      <div class="review-cta-bar no-print">
        <a class="btn-subtle" href="#compare">↑ Back to Comparison Table</a>
        <a class="btn-primary" href="${url}" target="_blank" rel="sponsored noopener noreferrer">
          Check current availability on Amazon
        </a>
      </div>
    `;
    els.reviewsList.appendChild(article);
  }
}

for (const btn of document.querySelectorAll('.yt-facade')) {
  btn.addEventListener('click', () => {
    const id = btn.dataset.ytId;
    const title = btn.dataset.ytTitle || 'YouTube Video Review';
    if (!id) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.className = 'yt-iframe';
    btn.replaceWith(iframe);
  });
}

async function init() {
  const res = await fetch('./data/reviews.json');
  allReviews = await res.json();
  renderFeatured();
  renderComparisonTable();
  renderFilterTabs();
  renderReviewChapters();

  if (els.printBtn) {
    els.printBtn.addEventListener('click', () => window.print());
  }
}

init();
