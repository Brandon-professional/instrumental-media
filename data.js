/* Instrumental Media — draft site data and pricing
 * Preview only: no live publishing, domain registration, or payment links.
 * Baseline service pricing, 2-round revision terms (approved Dec 22, 10:19 PM MST),
 * and 20-mile free travel zones (approved Dec 23, 1:49 PM MST). Backdrop photos remain Unsplash
 * placeholders until our own portfolio footage replaces them.
 */
(function (root) {
  'use strict';

  var IM_DATA = {
    meta: {
      brand: 'Instrumental Media',
      location: 'Phoenix, Arizona',
      mode: 'draft',
      launchStrategy: 'drone-first',
      previewBadge: 'DRAFT · PRICES NOT FINAL',
      paymentNotice: 'Square invoicing planned for launch (not connected in this preview).',
      placeholderDisclaimer:
        'Draft site — quote submission, scheduling, and Square invoicing are not connected yet, and backdrop photos are temporary placeholders. Photo and aerial prices are quoted plus applicable Arizona tax.'
    },

    /* Full-window backdrop slots per service (Unsplash — free for commercial
     * use with no credit required; every image is a clearly marked placeholder
     * until our own portfolio footage replaces it).
     * To switch any service to a looping background video later, set `video`
     * to a muted MP4/WebM URL; `image` automatically acts as poster & fallback.
     */
    backdrops: {
      default: {
        image: 'assets/city-dusk.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      },
      'real-estate': {
        image: 'assets/desert-property.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      },
      videography: {
        image: 'assets/editing-suite.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      },
      editing: {
        image: 'assets/editing-suite.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      },
      stock: {
        image: 'assets/city-dusk.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      },
      custom: {
        image: 'assets/desert-property.webp',
        video: null,
        position: 'center',
        isPlaceholder: true,
        source: 'OpenAI ImageGen; fictional decorative concept',
        placeholderLabel: 'AI-generated concept backdrop · not portfolio work'
      }
    },

    /* Draft booking, travel, and revision terms. Shown pending final legal review.
     */
    bookingTermsPlaceholder: {
      badge: 'BOOKING TERMS, TRAVEL & REVISIONS · PREVIEW (PENDING FINAL LEGAL REVIEW)',
      summaryNote:
        'Draft client terms shown pending final legal review before launch. Payments are not connected.',
      items: [
        {
          label: 'Payments & Tax (Square)',
          text: 'Photo and aerial packages are quoted plus applicable Arizona tax. Invoices use one Square link accepting credit/debit cards, Apple Pay, Google Pay, and bank transfer (ACH). Credit card payments may include a disclosed processing surcharge up to the lower of cost or 3% where permitted. Debit cards, prepaid cards, and bank transfers carry no surcharge.'
        },
        {
          label: 'Deposit & Balance',
          text: 'Jobs under $100 are paid in full up front. All other bookings require a deposit of 50% of the job total or $100, whichever is greater. The remaining balance is due at delivery, and final files are released once paid in full.'
        },
        {
          label: 'Weather Reschedules',
          text: 'Rescheduling due to unexpected weather (including wind or unsafe flying conditions) is free.'
        },
        {
          label: 'Cancellations',
          text: 'Free cancellation 24 hours or more before the scheduled start. For cancellations within 24 hours, the late-cancel fee is $50 on jobs under $100, $100 on jobs $100–$999, or $250 on jobs $1,000 and up — capped in every tier at 50% of the job price (whichever is less); IM retains the fee from what was paid and refunds any remainder. If canceled after the crew has been on site for 15 minutes, the full deposit is retained.'
        },
        {
          label: 'Travel Zones',
          text: '$0 within 20 miles of Phoenix base; $25 for 21–35 miles; $45 for 36–50 miles; $0.70/mile round trip or custom quote beyond 50 miles.'
        },
        {
          label: 'Revisions',
          text: '2 revision rounds included within 7 days of delivery for standard packages. Out-of-scope changes or additional rounds are billed at $65/hr ($35 minimum).'
        }
      ]
    },

    /* Service packages.
     * Launch scope is drone-first: drone-only visits and same-visit aerial
     * add-ons are on the launch menu; full-service ground + aerial listing
     * packages stay by request until an interior camera kit is in-house
     * (no ground-photos-only tier).
     */
    placeholderPackages: {
      'real-estate': {
        'drone-photos': {
          id: 'drone-photos',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'DRONE-FIRST LAUNCH MENU · PLUS TAX',
          name: 'Drone-Only Aerial Photos',
          price: '$179 + tax',
          summary: 'Standalone aerial photo visit for listings, estates, and commercial properties.',
          deliverables: [
            '10–12 edited exterior HDR aerial stills',
            'Property, lot, and surrounding neighborhood angles',
            '$0 travel within 20 miles of Phoenix · 2 revision rounds included'
          ]
        },
        'drone-photo-video': {
          id: 'drone-photo-video',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'DRONE-FIRST LAUNCH MENU · PLUS TAX',
          name: 'Drone-Only Aerial Photos + Video',
          price: '$249 + tax',
          summary: 'Standalone aerial visit combining edited stills with a finished highlight clip.',
          deliverables: [
            '10–12 edited exterior HDR aerial stills',
            '45–60 second edited aerial highlight video with music',
            '$0 travel within 20 miles of Phoenix · 2 revision rounds included'
          ]
        },
        'vacant-lot': {
          id: 'vacant-lot',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'DRONE-FIRST LAUNCH MENU · PLUS TAX',
          name: 'Vacant Lot / Land Aerial + Boundary Overlay',
          price: '$219 + tax',
          summary: 'Aerial parcel coverage with clean illustrative boundary lines and context callouts.',
          deliverables: [
            '10–12 edited exterior aerial stills highlighting lot access and views',
            'Illustrative parcel boundary overlay (non-survey visual reference)',
            '$0 travel within 20 miles of Phoenix · 2 revision rounds included'
          ]
        },
        'aerial-addon': {
          id: 'aerial-addon',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'SAME-VISIT AERIAL ADD-ON · PLUS TAX',
          name: 'Same-Visit Aerial Add-On',
          price: '$89 photos · $125 video · $169 both (+ tax)',
          summary: 'Lower same-visit pricing when paired with a scheduled shoot (optional illustrative boundary / map pins +$45).',
          deliverables: [
            'Aerial Photos Add-On ($89 + tax): 8–10 edited HDR aerial stills',
            'Aerial Video Add-On ($125 + tax): 30–45 second edited aerial clip',
            'Aerial Photos + Video Add-On ($169 + tax): both deliverables · 2 revision rounds included'
          ]
        },
        'interior-by-request': {
          id: 'interior-by-request',
          isPlaceholder: false,
          availability: 'by-request',
          availabilityLabel: 'BY REQUEST ONLY · GROUND + AERIAL PACKAGES',
          name: 'Full-Service Listing Package (Ground + Aerial)',
          price: 'By request · Planned from $299–$549 + tax',
          summary: 'Launching drone-first — no standalone ground-only tier. Full-service packages (ground HDR + aerial included) are by request while our interior camera kit comes online.',
          deliverables: [
            'Planned tiers: Essential <=2,000 sqft ($299) · Standard 2,001–3,000 sqft ($349)',
            'Large 3,001–4,500 sqft ($449) · Showcase + 60s Reel ($549) — all + tax',
            'Same-visit aerial upgrades: +$89 photos · +$125 video · +$169 both (+ tax); boundary/map pins +$45'
          ]
        }
      },

      videography: {
        'ground-capture': {
          id: 'ground-capture',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'VIDEOGRAPHY · BASELINE RATE',
          name: 'Focused Brand / Trade Highlight Shoot',
          price: '$449 (plus applicable tax)',
          summary: 'Concise on-site video shoot for businesses, trades, spaces, or events (same-visit aerial add-on from +$89).',
          deliverables: [
            'Up to 1.5 hours on-site capture within 20 miles of Phoenix',
            'Edited 60–90 second primary highlight video with sound and color pass',
            '2 revision rounds included · optional aerial add-on (+$89 photos / +$125 video / +$169 both)'
          ]
        },
        'ground-plus-aerial': {
          id: 'ground-plus-aerial',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'VIDEOGRAPHY · BASELINE RATE',
          name: 'Half-Day Story / Promo Production',
          price: '$899 (plus applicable tax)',
          summary: 'Deeper on-site storytelling combining ground coverage, optional aerial perspective, and multi-format edits.',
          deliverables: [
            'Up to 3.5 hours on-site capture (ground + optional aerial add-on)',
            'Edited 2–3 minute main feature cut + 2 vertical social Reels',
            '$0 travel within 20 miles of Phoenix · 2 revision rounds included'
          ]
        },
        'recurring-progress': {
          id: 'recurring-progress',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'AERIAL PROGRESS · PLUS TAX',
          name: 'Aerial Job-Site Progress Visit',
          price: '$349 + tax per visit',
          summary: 'Clean aerial documentation for active builds, commercial projects, and site milestones.',
          deliverables: [
            'Up to 45 minutes on-site exterior aerial capture from clear vantage points',
            'Curated progress photo set + brief aerial overview clip',
            '$0 travel within 20 miles of Phoenix · 2 revision rounds included'
          ]
        }
      },

      editing: {
        youtube: {
          id: 'youtube',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'VIDEO EDITING · REMOTE (NO TAX)',
          name: 'YouTube Video Editing',
          price: '$299 Standard · $399 Feature · $1,136/mo (4-Video Pack)',
          summary: 'Remote long-form editing focused on pacing, retention, clean audio, and color.',
          deliverables: [
            'Standard ($299): <=10 min finished video (<=60 min raw)',
            'Feature ($399): 10–20 min finished video (<=90 min raw) · 4-Video Pack ($1,136/mo)',
            '2 revision rounds included per video ($65/hr for extra rounds)'
          ]
        },
        'short-film': {
          id: 'short-film',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'VIDEO EDITING · REMOTE (NO TAX)',
          name: 'Short Film Editing',
          price: '$85/hr benchmark (milestone flat quote)',
          summary: 'Narrative assembly, rhythm, sound shaping, and finishing quoted around your runtime and stage.',
          deliverables: [
            'Rough cut, fine cut, and picture lock milestones quoted up front',
            'Color and audio polish scoped to your footage and delivery specs',
            '2 revision rounds per milestone included'
          ]
        },
        social: {
          id: 'social',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'VIDEO EDITING · REMOTE (NO TAX)',
          name: 'Social Content Editing',
          price: '$89 single clip · $339 for 4-clip batch',
          summary: 'Sharp 9:16 vertical edits paced for Reels, YouTube Shorts, and TikTok.',
          deliverables: [
            'Single 30–60 second vertical cut ($89, paid in full up front)',
            '4-Clip Batch ($339): four finished vertical edits with hooks & captions',
            '2 revision rounds included ($65/hr for extra rounds)'
          ]
        }
      },

      stock: {
        'library-license': {
          id: 'library-license',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'STOCK FOOTAGE · BASELINE RATE',
          name: 'Phoenix & Desert Stock Clip Licensing',
          price: '$35 single 4K clip · $89 3-clip sequence pack',
          summary: 'Curated original Phoenix, desert, and aerial clips from our growing local catalog.',
          deliverables: [
            'Single 4K clip ($35, non-exclusive digital download)',
            '3-Clip Matched Local Sequence Pack ($89) for cohesive transitions',
            'Non-exclusive commercial/web usage terms confirmed on quote'
          ]
        },
        'custom-clip': {
          id: 'custom-clip',
          isPlaceholder: false,
          availability: 'launch-menu',
          availabilityLabel: 'CUSTOM STOCK CAPTURE',
          name: 'Custom Stock Shot Request',
          price: 'From $199',
          summary: 'Need a specific Phoenix or Arizona location, time of day, or aerial move not yet in the library?',
          deliverables: [
            'Dedicated drone flight for your custom shot brief',
            'Curated 4K master clips delivered in horizontal and/or vertical framing',
            '$0 travel within 20 miles of Phoenix'
          ]
        }
      },

      /* Custom intentionally has no fixed packages and no calculator. */
      custom: null
    },

    /* One-question-at-a-time service flows.
     * Every step updates the URL hash without a page reload.
     * Every path ends in a Quote Request or Arrange a Call preview screen.
     */
    flows: {
      'real-estate': {
        id: 'real-estate',
        title: 'Real Estate',
        eyebrow: 'REAL ESTATE',
        backdropKey: 'real-estate',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-capture',
        backLabel: 'Back to capture options',
        steps: [
          {
            id: 'coverage',
            question: 'What kind of coverage do you <em>need?</em>',
            intro: 'We are launching drone-first with standalone aerial visits. Full-service ground + aerial packages (with same-visit aerial upgrades from $89) are by request only.',
            type: 'choice',
            options: [
              {
                value: 'drone-photos',
                label: 'Drone-only aerial photos',
                note: '$179 + tax · 10–12 HDR stills',
                packageId: 'drone-photos'
              },
              {
                value: 'drone-photo-video',
                label: 'Drone-only photos + video',
                note: '$249 + tax · stills + 45–60s clip',
                packageId: 'drone-photo-video'
              },
              {
                value: 'vacant-lot',
                label: 'Vacant lot + boundary overlay',
                note: '$219 + tax · illustrative parcel lines',
                packageId: 'vacant-lot'
              },
              {
                value: 'interior-by-request',
                label: 'Full-service (ground + aerial)',
                note: 'By request only · aerial upgrades from $89',
                packageId: 'interior-by-request'
              }
            ]
          },
          {
            id: 'property',
            question: 'What kind of property is <em>this?</em>',
            intro: 'Helps us plan framing, surrounding context, and flight approach.',
            type: 'choice',
            options: [
              { value: 'residential', label: 'Residential listing', note: 'Single-family home or estate' },
              { value: 'land', label: 'Vacant lot or land', note: 'Illustrative boundary overlay option ($219 + tax)', packageOverrides: { 'drone-photos': 'vacant-lot' } },
              { value: 'commercial', label: 'Commercial or job site', note: 'Building, yard, or active project' },
              { value: 'community', label: 'Community or multi-unit', note: 'Amenities, complex, or area overview' }
            ]
          },
          {
            id: 'area',
            locationField: 'shoot_location',
            question: 'Where is the property <em>located?</em>',
            intro: 'Enter the property address, or just the city or ZIP if you do not have the exact address yet. $0 travel within 20 miles of our Phoenix base ($25 for 21–35 mi, $45 for 36–50 mi, $0.70/mi or custom beyond 50 mi). Distance is provisional until confirmed at quoting.',
            type: 'location',
            placeholder: 'e.g., 1234 E Camelback Rd, Phoenix, AZ 85014 — or Scottsdale / 85251',
            skipLabel: 'I don’t know the address yet',
            options: [
              { value: 'phoenix-metro', label: 'Within 20 miles of Phoenix', note: '$0 travel fee (provisional)' },
              { value: 'outer-21-35', label: '21–35 miles from Phoenix', note: '$25 travel zone (provisional)' },
              { value: 'outer-36-50', label: '36–50 miles from Phoenix', note: '$45 travel zone (provisional)' },
              { value: 'other-az', label: 'Over 50 miles / Elsewhere in AZ', note: '$0.70/mi or custom travel quote' }
            ]
          },
          {
            id: 'timeline',
            question: 'When are you hoping to <em>shoot?</em>',
            intro: 'Weather reschedules are always free if wind or conditions shift.',
            type: 'choice',
            options: [
              { value: 'this-week', label: 'This week', note: 'Fast turnaround' },
              { value: 'within-two-weeks', label: 'Within 2 weeks', note: 'Upcoming listing date' },
              { value: 'flexible', label: 'Flexible / planning ahead', note: 'Exploring options' },
              { value: 'recurring', label: 'Recurring visits', note: 'Progress or multiple listings' }
            ]
          }
        ]
      },

      'real-estate/aerial': {
        id: 'real-estate/aerial',
        title: 'Aerial Capture',
        eyebrow: 'AERIAL CAPTURE',
        backdropKey: 'real-estate',
        packageGroup: 'real-estate',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-capture',
        backLabel: 'Back to capture options',
        steps: [
          {
            id: 'coverage',
            question: 'Which aerial option fits <em>best?</em>',
            intro: 'Standalone drone visits are our launch focus (quoted plus applicable Arizona tax). Same-visit aerial upgrades pair with full-service or videography shoots.',
            type: 'choice',
            options: [
              {
                value: 'drone-photos',
                label: 'Drone-only aerial photos',
                note: '$179 + tax · 10–12 HDR stills',
                packageId: 'drone-photos'
              },
              {
                value: 'drone-photo-video',
                label: 'Drone-only photos + video',
                note: '$249 + tax · stills + 45–60s clip',
                packageId: 'drone-photo-video'
              },
              {
                value: 'vacant-lot',
                label: 'Vacant lot + boundary overlay',
                note: '$219 + tax · illustrative lines',
                packageId: 'vacant-lot'
              },
              {
                value: 'custom-aerial',
                label: 'Custom aerial scope',
                note: 'Open brief · no calculator',
                jumpTo: '#/custom'
              }
            ]
          },
          {
            id: 'subject',
            question: 'What are we capturing from <em>above?</em>',
            intro: 'Select the closest fit so we can prepare the right shot list.',
            type: 'choice',
            options: [
              { value: 'home-listing', label: 'Property or listing', note: 'Home, yard, and surroundings' },
              { value: 'lot-land', label: 'Land or vacant lot', note: 'Parcel context and views' },
              { value: 'job-site', label: 'Construction or job site', note: 'One-time or progress update' },
              { value: 'commercial-space', label: 'Commercial or community', note: 'Retail, amenities, or campus' }
            ]
          },
          {
            id: 'area',
            locationField: 'shoot_location',
            question: 'Where is the shoot <em>located?</em>',
            intro: 'Enter the project address, or just the city or ZIP if you do not have the exact address yet. $0 travel within 20 miles of our Phoenix base ($25 for 21–35 mi, $45 for 36–50 mi, $0.70/mi or custom beyond 50 mi). Distance is provisional until confirmed at quoting.',
            type: 'location',
            placeholder: 'e.g., 1234 E Camelback Rd, Phoenix, AZ 85014 — or Scottsdale / 85251',
            skipLabel: 'I don’t know the address yet',
            options: [
              { value: 'phoenix-metro', label: 'Within 20 miles of Phoenix', note: '$0 travel fee (provisional)' },
              { value: 'outer-21-35', label: '21–35 miles from Phoenix', note: '$25 travel zone (provisional)' },
              { value: 'outer-36-50', label: '36–50 miles from Phoenix', note: '$45 travel zone (provisional)' },
              { value: 'other-az', label: 'Over 50 miles / Elsewhere in AZ', note: '$0.70/mi or custom travel quote' }
            ]
          },
          {
            id: 'timeline',
            question: 'What is your ideal <em>timing?</em>',
            intro: 'We will review your timing and follow up with a tailored quote or call.',
            type: 'choice',
            options: [
              { value: 'asap', label: 'As soon as possible', note: 'Next available window' },
              { value: 'two-weeks', label: 'Within 2 weeks', note: 'Scheduled date ahead' },
              { value: 'recurring', label: 'Ongoing / monthly', note: 'Repeat site visits' },
              { value: 'exploring', label: 'Just planning', note: 'No rush yet' }
            ]
          }
        ]
      },

      videography: {
        id: 'videography',
        title: 'Videography',
        eyebrow: 'VIDEOGRAPHY',
        backdropKey: 'videography',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-capture',
        backLabel: 'Back to capture options',
        steps: [
          {
            id: 'project',
            question: 'What kind of story are we <em>capturing?</em>',
            intro: 'Tell us the focus of your shoot so we can match the right baseline tier.',
            type: 'choice',
            options: [
              { value: 'trade-jobsite', label: 'Aerial job-site progress', note: '$349 + tax per visit', packageId: 'recurring-progress' },
              { value: 'brand-business', label: 'Business or trade highlight', note: 'From $449 · 60–90s cut', packageId: 'ground-capture' },
              { value: 'space-event', label: 'Half-day story or promo', note: 'From $899 · 2–3m + 2 Reels', packageId: 'ground-plus-aerial' },
              { value: 'creator-feature', label: 'Creator or showcase', note: 'From $449 · tailored scope', packageId: 'ground-capture' }
            ]
          },
          {
            id: 'aerial',
            question: 'Would you like aerial footage <em>included?</em>',
            intro: 'Same-visit aerial add-ons start at $89 photos / $125 video / $169 both (+ tax).',
            type: 'choice',
            options: [
              { value: 'ground-only', label: 'Ground capture only', note: 'On-the-ground cameras' },
              { value: 'ground-plus-aerial', label: 'Ground + aerial add-on', note: 'Combined perspective (+$89–$169)' },
              { value: 'aerial-focused', label: 'Aerial-led coverage', note: 'Exterior progress or showcase' },
              { value: 'not-sure', label: 'Not sure yet', note: 'Let’s decide together' }
            ]
          },
          {
            id: 'cadence',
            question: 'Is this a one-time shoot or <em>ongoing?</em>',
            intro: 'Helps us scope crew time and delivery format.',
            type: 'choice',
            options: [
              { value: 'single-visit', label: 'Single focused visit', note: 'One location, concise scope' },
              { value: 'half-or-full-day', label: 'Half-day production', note: 'Deeper coverage or multiple scenes' },
              { value: 'recurring', label: 'Recurring progress visits', note: 'Scheduled repeat visits' },
              { value: 'custom-scope', label: 'Something custom', note: 'Open brief, no calculator', jumpTo: '#/custom' }
            ]
          },
          {
            id: 'area',
            locationField: 'shoot_location',
            question: 'Where is the shoot <em>located?</em>',
            intro: 'Enter the project address, or just the city or ZIP if you do not have the exact address yet. $0 travel within 20 miles of our Phoenix base ($25 for 21–35 mi, $45 for 36–50 mi, $0.70/mi or custom beyond 50 mi). Distance is provisional until confirmed at quoting.',
            type: 'location',
            placeholder: 'e.g., 1234 E Camelback Rd, Phoenix, AZ 85014 — or Scottsdale / 85251',
            skipLabel: 'I don’t know the address yet',
            options: [
              { value: 'phoenix-metro', label: 'Within 20 miles of Phoenix', note: '$0 travel fee (provisional)' },
              { value: 'outer-21-35', label: '21–35 miles from Phoenix', note: '$25 travel zone (provisional)' },
              { value: 'outer-36-50', label: '36–50 miles from Phoenix', note: '$45 travel zone (provisional)' },
              { value: 'other-az', label: 'Over 50 miles / Elsewhere in AZ', note: '$0.70/mi or custom travel quote' }
            ]
          },
          {
            id: 'timeline',
            question: 'When would you like to <em>film?</em>',
            intro: 'Next step shows your project recap and how to request a quote or call.',
            type: 'choice',
            options: [
              { value: 'soon', label: 'Within 2 weeks', note: 'Active schedule' },
              { value: 'this-month', label: 'Within the next month', note: 'Planning production' },
              { value: 'next-quarter', label: 'Further out', note: 'Early scoping' },
              { value: 'flexible', label: 'Flexible', note: 'Open to suggestions' }
            ]
          }
        ]
      },

      /* Top-nav /#/editing entry routes smoothly into the 3 editing formats. */
      editing: {
        id: 'editing',
        title: 'Video Editing',
        eyebrow: 'VIDEO EDITING',
        backdropKey: 'editing',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/',
        backLabel: 'Start over',
        steps: [
          {
            id: 'format',
            question: 'What are we <em>editing?</em>',
            intro: 'Remote editing with 2 included revision rounds and zero travel fees.',
            type: 'choice',
            options: [
              { value: 'youtube', label: 'YouTube', note: '$299 Standard · $399 Feature · $1,136/mo', jumpTo: '#/editing/youtube' },
              { value: 'short-film', label: 'Short film', note: '$85/hr benchmark · milestone quote', jumpTo: '#/editing/short-film' },
              { value: 'social', label: 'Social content', note: '$89 single · $339 4-clip batch', jumpTo: '#/editing/social' },
              { value: 'custom', label: 'Something else', note: 'Custom request (no calculator)', jumpTo: '#/custom' }
            ]
          }
        ]
      },

      'editing/youtube': {
        id: 'editing/youtube',
        title: 'Video Editing · YouTube',
        eyebrow: 'VIDEO EDITING / YOUTUBE',
        backdropKey: 'editing',
        packageGroup: 'editing',
        defaultPackageId: 'youtube',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-editing',
        backLabel: 'Back to editing options',
        steps: [
          {
            id: 'length',
            question: 'Roughly how long is the finished <em>video?</em>',
            intro: 'All YouTube tiers include 2 revision rounds (remote editing, no travel fee).',
            type: 'choice',
            options: [
              { value: 'under-10', label: 'Standard (<=10 min)', note: '$299 · up to 60 min raw' },
              { value: '10-to-20', label: 'Feature (10–20 min)', note: '$399 · up to 90 min raw' },
              { value: '20-plus', label: '20+ minutes', note: 'Custom quote from scope' },
              { value: 'series', label: 'Monthly 4-Video Pack', note: '$1,136/mo · 4x Standard edits · $1,076/mo with a 3-month minimum' }
            ]
          },
          {
            id: 'footage',
            question: 'How much raw footage are we <em>working with?</em>',
            intro: 'Gives us a clear sense of review and assembly time.',
            type: 'choice',
            options: [
              { value: 'light', label: 'Under 30 min raw', note: 'Single camera or clean takes' },
              { value: 'medium', label: '30–90 min raw', note: 'B-roll + A-roll coverage' },
              { value: 'heavy', label: '90+ min raw', note: 'Multi-cam or full-day shoot' },
              { value: 'unsure', label: 'Not sure yet', note: 'Still filming or organizing' }
            ]
          },
          {
            id: 'extras',
            question: 'Do you want any extras with the <em>cut?</em>',
            intro: 'Optional additions we can include in your quote.',
            type: 'multi',
            options: [
              { value: 'core-edit', label: 'Main edit only', note: 'Pacing, sound & color pass' },
              { value: 'short-cutdowns', label: 'Main edit + vertical Shorts', note: 'Add $89/clip or $339 4-pack' },
              { value: 'titles-motion', label: 'Graphics & callouts', note: 'Lower thirds, text & pacing' },
              { value: 'full-support', label: 'Let’s discuss options', note: 'Tailored to your channel' }
            ]
          }
        ]
      },

      'editing/short-film': {
        id: 'editing/short-film',
        title: 'Video Editing · Short Film',
        eyebrow: 'VIDEO EDITING / SHORT FILM',
        backdropKey: 'editing',
        packageGroup: 'editing',
        defaultPackageId: 'short-film',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-editing',
        backLabel: 'Back to editing options',
        steps: [
          {
            id: 'stage',
            question: 'Where is your film right <em>now?</em>',
            intro: 'Quoted per milestone around our $85/hr benchmark, with 2 revision rounds included per milestone.',
            type: 'choice',
            options: [
              { value: 'raw-footage', label: 'Raw footage ready', note: 'Full assembly through final cut' },
              { value: 'rough-cut', label: 'Have a rough cut', note: 'Need pacing, polish & shaping' },
              { value: 'still-shooting', label: 'Still in production', note: 'Planning post-production ahead' },
              { value: 'finishing', label: 'Finishing & trailers', note: 'Final polish or teaser cut' }
            ]
          },
          {
            id: 'runtime',
            question: 'What is the target <em>runtime?</em>',
            intro: 'Helps us estimate edit schedule and review milestones.',
            type: 'choice',
            options: [
              { value: 'under-5', label: 'Under 5 minutes', note: 'Micro-short or proof of concept' },
              { value: '5-to-15', label: '5–15 minutes', note: 'Festival short film' },
              { value: '15-to-30', label: '15–30 minutes', note: 'Extended short or mini-doc' },
              { value: 'open', label: 'Still open', note: 'Let the story set the length' }
            ]
          },
          {
            id: 'timeline',
            question: 'Are you working toward a <em>deadline?</em>',
            intro: 'Next step prepares your quote request or call preview.',
            type: 'choice',
            options: [
              { value: 'festival-date', label: 'Specific festival or release date', note: 'Fixed milestone' },
              { value: 'this-month', label: 'Within a month', note: 'Steady turnaround' },
              { value: 'flexible', label: 'Flexible schedule', note: 'Focus on craft first' },
              { value: 'chat-first', label: 'Let’s talk scope first', note: 'Start with a conversation' }
            ]
          }
        ]
      },

      'editing/social': {
        id: 'editing/social',
        title: 'Video Editing · Social',
        eyebrow: 'VIDEO EDITING / SOCIAL',
        backdropKey: 'editing',
        packageGroup: 'editing',
        defaultPackageId: 'social',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/choose-editing',
        backLabel: 'Back to editing options',
        steps: [
          {
            id: 'volume',
            question: 'How many social clips do you <em>need?</em>',
            intro: 'Turn existing footage into sharp vertical edits for Reels, Shorts, or TikTok ($89 single / $339 4-clip batch).',
            type: 'choice',
            options: [
              { value: 'single', label: '1 spotlight clip', note: '$89 · 30–60s vertical cut' },
              { value: 'pack', label: '4-Clip Batch', note: '$339 · save vs single rate' },
              { value: 'ongoing', label: 'Ongoing weekly / monthly', note: 'Custom cadence quote' },
              { value: 'repurpose', label: 'Cutdowns from long video', note: 'Pull moments from YouTube/interviews' }
            ]
          },
          {
            id: 'style',
            question: 'What style fits your <em>audience?</em>',
            intro: 'Helps us match rhythm, captions, and pacing.',
            type: 'choice',
            options: [
              { value: 'clean-cinematic', label: 'Clean & cinematic', note: 'Visuals, music & smooth pacing' },
              { value: 'fast-captioned', label: 'Fast & captioned', note: 'Hooks, subtitles & retention cuts' },
              { value: 'property-highlight', label: 'Property or project reel', note: 'Showcasing a space or build' },
              { value: 'mix', label: 'Open to creative direction', note: 'Match what works best' }
            ]
          },
          {
            id: 'timeline',
            question: 'How soon do you want the first <em>draft?</em>',
            intro: 'Review your choices and pick a quote request or call next.',
            type: 'choice',
            options: [
              { value: '48-hours', label: 'Fast turnaround', note: 'Time-sensitive post' },
              { value: 'this-week', label: 'Within a week', note: 'Standard pace' },
              { value: 'recurring', label: 'Set a recurring schedule', note: 'Ongoing delivery rhythm' },
              { value: 'exploring', label: 'Just exploring', note: 'Planning ahead' }
            ]
          }
        ]
      },

      stock: {
        id: 'stock',
        title: 'Stock Footage',
        eyebrow: 'STOCK FOOTAGE',
        backdropKey: 'stock',
        hasCalculator: false,
        allowPackages: true,
        backHref: '#/',
        backLabel: 'Start over',
        steps: [
          {
            id: 'subject',
            question: 'What kind of footage are you <em>looking for?</em>',
            intro: '$35 for one clip, or $89 for 3 matching clips. Ask us which clips are available. A custom shot starts at $199 + tax.',
            type: 'choice',
            options: [
              { value: 'phoenix-cityscape', label: 'Phoenix & urban aerials', note: '$35 a clip · $89 for 3 matching clips · ask for availability', packageId: 'library-license' },
              { value: 'desert-landscape', label: 'Desert & natural landscapes', note: '$35 a clip · $89 for 3 matching clips · ask for availability', packageId: 'library-license' },
              { value: 'property-architecture', label: 'Architecture & local areas', note: '$35 a clip · $89 for 3 matching clips · ask for availability', packageId: 'library-license' },
              { value: 'custom-shot', label: 'Specific custom shot', note: 'From $199 + tax · dedicated flight', packageId: 'custom-clip' }
            ]
          },
          {
            id: 'usage',
            question: 'Where will the footage be <em>used?</em>',
            intro: 'Helps us match the right non-exclusive usage scope.',
            type: 'multi',
            options: [
              { value: 'web-social', label: 'Web or social content', note: 'YouTube, Reels & online video' },
              { value: 'commercial', label: 'Brand or commercial ad', note: 'Paid campaign or client spot' },
              { value: 'real-estate-local', label: 'Real estate or local promo', note: 'Area highlights & community context' },
              { value: 'film-doc', label: 'Film or documentary', note: 'Editorial or narrative project' }
            ]
          },
          {
            id: 'delivery',
            question: 'What format works <em>best?</em>',
            intro: 'Preview your summary and request a quote or call next.',
            type: 'choice',
            options: [
              { value: '4k-horizontal', label: '4K horizontal (16:9)', note: 'Standard widescreen delivery' },
              { value: 'vertical', label: 'Vertical (9:16)', note: 'Ready for mobile and social' },
              { value: 'both', label: 'Both orientations', note: 'Multi-platform coverage' },
              { value: 'flexible', label: 'Flexible / tell me what fits', note: 'Based on available clips' }
            ]
          }
        ]
      },

      /* Custom request page: explicitly NO calculator and NO fixed packages. */
      custom: {
        id: 'custom',
        title: 'Custom Request',
        eyebrow: 'CUSTOM REQUEST',
        backdropKey: 'custom',
        hasCalculator: false,
        allowPackages: false,
        backHref: '#/',
        backLabel: 'Start over',
        steps: [
          {
            id: 'direction',
            question: 'What are we <em>building together?</em>',
            intro: 'Every custom project starts with a conversation — no automated calculator, just a direct quote built around your goals.',
            type: 'choice',
            options: [
              { value: 'capture-and-edit', label: 'Capture + editing combined', note: 'End-to-end production' },
              { value: 'recurring-partner', label: 'Ongoing media partner', note: 'Monthly shoots or steady editing' },
              { value: 'multi-location', label: 'Multi-location or special shoot', note: 'Tailored logistics and shot list' },
              { value: 'open-idea', label: 'Something else entirely', note: 'Tell us what you have in mind' }
            ]
          },
          {
            id: 'timeline',
            question: 'What is your target <em>timeframe?</em>',
            intro: 'No commitment needed — just helps us know how soon to follow up.',
            type: 'choice',
            options: [
              { value: 'asap', label: 'Soon (next 1–2 weeks)', note: 'Active project' },
              { value: 'next-month', label: 'Within a month', note: 'Upcoming launch or shoot' },
              { value: 'planning', label: 'Planning ahead', note: 'Scoping a future idea' },
              { value: 'flexible', label: 'Completely flexible', note: 'Open conversation' }
            ]
          },
          {
            id: 'brief',
            question: 'Want to share a quick <em>project note?</em>',
            intro: 'Optional — jot down a few lines about your vision, or skip straight to the next step. Preview only: nothing is sent.',
            type: 'note',
            placeholder: 'Example: Looking to combine aerial exterior shots with a 60-second brand story edit for a Phoenix launch…',
            skipLabel: 'Skip for now'
          }
        ]
      }
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IM_DATA;
  }
  if (root) {
    root.IM_DATA = IM_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
