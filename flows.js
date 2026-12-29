/* Instrumental Media — One-Question-at-a-Time Service Flows
 * Standalone modular flow controller + renderer designed to plug cleanly into
 * index.html / style.css / app.js with zero build step.
 *
 * Key guarantees:
 * - One question at a time per service; URL hash updates at each step with no page reload.
 * - Custom request path has NO calculator and NO fixed package grid.
 * - Drone-first launch scope + clearly marked placeholder packages & booking terms.
 * - Preview only: no live form submission, no payment links, no external requests.
 */
(function (root) {
  'use strict';

  /* Typed free-text (such as Custom project notes) stays strictly in memory
   * and is never serialized into the URL hash.
   */
  var memoryNotes = {};

  function getMemoryNote(flowId, field) {
    return (memoryNotes[flowId] && memoryNotes[flowId][field]) || '';
  }

  function setMemoryNote(flowId, field, value) {
    if (!flowId || !field) return;
    if (!memoryNotes[flowId]) memoryNotes[flowId] = {};
    var text = String(value == null ? '' : value).trim();
    if (text) {
      memoryNotes[flowId][field] = text;
    } else {
      delete memoryNotes[flowId][field];
    }
  }

  function clearMemoryNotes(flowId) {
    if (flowId) {
      delete memoryNotes[flowId];
    } else {
      memoryNotes = {};
    }
  }

  function sanitizeParams(flow, params) {
    var clean = {};
    if (!flow || !params || !flow.steps) return clean;
    for (var i = 0; i < flow.steps.length; i++) {
      var step = flow.steps[i];
      if (step.type !== 'choice' && step.type !== 'multi' && step.type !== 'location') continue;
      if (!Object.prototype.hasOwnProperty.call(params, step.id)) continue;
      var rawVal = params[step.id];
      if (!rawVal) continue;
      if (step.type === 'multi') {
        var parts = String(rawVal).split(',');
        var kept = [];
        var seen = {};
        for (var j = 0; j < parts.length; j++) {
          var item = parts[j];
          if (!item || seen[item]) continue;
          if (findOption(step, item)) {
            seen[item] = true;
            kept.push(item);
          }
        }
        if (kept.length) clean[step.id] = kept.join(',');
      } else {
        if (findOption(step, rawVal)) {
          clean[step.id] = rawVal;
        }
      }
    }
    return clean;
  }

  function getData() {
    if (root && root.IM_DATA) return root.IM_DATA;
    if (typeof require === 'function') {
      try {
        return require('./data.js');
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeDecode(raw) {
    try {
      return decodeURIComponent(String(raw == null ? '' : raw).replace(/\+/g, ' '));
    } catch (_err) {
      return null;
    }
  }

  function safeDecodeValue(raw) {
    var decoded = safeDecode(raw);
    if (decoded !== null) return decoded;
    var parts = String(raw == null ? '' : raw).split(/,|%2c/i);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = safeDecode(parts[i]);
      if (p !== null && p !== '') out.push(p);
    }
    return out.length ? out.join(',') : null;
  }

  function parseQuery(queryString) {
    var params = {};
    if (!queryString) return params;
    var pairs = queryString.split('&');
    for (var i = 0; i < pairs.length; i++) {
      if (!pairs[i]) continue;
      var idx = pairs[i].indexOf('=');
      var rawKey = idx >= 0 ? pairs[i].slice(0, idx) : pairs[i];
      var rawVal = idx >= 0 ? pairs[i].slice(idx + 1) : '';
      var key = safeDecode(rawKey);
      var val = safeDecodeValue(rawVal);
      if (key && val !== null) params[key] = val;
    }
    return params;
  }

  function stringifyQuery(params) {
    if (!params) return '';
    var keys = Object.keys(params);
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = params[k];
      if (v === undefined || v === null || v === '') continue;
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
    }
    return parts.join('&');
  }

  function mergeParams(base, updates) {
    var out = {};
    var k;
    if (base) {
      for (k in base) {
        if (Object.prototype.hasOwnProperty.call(base, k) && base[k] !== '') {
          out[k] = base[k];
        }
      }
    }
    if (updates) {
      for (k in updates) {
        if (!Object.prototype.hasOwnProperty.call(updates, k)) continue;
        if (updates[k] === undefined || updates[k] === null || updates[k] === '') {
          delete out[k];
        } else {
          out[k] = String(updates[k]);
        }
      }
    }
    return out;
  }

  /* Match a hash string like:
   *   #/real-estate
   *   #/real-estate/2?coverage=drone-photos
   *   #/real-estate/summary?coverage=drone-photos&property=residential
   *   #/real-estate/quote?...
   *   #/real-estate/call?...
   *   #/editing/youtube/2?length=10-to-20
   * Returns null for routes owned by app.js ('', 'choose-editing', 'choose-capture', 'contact').
   */
  function parseHash(hash, data) {
    var cfg = data || getData();
    if (!cfg || !cfg.flows) return null;

    var cleaned = String(hash || '').replace(/^#\/?/, '');
    var qIndex = cleaned.indexOf('?');
    var pathPart = (qIndex >= 0 ? cleaned.slice(0, qIndex) : cleaned).replace(/\/+$/, '');
    var queryPart = qIndex >= 0 ? cleaned.slice(qIndex + 1) : '';
    var params = parseQuery(queryPart);

    if (!pathPart) return null;

    var flowIds = Object.keys(cfg.flows).sort(function (a, b) {
      return b.length - a.length;
    });

    for (var i = 0; i < flowIds.length; i++) {
      var id = flowIds[i];
      var flow = cfg.flows[id];
      if (pathPart === id) {
        return {
          flowId: id,
          stage: 'step',
          stepIndex: 0,
          params: sanitizeParams(flow, params)
        };
      }
      if (pathPart.indexOf(id + '/') === 0) {
        var rest = pathPart.slice(id.length + 1);
        var cleanParams = sanitizeParams(flow, params);
        if (rest === 'summary' || rest === 'quote' || rest === 'call') {
          return {
            flowId: id,
            stage: rest,
            stepIndex: -1,
            params: cleanParams
          };
        }
        if (/^[1-9][0-9]*$/.test(rest)) {
          var idx = parseInt(rest, 10) - 1;
          if (idx >= flow.steps.length) {
            return {
              flowId: id,
              stage: 'summary',
              stepIndex: -1,
              params: cleanParams
            };
          }
          return {
            flowId: id,
            stage: 'step',
            stepIndex: idx,
            params: cleanParams
          };
        }
      }
    }

    return null;
  }

  function buildHash(flowId, stageOrStepNum, params) {
    var base = '#/' + flowId;
    if (stageOrStepNum && stageOrStepNum !== 1 && stageOrStepNum !== '1') {
      base += '/' + stageOrStepNum;
    }
    var qs = stringifyQuery(params);
    return qs ? base + '?' + qs : base;
  }

  function findOption(step, value) {
    if (!step || !step.options || !value) return null;
    for (var i = 0; i < step.options.length; i++) {
      if (step.options[i].value === value) return step.options[i];
    }
    return null;
  }

  function resolvePlaceholderPackage(flow, params, data) {
    var cfg = data || getData();
    if (!cfg || !flow || !flow.allowPackages || flow.id === 'custom') return null;
    var groupKey = flow.packageGroup || flow.id;
    var group = cfg.placeholderPackages && cfg.placeholderPackages[groupKey];
    if (!group) return null;

    var chosenId = flow.defaultPackageId || null;
    for (var i = 0; i < flow.steps.length; i++) {
      var step = flow.steps[i];
      var opt = findOption(step, params && params[step.id]);
      if (!opt) continue;
      if (!chosenId && opt.packageId) {
        chosenId = opt.packageId;
      } else if (chosenId && opt.packageOverrides && opt.packageOverrides[chosenId]) {
        chosenId = opt.packageOverrides[chosenId];
      }
    }
    return chosenId && group[chosenId] ? group[chosenId] : null;
  }

  function collectAnswers(flow, params) {
    var answers = [];
    for (var i = 0; i < flow.steps.length; i++) {
      var step = flow.steps[i];
      if (step.type === 'choice' || step.type === 'multi') {
        var val = params && params[step.id];
        if (!val) continue;
        if (step.type === 'multi') {
          var selected = val.split(',').map(function (v) { return findOption(step, v); }).filter(Boolean);
          if (selected.length) answers.push({ stepIndex: i, stepId: step.id, label: selected.map(function (o) { return o.label; }).join(', '), note: '' });
          continue;
        }
        var opt = findOption(step, val);
        if (!opt) continue;
        answers.push({
          stepIndex: i,
          stepId: step.id,
          label: opt.label,
          note: opt.note ? opt.note : ''
        });
      } else if (step.type === 'location') {
        var locField = step.locationField || 'shoot_location';
        var locVal = getMemoryNote(flow.id, locField);
        var areaVal = params && params[step.id];
        var areaOpt = areaVal ? findOption(step, areaVal) : null;
        if (locVal) {
          answers.push({
            stepIndex: i,
            stepId: 'location',
            label: locVal,
            note: areaOpt ? 'Shoot location (kept in memory only)' : 'Shoot location (kept in memory only · travel to confirm)'
          });
        }
        if (areaOpt) {
          answers.push({
            stepIndex: i,
            stepId: step.id,
            label: areaOpt.label,
            note: areaOpt.note ? areaOpt.note : ''
          });
        } else if (!locVal) {
          answers.push({
            stepIndex: i,
            stepId: 'location',
            label: 'Shoot location not entered yet',
            note: 'Travel to confirm'
          });
        }
      } else {
        var noteVal = getMemoryNote(flow.id, step.id);
        if (!noteVal) continue;
        answers.push({
          stepIndex: i,
          stepId: step.id,
          label: noteVal,
          note: 'Project note (kept in memory only)'
        });
      }
    }
    return answers;
  }

  function getBackHref(parsed, flow) {
    if (parsed.stage === 'step') {
      if (parsed.stepIndex > 0) {
        return buildHash(flow.id, parsed.stepIndex, parsed.params);
      }
      return flow.backHref || '#/';
    }
    if (parsed.stage === 'summary') {
      return buildHash(flow.id, flow.steps.length, parsed.params);
    }
    if (parsed.stage === 'quote' || parsed.stage === 'call') {
      return buildHash(flow.id, 'summary', parsed.params);
    }
    return '#/';
  }

  function getBackLabel(parsed, flow) {
    if (parsed.stage === 'step') {
      if (parsed.stepIndex > 0) return 'Previous question';
      return flow.backLabel || 'Start over';
    }
    if (parsed.stage === 'summary') return 'Previous question';
    if (parsed.stage === 'quote' || parsed.stage === 'call') return 'Back to project recap';
    return 'Start over';
  }

  function formatMoney(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function formatRange(minVal, maxVal) {
    return minVal === maxVal ? formatMoney(minVal) : formatMoney(minVal) + '–' + formatMoney(maxVal);
  }

  function resolveTravel(p) {
    if (p.area === 'phoenix-metro') {
      return {
        fee: 0,
        custom: false,
        unconfirmed: false,
        line: { label: 'Travel (Provisional · Within 20 miles of Phoenix)', amount: '$0' },
        exclusion: null
      };
    }
    if (p.area === 'outer-21-35') {
      return {
        fee: 25,
        custom: false,
        unconfirmed: false,
        line: { label: 'Travel (Provisional · 21–35 miles from Phoenix)', amount: '+$25' },
        exclusion: null
      };
    }
    if (p.area === 'outer-36-50') {
      return {
        fee: 45,
        custom: false,
        unconfirmed: false,
        line: { label: 'Travel (Provisional · 36–50 miles from Phoenix)', amount: '+$45' },
        exclusion: null
      };
    }
    if (p.area === 'other-az') {
      return {
        fee: 0,
        custom: true,
        unconfirmed: false,
        line: { label: 'Travel (Provisional · Over 50 miles / Elsewhere in AZ)', amount: '$0.70/mi RT or custom quote' },
        exclusion: 'travel beyond 50 miles'
      };
    }
    return {
      fee: 0,
      custom: true,
      unconfirmed: true,
      line: { label: 'Travel (Location to confirm)', amount: 'Travel to confirm' },
      exclusion: 'travel (exact road distance confirmed from project address)'
    };
  }

  function isCaptureFlow(flow, params) {
    if (!flow) return false;
    if (flow.id === 'real-estate' || flow.id === 'real-estate/aerial' || flow.id === 'videography') return true;
    if (flow.id === 'stock' && params && params.subject === 'custom-shot') return true;
    return false;
  }

  function buildEstimate(flow, params, pkg) {
    var p = params || {};
    var id = flow.id;
    var lines = [];
    var includes = pkg && pkg.deliverables ? pkg.deliverables.slice() : [];
    var exclusions = [];
    var confirmLine = 'Final price confirmed before booking.';
    var provisionalTravelNote = 'Travel distance is provisional until exact road distance is calculated from our Phoenix base. ';

    if (id === 'custom') {
      return {
        kind: 'custom',
        badge: 'CUSTOM QUOTE · NO CALCULATOR',
        headline: 'Custom estimate required',
        serviceName: 'Tailored scope, quoted directly',
        lines: [],
        summary: 'Custom and multi-service scopes do not use a fixed calculator. Share your goals and deliverables so we can prepare a written estimate.',
        includes: [],
        note: 'Pricing depends on capture time, editing scope, deliverables, and travel. ' + confirmLine
      };
    }

    if (id === 'real-estate' || id === 'real-estate/aerial') {
      if (!pkg) {
        return {
          kind: 'custom',
          badge: 'CUSTOM ESTIMATE REQUIRED',
          headline: 'Custom estimate required',
          serviceName: 'Real Estate Aerial Coverage',
          lines: [],
          summary: 'Select a launch aerial package or describe your property scope so we can confirm pricing.',
          includes: [],
          note: 'No package selected for automatic estimate. ' + confirmLine
        };
      }
      var reTravel = resolveTravel(p);
      if (pkg.id === 'interior-by-request') {
        return {
          kind: 'custom',
          badge: pkg.availabilityLabel,
          headline: 'Custom estimate required',
          serviceName: pkg.name,
          lines: [
            { label: 'Full-Service Listing Package (by request)', amount: 'Planned $299–$549 + tax' },
            reTravel.line
          ],
          summary: 'Full-service ground + aerial packages are currently by request while our interior camera kit comes online, so an exact estimate requires your property size and scope.',
          includes: includes,
          note: provisionalTravelNote + 'Excludes applicable Arizona tax and any travel beyond 20 miles. ' + confirmLine
        };
      }

      var rePrices = { 'drone-photos': 179, 'drone-photo-video': 249, 'vacant-lot': 219 };
      var basePrice = rePrices[pkg.id];
      if (!basePrice) {
        return {
          kind: 'custom',
          badge: pkg.availabilityLabel,
          headline: 'Custom estimate required',
          serviceName: pkg.name,
          lines: [],
          summary: pkg.summary,
          includes: includes,
          note: 'Scope-dependent pricing. ' + confirmLine
        };
      }

      lines.push({ label: pkg.name, amount: formatMoney(basePrice) });
      lines.push(reTravel.line);
      if (reTravel.exclusion) exclusions.push(reTravel.exclusion);

      exclusions.unshift('applicable Arizona tax');
      var totalLabel = reTravel.unconfirmed
        ? 'Estimated project total: ' + formatMoney(basePrice) + ' + travel + applicable tax'
        : reTravel.custom
        ? 'Estimated project total: ' + formatMoney(basePrice) + ' + travel + tax'
        : 'Estimated project total: ' + formatMoney(basePrice + reTravel.fee) + ' + tax';

      return {
        kind: 'estimate',
        badge: pkg.availabilityLabel,
        headline: totalLabel,
        serviceName: pkg.name,
        lines: lines,
        summary: pkg.summary,
        includes: includes,
        note: provisionalTravelNote + 'Excludes ' + exclusions.join(' and ') + '. ' + confirmLine
      };
    }

    if (id === 'videography') {
      var vidPrices = { 'recurring-progress': 349, 'ground-capture': 449, 'ground-plus-aerial': 899 };
      var vBase = pkg && vidPrices[pkg.id];
      if (!vBase) {
        return {
          kind: 'custom',
          badge: 'CUSTOM ESTIMATE REQUIRED',
          headline: 'Custom estimate required',
          serviceName: pkg ? pkg.name : 'Videography Production',
          lines: [],
          summary: pkg ? pkg.summary : 'Share your production details for a tailored quote.',
          includes: includes,
          note: 'Pricing depends on shoot duration, aerial needs, and travel. ' + confirmLine
        };
      }
      var vMin = vBase;
      var vMax = vBase;
      lines.push({ label: pkg.name, amount: formatMoney(vBase) });

      if (pkg.id === 'recurring-progress') {
        lines.push({ label: 'Exterior aerial capture', amount: 'Included' });
      } else if (p.aerial === 'ground-plus-aerial') {
        vMin += 89;
        vMax += 169;
        lines.push({ label: 'Same-visit aerial upgrade (photos / video / both)', amount: '+$89–$169' });
      } else if (p.aerial === 'ground-only') {
        lines.push({ label: 'Same-visit aerial upgrade', amount: 'None ($0)' });
      } else if (p.aerial === 'aerial-focused' || p.aerial === 'not-sure') {
        lines.push({ label: 'Same-visit aerial upgrade (optional)', amount: 'Optional +$89–$169' });
        exclusions.push('optional aerial add-on if selected');
      }

      var vidTravel = resolveTravel(p);
      vMin += vidTravel.fee;
      vMax += vidTravel.fee;
      lines.push(vidTravel.line);
      if (vidTravel.exclusion) exclusions.push(vidTravel.exclusion);

      exclusions.unshift('applicable tax');
      if (p.cadence === 'recurring') {
        exclusions.push('multi-visit schedule adjustments');
      }

      var vidHeadline = vidTravel.unconfirmed
        ? 'Estimated project total: ' + formatRange(vMin, vMax) + ' + travel + applicable tax'
        : vidTravel.custom
        ? 'Estimated project total: ' + formatRange(vMin, vMax) + ' + travel + tax'
        : 'Estimated project total: ' + formatRange(vMin, vMax) + ' + tax';

      return {
        kind: 'estimate',
        badge: pkg.availabilityLabel,
        headline: vidHeadline,
        serviceName: pkg.name,
        lines: lines,
        summary: pkg.summary,
        includes: includes,
        note: provisionalTravelNote + 'Excludes ' + exclusions.join(', ') + '. ' + confirmLine
      };
    }

    if (id === 'editing/youtube') {
      var extrasList = p.extras ? p.extras.split(',').filter(Boolean) : [];
      var hasShorts = extrasList.indexOf('short-cutdowns') >= 0;
      var hasTitles = extrasList.indexOf('titles-motion') >= 0;
      var hasSupport = extrasList.indexOf('full-support') >= 0;

      if (p.length === '20-plus') {
        lines.push({ label: 'YouTube Edit (20+ min finished video)', amount: 'Custom quote' });
        if (hasShorts) lines.push({ label: 'Vertical Shorts cutdowns', amount: '+$89 (1 clip) to +$339 (4-pack)' });
        if (hasTitles) lines.push({ label: 'Graphics & callouts', amount: 'Quoted on scope' });
        if (hasSupport) lines.push({ label: 'Channel support options', amount: 'Quoted on scope' });
        lines.push({ label: 'Travel (Remote editing)', amount: '$0' });
        return {
          kind: 'custom',
          badge: 'VIDEO EDITING · CUSTOM SCOPE',
          headline: 'Custom estimate required',
          serviceName: 'YouTube Video Editing (20+ min)',
          lines: lines,
          summary: 'Finished videos over 20 minutes are quoted from your actual raw footage volume and edit complexity rather than a fixed tier.',
          includes: ['Pacing, retention cut, clean audio, and color pass', '2 revision rounds included ($65/hr for extra rounds)'],
          note: 'Remote editing carries $0 travel. ' + confirmLine
        };
      }

      var ytMap = {
        'under-10': { name: 'YouTube Standard Edit (<=10 min)', price: 299, suffix: '', inc: ['Up to 10 min finished video (up to 60 min raw)', 'Pacing, sound balance, and color pass', '2 revision rounds included ($65/hr for extra rounds)'] },
        '10-to-20': { name: 'YouTube Feature Edit (10–20 min)', price: 399, suffix: '', inc: ['10–20 min finished video (up to 90 min raw)', 'Pacing, sound balance, and color pass', '2 revision rounds included ($65/hr for extra rounds)'] },
        series: { name: 'YouTube Monthly 4-Video Pack', price: 1136, suffix: '/mo', inc: ['4x Standard edits per month (<=10 min each) · $1,076/mo with a 3-month minimum', 'Consistent pacing, audio, and color across uploads', '2 revision rounds per video included ($65/hr for extra rounds)'] }
      };
      var ytTier = ytMap[p.length] || ytMap['under-10'];
      lines.push({ label: ytTier.name, amount: formatMoney(ytTier.price) + ytTier.suffix });

      var yMin = ytTier.price;
      var yMax = ytTier.price;
      if (hasShorts) {
        if (!ytTier.suffix) {
          yMin += 89;
          yMax += 339;
        }
        lines.push({ label: 'Vertical Shorts cutdowns (1 clip to 4-pack)', amount: '+$89–$339' });
      }
      if (hasTitles) {
        lines.push({ label: 'Graphics & callouts', amount: 'Quoted on scope' });
        exclusions.push('custom graphics/callouts');
      }
      if (hasSupport) {
        lines.push({ label: 'Channel support options', amount: 'Quoted on scope' });
        exclusions.push('additional channel support');
      }
      lines.push({ label: 'Travel (Remote editing)', amount: '$0' });

      var isStandardCap = p.length !== '10-to-20';
      if (isStandardCap && p.footage === 'medium') {
        exclusions.push('raw footage above the 60-min Standard cap (30–90 min selected)');
      } else if (isStandardCap && p.footage === 'heavy') {
        exclusions.push('raw footage above the 60-min Standard cap (90+ min selected)');
      } else if (!isStandardCap && p.footage === 'heavy') {
        exclusions.push('raw footage above the 90-min Feature cap (90+ min selected)');
      }

      var ytHeadline = ytTier.suffix
        ? 'Estimated project total: ' + formatMoney(ytTier.price) + '/mo' + (hasShorts ? ' + $89–$339 Shorts' : '')
        : 'Estimated project total: ' + formatRange(yMin, yMax);
      if (hasTitles || hasSupport) ytHeadline += ' + custom extras';

      var ytNote = exclusions.length
        ? 'Does not include ' + exclusions.join(' or ') + '. Remote editing carries $0 travel. Applicable tax, if any, and final price confirmed before booking.'
        : 'Remote editing — $0 travel. Applicable tax, if any, and final price confirmed before booking.';

      return {
        kind: 'estimate',
        badge: pkg ? pkg.availabilityLabel : 'VIDEO EDITING · REMOTE',
        headline: ytHeadline,
        serviceName: ytTier.name,
        lines: lines,
        summary: pkg ? pkg.summary : 'Remote YouTube editing focused on pacing, sound, and color.',
        includes: ytTier.inc,
        note: ytNote
      };
    }

    if (id === 'editing/social') {
      if (p.volume === 'ongoing') {
        return {
          kind: 'custom',
          badge: 'VIDEO EDITING · CUSTOM CADENCE',
          headline: 'Custom estimate required',
          serviceName: 'Ongoing Social Content Editing',
          lines: [
            { label: 'Ongoing weekly / monthly social package', amount: 'Custom quote' },
            { label: 'Travel (Remote editing)', amount: '$0' }
          ],
          summary: 'Recurring weekly or monthly social editing is quoted directly around your clip count and posting schedule.',
          includes: ['Vertical 9:16 cuts paced for Reels, Shorts, and TikTok', '2 revision rounds per delivery included'],
          note: 'Reference rates: $89 single clip or $339 per 4-clip batch. Applicable tax, if any, and final price confirmed before booking.'
        };
      }
      if (p.volume === 'single') {
        lines.push({ label: 'Single Social Reel / Short (30–60s)', amount: '$89' });
        lines.push({ label: 'Travel (Remote editing)', amount: '$0' });
        return {
          kind: 'estimate',
          badge: pkg ? pkg.availabilityLabel : 'VIDEO EDITING · REMOTE',
          headline: 'Estimated project total: $89',
          serviceName: 'Single Social Reel / Short',
          lines: lines,
          summary: pkg ? pkg.summary : '',
          includes: ['1 finished 30–60s vertical 9:16 cut (paid in full up front)', '2 revision rounds included ($65/hr for extra rounds)'],
          note: 'Remote editing — $0 travel. Applicable tax, if any, and final price confirmed before booking.'
        };
      }
      if (p.volume === 'pack') {
        lines.push({ label: 'Social 4-Clip Batch (4x 30–60s vertical cuts)', amount: '$339' });
        lines.push({ label: 'Travel (Remote editing)', amount: '$0' });
        return {
          kind: 'estimate',
          badge: pkg ? pkg.availabilityLabel : 'VIDEO EDITING · REMOTE',
          headline: 'Estimated project total: $339',
          serviceName: 'Social 4-Clip Batch',
          lines: lines,
          summary: pkg ? pkg.summary : '',
          includes: ['4 finished 30–60s vertical edits with hooks & captions', '2 revision rounds included ($65/hr for extra rounds)'],
          note: 'Remote editing — $0 travel. Applicable tax, if any, and final price confirmed before booking.'
        };
      }
      lines.push({ label: 'Long-form cutdowns (1 clip to 4-clip batch)', amount: '$89–$339' });
      lines.push({ label: 'Travel (Remote editing)', amount: '$0' });
      return {
        kind: 'estimate',
        badge: pkg ? pkg.availabilityLabel : 'VIDEO EDITING · REMOTE',
        headline: 'Estimated project total: $89–$339',
        serviceName: 'Social Cutdowns from Long Video',
        lines: lines,
        summary: 'Pricing depends on whether you want a single spotlight cut ($89) or a 4-clip batch ($339).',
        includes: includes,
        note: 'Exact clip count and scope confirmed before booking. Remote editing — $0 travel. Applicable tax, if any, and final price confirmed before booking.'
      };
    }

    if (id === 'editing/short-film') {
      return {
        kind: 'custom',
        badge: 'VIDEO EDITING · MILESTONE QUOTE',
        headline: 'Custom estimate required',
        serviceName: 'Short Film Editing',
        lines: [
          { label: 'Milestone flat quote (anchored at $85/hr)', amount: 'Quoted from runtime & stage' },
          { label: 'Travel (Remote editing)', amount: '$0' }
        ],
        summary: 'Short films vary widely by footage ratio, runtime, and edit stage, so we quote a clear flat milestone price after reviewing your project.',
        includes: includes,
        note: 'No fixed calculator — quoted from your runtime and footage. ' + confirmLine
      };
    }

    if (id === 'stock') {
      if (pkg && pkg.id === 'custom-clip') {
        lines.push({ label: 'Custom Stock Shot Request (dedicated drone flight)', amount: '$199' });
        lines.push({ label: 'Travel (Shoot location to confirm)', amount: 'Travel to confirm' });
        return {
          kind: 'estimate',
          badge: pkg.availabilityLabel,
          headline: 'Estimated project total: $199 + travel + applicable tax',
          serviceName: pkg.name,
          lines: lines,
          summary: pkg.summary,
          includes: includes,
          note: provisionalTravelNote + 'Share your shoot address or area on the quote screen ($0 within 20 mi, $25 21–35 mi, $45 36–50 mi, $0.70/mi RT beyond 50 mi). Excludes applicable Arizona tax. ' + confirmLine
        };
      }
      lines.push({ label: 'Planned catalog clip rates (pending clip availability)', amount: '$35 single · $89 3-clip pack' });
      lines.push({ label: 'Travel (Digital delivery)', amount: '$0' });
      return {
        kind: 'custom',
        badge: 'STOCK FOOTAGE · PLANNED CATALOG (INQUIRY)',
        headline: 'Footage inquiry required',
        serviceName: pkg ? pkg.name : 'Phoenix & Desert Stock Clip Inquiry',
        lines: lines,
        summary: 'Our local stock catalog is currently being built (planned rates: $35 single 4K clip or $89 3-clip pack). Submit a footage inquiry to check clip availability or request a custom capture ($199 + tax).',
        includes: [
          'Planned rate: $35 single 4K clip · $89 3-clip sequence pack (pending library availability)',
          'Availability and non-exclusive commercial/web usage terms confirmed on inquiry',
          'Dedicated custom capture available from $199 + tax if a shot is not yet in catalog'
        ],
        note: 'Catalog clips are planned and subject to current rights-cleared library availability. ' + confirmLine
      };
    }

    return {
      kind: 'custom',
      badge: 'CUSTOM ESTIMATE REQUIRED',
      headline: 'Custom estimate required',
      serviceName: pkg ? pkg.name : flow.title,
      lines: [],
      summary: pkg ? pkg.summary : 'Share your project details for a clear written quote.',
      includes: includes,
      note: confirmLine
    };
  }

  function formatSummaryText(flow, params, mode, data) {
    var cfg = data || getData();
    var lines = [];
    lines.push('Instrumental Media — ' + flow.title + (mode === 'call' ? ' (Call Request Preview)' : ' (Quote Request Preview)'));
    var answers = collectAnswers(flow, params);
    for (var i = 0; i < answers.length; i++) {
      lines.push('- ' + answers[i].stepId + ': ' + answers[i].label);
    }
    if (flow.id === 'stock' && params && params.subject === 'custom-shot') {
      var stockLoc = getMemoryNote(flow.id, 'shoot_location');
      lines.push('- location: ' + (stockLoc || 'Shoot location not entered yet (travel to confirm)'));
    }
    var pkg = resolvePlaceholderPackage(flow, params, cfg);
    var est = buildEstimate(flow, params, pkg);
    lines.push('- ' + est.headline);
    for (var j = 0; j < est.lines.length; j++) {
      lines.push('  * ' + est.lines[j].label + ': ' + est.lines[j].amount);
    }
    lines.push('Note: Draft only — not submitted. Final price confirmed before booking.');
    return lines.join('\n');
  }

  function renderProgress(flow, stepIndex, totalSteps) {
    var current = stepIndex + 1;
    var pct = Math.round((current / totalSteps) * 100);
    return (
      '<div class="im-progress" aria-label="Step ' + current + ' of ' + totalSteps + '">' +
      '<span class="im-progress-text">QUESTION 0' + current + ' / 0' + totalSteps + '</span>' +
      '<span class="im-progress-track"><span class="im-progress-bar" style="width:' + pct + '%"></span></span>' +
      '</div>'
    );
  }

  function renderChoiceStep(flow, parsed, step) {
    var total = flow.steps.length;
    var nextTarget = parsed.stepIndex + 1 < total ? parsed.stepIndex + 2 : 'summary';
    var selectedVal = parsed.params[step.id] || '';
    var cardsHtml = step.options
      .map(function (opt, idx) {
        var href = opt.jumpTo
          ? opt.jumpTo
          : buildHash(flow.id, nextTarget, mergeParams(parsed.params, objPair(step.id, opt.value)));
        var selectedClass = selectedVal === opt.value ? ' is-selected' : '';
        var noteHtml = opt.note ? '<span class="im-choice-note">' + escapeHtml(opt.note) + '</span>' : '';
        return (
          '<a class="choice' + selectedClass + '" href="' + escapeHtml(href) + '">' +
          '<span class="choice-top"><span>0' + (idx + 1) + ' /</span><span>↗</span></span>' +
          '<strong>' + escapeHtml(opt.label) + '</strong>' +
          noteHtml +
          '</a>'
        );
      })
      .join('');

    return (
      '<section>' +
      '<div class="eyebrow">' + escapeHtml(flow.eyebrow) + '</div>' +
      renderProgress(flow, parsed.stepIndex, total) +
      '<h1>' + step.question + '</h1>' +
      '<p class="intro">' + escapeHtml(step.intro) + '</p>' +
      '<div class="choices">' + cardsHtml + '</div>' +
      '</section>'
    );
  }

  function renderMultiStep(flow, parsed, step) {
    var total = flow.steps.length;
    var next = parsed.stepIndex + 1 < total ? parsed.stepIndex + 2 : 'summary';
    var selected = (parsed.params[step.id] || '').split(',');
    var options = step.options.map(function (opt, idx) {
      return '<label class="choice im-multi-choice"><span class="choice-top"><span>0' + (idx + 1) + ' /</span><input type="checkbox" name="selection" value="' + escapeHtml(opt.value) + '"' + (selected.indexOf(opt.value) >= 0 ? ' checked' : '') + '></span><strong>' + escapeHtml(opt.label) + '</strong>' + (opt.note ? '<span class="im-choice-note">' + escapeHtml(opt.note) + '</span>' : '') + '</label>';
    }).join('');
    return '<section><div class="eyebrow">' + escapeHtml(flow.eyebrow) + '</div>' + renderProgress(flow, parsed.stepIndex, total) + '<h1>' + step.question + '</h1><p class="intro">' + escapeHtml(step.intro) + ' Select all that apply.</p><form data-im-multi data-flow="' + escapeHtml(flow.id) + '" data-field="' + escapeHtml(step.id) + '" data-next="' + next + '"><div class="choices">' + options + '</div><div class="actions"><button class="button" type="submit">Continue ↗</button></div><p class="im-feedback" aria-live="polite"></p></form></section>';
  }

  function renderLocationStep(flow, parsed, step) {
    var total = flow.steps.length;
    var nextTarget = parsed.stepIndex + 1 < total ? parsed.stepIndex + 2 : 'summary';
    var locField = step.locationField || 'shoot_location';
    var currentLoc = getMemoryNote(flow.id, locField);
    var selectedArea = parsed.params[step.id] || '';
    var skipParams = mergeParams(parsed.params, objPair(step.id, ''));
    var skipHref = buildHash(flow.id, nextTarget, skipParams);

    var bandCards = (step.options || [])
      .map(function (opt, idx) {
        var isChecked = selectedArea === opt.value;
        return (
          '<label class="choice im-multi-choice im-location-choice">' +
          '<span class="choice-top"><span>0' + (idx + 1) + ' /</span>' +
          '<input type="radio" name="area" value="' + escapeHtml(opt.value) + '"' + (isChecked ? ' checked' : '') + '>' +
          '</span>' +
          '<strong>' + escapeHtml(opt.label) + '</strong>' +
          (opt.note ? '<span class="im-choice-note">' + escapeHtml(opt.note) + '</span>' : '') +
          '</label>'
        );
      })
      .join('');

    return (
      '<section>' +
      '<div class="eyebrow">' + escapeHtml(flow.eyebrow) + '</div>' +
      renderProgress(flow, parsed.stepIndex, total) +
      '<h1>' + step.question + '</h1>' +
      '<p class="intro">' + escapeHtml(step.intro) + '</p>' +
      '<form class="im-location-form" data-im-location-form data-flow="' + escapeHtml(flow.id) + '" data-field="' + escapeHtml(step.id) + '" data-loc-field="' + escapeHtml(locField) + '" data-next="' + escapeHtml(String(nextTarget)) + '">' +
      '<div class="im-location-box">' +
      '<label class="im-label" for="im-location-input">Project address, or city / ZIP (kept in memory only — never in the URL)</label>' +
      '<input id="im-location-input" class="im-input" type="text" maxlength="160" autocomplete="off" placeholder="' + escapeHtml(step.placeholder || '') + '" value="' + escapeHtml(currentLoc) + '">' +
      '<p class="im-location-hint">Optional: select a provisional distance band below to preview the travel fee, or leave unselected to show “Travel to confirm” until exact road distance is calculated.</p>' +
      '</div>' +
      '<fieldset class="im-location-fieldset">' +
      '<legend class="im-label">Provisional travel band (optional in preview)</legend>' +
      '<div class="choices">' + bandCards + '</div>' +
      '</fieldset>' +
      '<div class="actions">' +
      '<button type="submit" class="button">Continue ↗</button>' +
      '<a class="button secondary" data-im-skip-location data-flow="' + escapeHtml(flow.id) + '" data-loc-field="' + escapeHtml(locField) + '" href="' + escapeHtml(skipHref) + '">' + escapeHtml(step.skipLabel || 'Skip for now') + '</a>' +
      '</div>' +
      '</form>' +
      '</section>'
    );
  }

  function renderNoteStep(flow, parsed, step) {
    var total = flow.steps.length;
    var nextTarget = parsed.stepIndex + 1 < total ? parsed.stepIndex + 2 : 'summary';
    var currentNote = getMemoryNote(flow.id, step.id);
    var skipHref = buildHash(flow.id, nextTarget, parsed.params);

    return (
      '<section class="details">' +
      '<div class="eyebrow">' + escapeHtml(flow.eyebrow) + '</div>' +
      renderProgress(flow, parsed.stepIndex, total) +
      '<h1>' + step.question + '</h1>' +
      '<p class="intro">' + escapeHtml(step.intro) + '</p>' +
      '<form class="im-note-form" data-im-note-form data-flow="' + escapeHtml(flow.id) + '" data-field="' + escapeHtml(step.id) + '" data-next="' + escapeHtml(String(nextTarget)) + '">' +
      '<label class="im-label" for="im-step-note">Project brief (optional · kept in memory only, not in the URL)</label>' +
      '<textarea id="im-step-note" class="im-textarea" rows="4" maxlength="400" placeholder="' + escapeHtml(step.placeholder || '') + '">' + escapeHtml(currentNote) + '</textarea>' +
      '<div class="actions">' +
      '<button type="submit" class="button">Continue to recap ↗</button>' +
      '<a class="button secondary" data-im-skip-note data-flow="' + escapeHtml(flow.id) + '" data-field="' + escapeHtml(step.id) + '" href="' + escapeHtml(skipHref) + '">' + escapeHtml(step.skipLabel || 'Skip') + '</a>' +
      '</div>' +
      '</form>' +
      '</section>'
    );
  }

  function renderTermsBlock(cfg) {
    var terms = cfg.bookingTermsPlaceholder;
    if (!terms || !terms.items) return '';
    var rows = terms.items
      .map(function (item) {
        return (
          '<li><strong>' + escapeHtml(item.label) + ':</strong> ' + escapeHtml(item.text) + '</li>'
        );
      })
      .join('');

    return (
      '<details class="im-terms">' +
      '<summary>' + escapeHtml(terms.badge) + '</summary>' +
      '<p class="im-terms-note">' + escapeHtml(terms.summaryNote) + '</p>' +
      '<ul class="im-terms-list">' + rows + '</ul>' +
      '</details>'
    );
  }

  function renderSummaryStage(flow, parsed, cfg) {
    var answers = collectAnswers(flow, parsed.params);
    var pkg = resolvePlaceholderPackage(flow, parsed.params, cfg);
    var quoteHref = buildHash(flow.id, 'quote', parsed.params);
    var callHref = buildHash(flow.id, 'call', parsed.params);

    var answerRows = answers.length
      ? '<ul class="im-summary-list">' +
        answers
          .map(function (ans) {
            var editHref = buildHash(flow.id, ans.stepIndex + 1, parsed.params);
            return (
              '<li>' +
              '<span><strong>' + escapeHtml(ans.label) + '</strong>' +
              (ans.note ? ' <span class="im-muted">· ' + escapeHtml(ans.note) + '</span>' : '') +
              '</span>' +
              '<a class="im-edit-link" href="' + escapeHtml(editHref) + '">Change</a>' +
              '</li>'
            );
          })
          .join('') +
        '</ul>'
      : '<p class="intro">No answers selected yet — you can still request a quote or arrange a call below.</p>';

    var est = buildEstimate(flow, parsed.params, pkg);
    var breakdownHtml = est.lines.length
      ? '<ul class="im-estimate-lines">' +
        est.lines
          .map(function (row) {
            return '<li><span>' + escapeHtml(row.label) + '</span><strong>' + escapeHtml(row.amount) + '</strong></li>';
          })
          .join('') +
        '</ul>'
      : '';
    var delivHtml = est.includes.length
      ? '<ul class="im-package-list">' +
        est.includes
          .map(function (d) {
            return '<li>' + escapeHtml(d) + '</li>';
          })
          .join('') +
        '</ul>'
      : '';
    var packageCard =
      '<div class="im-package-card">' +
      '<div class="pill">' + escapeHtml(est.badge) + '</div>' +
      '<p class="im-package-price">' + escapeHtml(est.headline) + '</p>' +
      '<h2>' + escapeHtml(est.serviceName) + '</h2>' +
      breakdownHtml +
      (est.summary ? '<p class="im-package-summary">' + escapeHtml(est.summary) + '</p>' : '') +
      delivHtml +
      '<p class="im-estimate-note">' + escapeHtml(est.note) + '</p>' +
      '</div>';

    return (
      '<section class="details">' +
      '<div class="eyebrow">' + escapeHtml(flow.eyebrow) + ' / RECAP</div>' +
      '<h1>Here is where we <em>landed.</em></h1>' +
      '<p class="intro">Review your estimate and selections below, then request this quote or arrange a quick call.</p>' +
      packageCard +
      '<div class="actions">' +
      '<a class="button" href="' + escapeHtml(quoteHref) + '">Request this quote ↗</a>' +
      '<a class="button secondary" href="' + escapeHtml(callHref) + '">Arrange a call ↗</a>' +
      '</div>' +
      answerRows +
      renderTermsBlock(cfg) +
      '<p class="notice">' + escapeHtml(cfg.meta.placeholderDisclaimer) + '</p>' +
      '</section>'
    );
  }

  function renderEndpointStage(flow, parsed, cfg) {
    var isCall = parsed.stage === 'call';
    var headline = isCall
      ? 'Let’s arrange a <em>quick call.</em>'
      : 'Ready to request a <em>quote.</em>';
    var intro = isCall
      ? 'Preview of the call-request handoff. Contact intake and scheduling are not connected in this draft.'
      : 'Preview of the quote-request handoff. Quote submission and invoicing are not connected in this draft.';
    var altStage = isCall ? 'quote' : 'call';
    var altLabel = isCall ? 'Switch to quote request' : 'Switch to arrange a call';
    var altHref = buildHash(flow.id, altStage, parsed.params);
    var recapText = formatSummaryText(flow, parsed.params, parsed.stage, cfg);
    var showLocationInput = isCaptureFlow(flow, parsed.params);
    var currentLoc = showLocationInput ? getMemoryNote(flow.id, 'shoot_location') : '';
    var locationInputHtml = showLocationInput
      ? '<div class="im-field-full"><label class="im-label" for="im-location-preview">Project address, or city / ZIP (preview field — kept in memory only, not sent)</label><input id="im-location-preview" class="im-input" type="text" maxlength="160" autocomplete="off" placeholder="e.g., 1234 E Camelback Rd, Phoenix, AZ 85014 — or Scottsdale / 85251" value="' + escapeHtml(currentLoc) + '"></div>'
      : '';

    return (
      '<section class="details">' +
      '<div class="eyebrow">' + escapeHtml(flow.eyebrow) + ' / ' + (isCall ? 'ARRANGE A CALL' : 'QUOTE REQUEST') + '</div>' +
      '<h1>' + headline + '</h1>' +
      '<p class="intro">' + escapeHtml(intro) + '</p>' +
      '<div class="pill">' + escapeHtml(cfg.meta.previewBadge) + '</div>' +
      '<form class="im-contact-preview" data-im-preview-form data-flow="' + escapeHtml(flow.id) + '" data-stage="' + escapeHtml(parsed.stage) + '">' +
      '<div class="im-field-row">' +
      '<div><label class="im-label" for="im-name">Your name (preview field)</label><input id="im-name" class="im-input" type="text" placeholder="Jordan Taylor" autocomplete="off"></div>' +
      '<div><label class="im-label" for="im-contact">' + (isCall ? 'Phone or email (preview field)' : 'Email address (preview field)') + '</label><input id="im-contact" class="im-input" type="text" placeholder="' + (isCall ? '(602) 555-0100 or email' : 'you@example.com') + '" autocomplete="off"></div>' +
      '</div>' +
      locationInputHtml +
      '<label class="im-label" for="im-recap-box">Captured project summary</label>' +
      '<textarea id="im-recap-box" class="im-textarea" rows="5" readonly>' + escapeHtml(recapText) + '</textarea>' +
      '<div class="actions">' +
      '<button type="submit" class="button">' + (isCall ? 'Preview call request ↗' : 'Preview quote request ↗') + '</button>' +
      '<button type="button" class="button secondary" data-im-copy>Copy project summary</button>' +
      '<a class="button secondary" href="' + escapeHtml(altHref) + '">' + escapeHtml(altLabel) + '</a>' +
      '</div>' +
      '<p class="im-feedback" data-im-feedback aria-live="polite"></p>' +
      '</form>' +
      renderTermsBlock(cfg) +
      '<p class="notice">' + escapeHtml(cfg.meta.paymentNotice) + ' ' + escapeHtml(cfg.meta.placeholderDisclaimer) + '</p>' +
      '</section>'
    );
  }

  function objPair(key, val) {
    var o = {};
    o[key] = val;
    return o;
  }

  /* Pure string renderer so flows can be unit-tested without a DOM. */
  function renderHTML(hash, data) {
    var cfg = data || getData();
    if (!cfg) {
      return { handled: false, html: '', backdrop: null, title: '' };
    }

    var parsed = parseHash(hash, cfg);
    if (!parsed) {
      return {
        handled: false,
        html: '',
        backdrop: cfg.backdrops ? cfg.backdrops.default : null,
        title: cfg.meta.brand + ' — Preview'
      };
    }

    var flow = cfg.flows[parsed.flowId];
    var backHref = getBackHref(parsed, flow);
    var backLabel = getBackLabel(parsed, flow);
    var navStrip =
      '<div class="im-top-nav">' +
      '<a class="back" href="' + escapeHtml(backHref) + '">← &nbsp; ' + escapeHtml(backLabel) + '</a>' +
      '<a class="back im-restart" href="#/">Start over</a>' +
      '</div>';

    var bodyHtml = '';
    if (parsed.stage === 'step') {
      var step = flow.steps[parsed.stepIndex];
      bodyHtml = step.type === 'multi'
        ? renderMultiStep(flow, parsed, step)
        : step.type === 'location'
        ? renderLocationStep(flow, parsed, step)
        : step.type === 'note'
        ? renderNoteStep(flow, parsed, step)
        : renderChoiceStep(flow, parsed, step);
    } else if (parsed.stage === 'summary') {
      bodyHtml = renderSummaryStage(flow, parsed, cfg);
    } else {
      bodyHtml = renderEndpointStage(flow, parsed, cfg);
    }

    var backdrop = (cfg.backdrops && (cfg.backdrops[flow.backdropKey] || cfg.backdrops.default)) || null;
    var backdropTag =
      backdrop && backdrop.isPlaceholder && backdrop.placeholderLabel
        ? '<p class="im-backdrop-tag">' + escapeHtml(backdrop.placeholderLabel) + '</p>'
        : '';
    return {
      handled: true,
      parsed: parsed,
      html: navStrip + bodyHtml + backdropTag,
      backdrop: backdrop,
      title: flow.title + ' — ' + cfg.meta.brand + ' (Preview)'
    };
  }

  /* Low-specificity fallback styles using :where() so style.css
   * can cleanly override any rule without fighting specificity.
   */
  function ensureStyles(doc) {
    if (!doc || !doc.head) return;
    if (doc.getElementById('im-flows-fallback-style')) return;
    var style = doc.createElement('style');
    style.id = 'im-flows-fallback-style';
    style.textContent = [
      ':where(.im-top-nav){display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px;max-width:1200px}',
      ':where(.im-top-nav .back){margin-bottom:0;display:inline-flex;align-items:center;min-height:40px;padding:8px 4px}',
      ':where(.im-progress){display:flex;align-items:center;gap:14px;margin-top:14px;max-width:360px}',
      ':where(.im-progress-text){font-size:10px;font-weight:700;letter-spacing:.16em;color:#d5dfd5;white-space:nowrap}',
      ':where(.im-progress-track){flex:1;height:2px;background:#ffffff30;overflow:hidden}',
      ':where(.im-progress-bar){display:block;height:100%;background:#d4f37a;transition:width .25s ease}',
      ':where(.im-choice-note){display:block;margin-top:10px;font-size:12px;line-height:1.4;opacity:.78}',
      ':where(.choice.is-selected){box-shadow:inset 0 0 0 2px #d4f37a}',
      ':where(.im-multi-choice){cursor:pointer}',
      ':where(.im-multi-choice:has(input:checked)){box-shadow:inset 0 0 0 2px #d4f37a}',
      ':where(.im-multi-choice:has(input:focus-visible)){outline:2px solid #d4f37a;outline-offset:-2px}',
      ':where(.im-multi-choice input[type="checkbox"],.im-location-choice input[type="radio"]){width:18px;height:18px;accent-color:#d4f37a;cursor:pointer;margin:0}',
      ':where(.im-location-form){margin-top:26px;max-width:1200px}',
      ':where(.im-location-box){max-width:680px}',
      ':where(.im-location-hint){margin:10px 0 0;font-size:13px;line-height:1.5;color:#c7d3c8}',
      ':where(.im-location-fieldset){border:0;margin:24px 0 0;padding:0}',
      ':where(.im-location-fieldset .choices){margin-top:12px}',
      ':where(.im-field-full){margin-bottom:14px}',
      ':where(.im-summary-list){list-style:none;padding:0;margin:26px 0 0;border-top:1px solid #ffffff30}',
      ':where(.im-summary-list li){display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 0;border-bottom:1px solid #ffffff24;font-size:14px}',
      ':where(.im-muted){color:#c7d3c8;font-weight:400}',
      ':where(.im-edit-link){color:#d4f37a;text-decoration:none;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;display:inline-flex;align-items:center;min-height:40px;padding:8px 6px}',
      ':where(.im-edit-link:hover){text-decoration:underline}',
      ':where(.im-package-card){margin-top:28px;padding:22px;background:#182420cc;border:1px solid #ffffff38}',
      ':where(.im-package-card h2){font:600 20px/1.25 Manrope,sans-serif;margin:8px 0 12px;letter-spacing:-.02em;color:#f5f4ed}',
      ':where(.im-package-price){margin:14px 0 4px;color:#d4f37a;font:700 clamp(22px,3vw,30px)/1.15 Manrope,sans-serif;letter-spacing:-.02em}',
      ':where(.im-estimate-lines){list-style:none;padding:0;margin:0 0 14px;border-top:1px solid #ffffff28}',
      ':where(.im-estimate-lines li){display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:9px 0;border-bottom:1px solid #ffffff1f;font-size:14px;color:#e2e8e0}',
      ':where(.im-estimate-lines strong){color:#f5f4ed;font-weight:700;white-space:nowrap}',
      ':where(.im-estimate-note){margin:14px 0 0;padding-top:12px;border-top:1px solid #ffffff20;font-size:12px;line-height:1.5;color:#c7d3c8}',
      ':where(.im-package-summary){margin:0 0 12px;color:#e2e8e0;font-size:14px;line-height:1.55}',
      ':where(.im-package-list){margin:0;padding-left:18px;color:#d5dfd5;font-size:13px;line-height:1.6}',
      ':where(.im-terms){margin-top:26px;padding:16px 18px;background:#141e1bcc;border:1px solid #ffffff2e}',
      ':where(.im-terms summary){cursor:pointer;font-size:11px;font-weight:700;letter-spacing:.14em;color:#d4f37a}',
      ':where(.im-terms-note){margin:12px 0 10px;font-size:12px;color:#c7d3c8;line-height:1.5}',
      ':where(.im-terms-list){margin:0;padding-left:18px;font-size:13px;color:#e2e8e0;line-height:1.6}',
      ':where(.im-terms-list li){margin-bottom:8px}',
      ':where(.im-note-form,.im-contact-preview){margin-top:24px}',
      ':where(.im-field-row){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:14px}',
      ':where(.im-label){display:block;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#d5dfd5;margin-bottom:8px}',
      ':where(.im-input,.im-textarea){box-sizing:border-box;width:100%;padding:13px 14px;background:#141e1be0;border:1px solid #ffffff45;color:#f5f4ed;font:inherit;font-size:14px;line-height:1.5}',
      ':where(.im-input:focus,.im-textarea:focus){outline:none;border-color:#d4f37a}',
      ':where(.im-feedback){margin:14px 0 0;font-size:13px;color:#d4f37a;min-height:1.2em}',
      ':where(.im-backdrop-video){position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      ':where(.im-backdrop-tag){margin:28px 0 0;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#c7d3c8b8}',
      ':where(.button){cursor:pointer;font-family:inherit}',
      ':where(.button:focus-visible,.back:focus-visible,.im-edit-link:focus-visible,.im-terms summary:focus-visible){outline:2px solid #d4f37a;outline-offset:3px}',
      '@media(prefers-reduced-motion:reduce){:where(.im-progress-bar,.choice){transition:none}}',
      '@media(max-width:700px){:where(.im-field-row){grid-template-columns:1fr}}'
    ].join('');
    doc.head.appendChild(style);
  }

  function syncBackdrop(backdrop, doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || !backdrop) return;
    var el = d.querySelector('.backdrop');
    if (!el) return;

    if (backdrop.image) {
      el.style.backgroundImage = 'url("' + backdrop.image + '")';
      el.style.backgroundPosition = backdrop.position || 'center';
    }

    var existingVideo = el.querySelector('video.im-backdrop-video');
    if (backdrop.video) {
      if (!existingVideo) {
        existingVideo = d.createElement('video');
        existingVideo.className = 'im-backdrop-video';
        existingVideo.autoplay = true;
        existingVideo.muted = true;
        existingVideo.loop = true;
        existingVideo.playsInline = true;
        el.appendChild(existingVideo);
      }
      if (existingVideo.getAttribute('src') !== backdrop.video) {
        existingVideo.setAttribute('src', backdrop.video);
      }
      if (backdrop.image) {
        existingVideo.setAttribute('poster', backdrop.image);
      }
    } else if (existingVideo) {
      existingVideo.remove();
    }
  }

  function bindHandlers(container, parsed) {
    if (!container) return;

    var multiForm = container.querySelector('[data-im-multi]');
    if (multiForm) {
      multiForm.addEventListener('change', function (evt) {
        var input = evt.target;
        if (!input.checked || multiForm.getAttribute('data-field') !== 'extras') return;
        var boxes = multiForm.querySelectorAll('input[name="selection"]');
        boxes.forEach(function (box) { if (box !== input && (input.value === 'core-edit' || box.value === 'core-edit')) box.checked = false; });
      });
      multiForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        var selected = Array.from(multiForm.querySelectorAll('input[name="selection"]:checked')).map(function (input) { return input.value; });
        if (!selected.length) { multiForm.querySelector('.im-feedback').textContent = 'Select at least one option to continue.'; return; }
        var flowId = multiForm.getAttribute('data-flow');
        var nextParams = mergeParams(parsed.params, objPair(multiForm.getAttribute('data-field'), selected.join(',')));
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', buildHash(flowId, parsed.stepIndex + 1, nextParams));
        }
        location.hash = buildHash(flowId, multiForm.getAttribute('data-next'), nextParams);
      });
    }

    var restartLink = container.querySelector('.im-restart');
    if (restartLink) {
      restartLink.addEventListener('click', function () {
        clearMemoryNotes();
      });
    }

    var locationForm = container.querySelector('[data-im-location-form]');
    if (locationForm) {
      var radios = locationForm.querySelectorAll('input[type="radio"][name="area"]');
      radios.forEach(function (radio) {
        radio.addEventListener('pointerdown', function () {
          radio.setAttribute('data-was-checked', radio.checked ? '1' : '0');
        });
        radio.addEventListener('click', function () {
          if (radio.getAttribute('data-was-checked') === '1') {
            radio.checked = false;
            radio.setAttribute('data-was-checked', '0');
          }
        });
      });

      locationForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        var flowId = locationForm.getAttribute('data-flow');
        var field = locationForm.getAttribute('data-field');
        var locField = locationForm.getAttribute('data-loc-field') || 'shoot_location';
        var next = locationForm.getAttribute('data-next');
        var locInput = locationForm.querySelector('#im-location-input');
        var locValue = locInput ? locInput.value.trim() : '';
        setMemoryNote(flowId, locField, locValue);

        var chosen = locationForm.querySelector('input[type="radio"][name="area"]:checked');
        var areaVal = chosen ? chosen.value : '';
        var nextParams = mergeParams(parsed.params, objPair(field, areaVal));
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', buildHash(flowId, parsed.stepIndex + 1, nextParams));
        }
        if (typeof location !== 'undefined') {
          location.hash = buildHash(flowId, next, nextParams);
        }
      });

      var skipLocBtn = locationForm.querySelector('[data-im-skip-location]');
      if (skipLocBtn) {
        skipLocBtn.addEventListener('click', function () {
          setMemoryNote(skipLocBtn.getAttribute('data-flow'), skipLocBtn.getAttribute('data-loc-field') || 'shoot_location', '');
        });
      }
    }

    var noteForm = container.querySelector('[data-im-note-form]');
    if (noteForm) {
      noteForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        var field = noteForm.getAttribute('data-field');
        var next = noteForm.getAttribute('data-next');
        var flowId = noteForm.getAttribute('data-flow');
        var ta = noteForm.querySelector('textarea');
        var value = ta ? ta.value.trim() : '';
        setMemoryNote(flowId, field, value);
        var nextHash = buildHash(flowId, next, parsed.params);
        if (typeof location !== 'undefined') {
          location.hash = nextHash;
        }
      });

      var skipBtn = noteForm.querySelector('[data-im-skip-note]');
      if (skipBtn) {
        skipBtn.addEventListener('click', function () {
          setMemoryNote(skipBtn.getAttribute('data-flow'), skipBtn.getAttribute('data-field'), '');
        });
      }
    }

    var previewForm = container.querySelector('[data-im-preview-form]');
    if (previewForm) {
      var feedback = previewForm.querySelector('[data-im-feedback]');
      previewForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        if (feedback) {
          feedback.textContent =
            'Preview only: no request was sent and no payment or booking was created.';
        }
      });

      var copyBtn = previewForm.querySelector('[data-im-copy]');
      var recapBox = previewForm.querySelector('#im-recap-box');
      var locPreviewInput = previewForm.querySelector('#im-location-preview');
      if (locPreviewInput && recapBox) {
        locPreviewInput.addEventListener('input', function () {
          var flowId = previewForm.getAttribute('data-flow');
          var stage = previewForm.getAttribute('data-stage');
          setMemoryNote(flowId, 'shoot_location', locPreviewInput.value);
          var cfg = getData();
          if (cfg && cfg.flows && cfg.flows[flowId]) {
            recapBox.value = formatSummaryText(cfg.flows[flowId], parsed.params, stage, cfg);
          }
        });
      }
      if (copyBtn && recapBox) {
        copyBtn.addEventListener('click', function () {
          var text = recapBox.value;
          if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(
              function () {
                if (feedback) feedback.textContent = 'Project summary copied to clipboard (preview only).';
              },
              function () {
                if (feedback) feedback.textContent = 'Select and copy the summary box above (preview only).';
              }
            );
          } else if (feedback) {
            feedback.textContent = 'Select and copy the summary box above (preview only).';
          }
        });
      }
    }
  }

  /* Main entry point for app.js:
   *   if (window.IM_FLOWS && window.IM_FLOWS.render(location.hash, app)) return;
   */
  function render(hash, containerEl) {
    var doc = (containerEl && containerEl.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    ensureStyles(doc);

    var result = renderHTML(hash);
    if (result.backdrop) {
      syncBackdrop(result.backdrop, doc);
    }

    if (!result.handled) {
      if (typeof history !== 'undefined' && history.replaceState && typeof location !== 'undefined') {
        var curHash = location.hash || '';
        if (location.search || curHash.indexOf('?') >= 0) {
          var cleanStatic = curHash ? curHash.split('?')[0] : '';
          try {
            history.replaceState(null, '', (location.pathname || '') + cleanStatic);
          } catch (_err) {}
        }
      }
      if (doc && result.title) doc.title = result.title;
      return false;
    }

    if (typeof history !== 'undefined' && history.replaceState && typeof location !== 'undefined') {
      var canonicalStage = result.parsed.stage === 'step' ? result.parsed.stepIndex + 1 : result.parsed.stage;
      var canonicalHash = buildHash(result.parsed.flowId, canonicalStage, result.parsed.params);
      if (location.hash !== canonicalHash || location.search) {
        try {
          history.replaceState(null, '', (location.pathname || '') + canonicalHash);
        } catch (_err) {}
      }
    }

    if (containerEl) {
      containerEl.innerHTML = result.html;
      bindHandlers(containerEl, result.parsed);
    }
    if (doc && result.title) {
      doc.title = result.title;
    }
    return true;
  }

  var IM_FLOWS = {
    parseHash: parseHash,
    buildHash: buildHash,
    getMemoryNote: getMemoryNote,
    setMemoryNote: setMemoryNote,
    clearMemoryNotes: clearMemoryNotes,
    resolvePlaceholderPackage: resolvePlaceholderPackage,
    buildEstimate: buildEstimate,
    collectAnswers: collectAnswers,
    formatSummaryText: formatSummaryText,
    renderHTML: renderHTML,
    syncBackdrop: syncBackdrop,
    render: render,
    handle: render
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IM_FLOWS;
  }
  if (root) {
    root.IM_FLOWS = IM_FLOWS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
