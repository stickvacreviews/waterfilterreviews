# WaterFilter Reviews — Independent Reverse Osmosis Water Filter Reviews

A pure editorial product-review publication comparing 7 standout countertop and under-sink reverse osmosis water filtration systems across independent NSF/WQA certifications, PFAS and lead reduction, pure-to-drain efficiency, cabinet footprint, and replacement filter ownership.

- **Zero runtime dependencies** (pure Node ESM build + `node --test`)
- **Pure editorial review architecture** (Top 3 Award Showcase, Side-by-Side Specs Matrix, Category Filter Tabs, 7 Long-Form Review Chapters with Pros/Cons & Buyer Fit, Filtration Stage Visuals, 3 Verified YouTube Video Lab Tests, Buying Guide, and FAQ)
- **Privacy-respecting & Amazon Associates compliant** (affiliate tag injected strictly at CI build time via `AMAZON_AFFILIATE_TAG`; never hardcoded in public source)

## Commands

```bash
npm test                                    # Run unit & catalog integrity tests
npm run build                               # Clean build (empty affiliate tag)
AMAZON_AFFILIATE_TAG=demo-20 npm run build  # Build with custom affiliate tag
npm run dev                                 # Local preview server on http://127.0.0.1:4190
```

## Affiliate Disclosure

As an Amazon Associate I earn from qualifying purchases.

## License

MIT
