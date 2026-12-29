/* Monthly plans. PROPOSED prices, not approved.
 * `single` is the same work at the current one-off prices in data.js:
 *   aerial photos + video $249, 4-clip batch $339, progress visit $349,
 *   Standard YouTube edit $299.
 * Every plan, preset or custom, takes OFF from that total.
 * weeks: what happens in each of the four weeks, in order. */
const OFF = { month: .05, three: .10 };
const planPrice = (single, flex) => Math.round(single * (1 - (flex ? OFF.month : OFF.three)));
const IM_PLANS = {
  agents: {
    tab: 'Agents and teams', img: 'assets/desert-property.webp',
    lead: 'Keep your listings and your name in front of buyers and sellers. Each aerial shoot also gives you vertical clips to post through the month.',
    note: 'Clips are cut from your shoots and any phone footage you send.', tax: true,
    tiers: [
      { id: 'monthly', name: 'Once a month', single: 588, mix: { shoot: 1, visit: 0, clip: 4, video: 0 },
        gets: ['1 aerial shoot', '10–12 edited photos', '1 highlight video, 45–60 seconds', '4 vertical clips with captions'],
        weeks: [['Shoot', 'Clip'], ['Photos + video', 'Clip'], ['Clip'], ['Clip']] },
      { id: 'twice', name: 'Twice a month', single: 1176, mix: { shoot: 2, visit: 0, clip: 8, video: 0 },
        gets: ['2 aerial shoots', '20–24 edited photos', '2 highlight videos, 45–60 seconds', '8 vertical clips with captions'],
        weeks: [['Shoot', 'Clip', 'Clip'], ['Photos + video', 'Clip', 'Clip'], ['Shoot', 'Clip', 'Clip'], ['Photos + video', 'Clip', 'Clip']] },
      { id: 'weekly', name: 'Every week', single: 2352, mix: { shoot: 4, visit: 0, clip: 16, video: 0 },
        gets: ['4 aerial shoots', '40–48 edited photos', '4 highlight videos, 45–60 seconds', '16 vertical clips with captions'],
        weeks: Array(4).fill(['Shoot', 'Photos + video', 'Clip', 'Clip', 'Clip', 'Clip']) }
    ]
  },
  builders: {
    tab: 'Builders and trades', img: 'assets/city-dusk.webp',
    lead: 'A dated aerial record of the job from first grade to final walkthrough, ready for owners, lenders and your own marketing.',
    note: 'Up to 45 minutes on site per visit, from the same vantage points each time.', tax: true,
    tiers: [
      { id: 'monthly', name: 'Once a month', single: 349, mix: { shoot: 0, visit: 1, clip: 0, video: 0 },
        gets: ['1 site visit', 'Edited progress photo set', 'Short aerial overview clip'],
        weeks: [['Site visit'], ['Photos + clip'], [], []] },
      { id: 'twice', name: 'Twice a month', single: 698, mix: { shoot: 0, visit: 2, clip: 0, video: 0 },
        gets: ['2 site visits', '2 edited progress photo sets', '2 short aerial overview clips'],
        weeks: [['Site visit'], ['Photos + clip'], ['Site visit'], ['Photos + clip']] },
      { id: 'weekly', name: 'Every week', single: 1396, mix: { shoot: 0, visit: 4, clip: 0, video: 0 },
        gets: ['4 site visits', '4 edited progress photo sets', '4 short aerial overview clips'],
        weeks: Array(4).fill(['Site visit', 'Photos + clip']) }
    ]
  },
  creators: {
    tab: 'Creators and brands', img: 'assets/editing-suite.webp',
    lead: 'You film, we edit. Send footage as you shoot it and get finished videos back on a steady schedule.',
    note: 'Videos run up to 10 minutes, from up to 60 minutes of raw footage each.', tax: false,
    tiers: [
      { id: 'clips', name: 'Clips', single: 678, mix: { shoot: 0, visit: 0, clip: 8, video: 0 },
        gets: ['8 vertical clips, 30–60 seconds', 'Hooks and captions'],
        weeks: Array(4).fill(['Clip', 'Clip']) },
      { id: 'videos', name: 'Videos', single: 1196, mix: { shoot: 0, visit: 0, clip: 0, video: 4 },
        gets: ['4 YouTube videos', 'Pacing, color and clean audio'],
        weeks: Array(4).fill(['Video']) },
      { id: 'both', name: 'Videos and clips', single: 1874, mix: { shoot: 0, visit: 0, clip: 8, video: 4 },
        gets: ['4 YouTube videos', '8 vertical clips with captions', 'Pacing, color and clean audio'],
        weeks: Array(4).fill(['Video', 'Clip', 'Clip']) }
    ]
  }
};
/* One-off work. Prices match data.js. */
const IM_SINGLES = [
  ['Aerial', [
    ['Aerial photos', '10–12 edited stills', '$179', 'real-estate/2?coverage=drone-photos'],
    ['Aerial photos + video', 'Stills and a 45–60 second highlight', '$249', 'real-estate/2?coverage=drone-photo-video'],
    ['Vacant lot with boundary lines', 'Illustrative overlay, not a survey', '$219', 'real-estate/2?coverage=vacant-lot'],
    ['Job-site progress visit', 'Photo set and overview clip', '$349', 'videography/2?project=trade-jobsite']]],
  ['Editing', [
    ['Social clips', 'Batch of four, or $89 for one', '$339', 'editing/social'],
    ['YouTube video', 'Up to 10 minutes; longer from $399', '$299', 'editing/youtube'],
    ['Short film', 'Quoted by milestone', '$85/hr', 'editing/short-film']]],
  ['Video shoots and footage', [
    ['Business or trade highlight', 'Up to 1.5 hours on site', '$449', 'videography/2?project=brand-business'],
    ['Half-day production', '2–3 minute feature and 2 vertical cuts', '$899', 'videography/2?project=space-event'],
    ['Stock clips', 'Phoenix and desert; three for $89', '$35', 'stock'],
    ['Something else', 'Tell us what you have in mind', 'Quote', 'custom']]]
];

/* Build your own. PROPOSED: priced like the presets. When the one-off total is above
 * CALL_OVER there is no price, only a planning call. */
const CALL_OVER = 2400;
const IM_ITEMS = [
  { id: 'shoot', name: 'Aerial shoots', hint: 'Photos and a highlight video each time', max: 12 },
  { id: 'visit', name: 'Job-site visits', hint: 'Progress photos and an overview clip', max: 12 },
  { id: 'clip', name: 'Vertical clips', hint: '30–60 seconds, with captions', max: 40 },
  { id: 'video', name: 'YouTube videos', hint: 'Up to 10 minutes each', max: 12 }
];
function customPlan(who, mix) {
  const { shoot: s, visit: v, clip: c, video: y } = mix;
  const single = s * 249 + v * 349 + Math.floor(c / 4) * 339 + (c % 4) * 89 + y * 299;
  const weeks = [[], [], [], []], wk = (i, n) => Math.floor(i * 4 / n);
  const visits = (n, a, b) => { for (let i = 0; i < n; i++) { weeks[wk(i, n)].push(a); weeks[Math.min(3, wk(i, n) + (n < 3 ? 1 : 0))].push(b); } };
  visits(s, 'Shoot', 'Photos + video'); visits(v, 'Site visit', 'Photos + clip');
  for (let i = 0; i < y; i++) weeks[wk(i, y)].push('Video');
  for (let i = 0; i < c; i++) weeks[wk(i, c)].push('Clip');
  const q = (n, one, many) => n ? [n + ' ' + (n === 1 ? one : many)] : [];
  return { id: 'custom', name: 'Build your own', custom: true, mix, single, weeks, call: single > CALL_OVER, empty: !single,
    gets: [...q(s, 'aerial shoot, with photos and a highlight video', 'aerial shoots, each with photos and a highlight video'),
      ...q(v, 'job-site visit, with photos and an overview clip', 'job-site visits, each with photos and an overview clip'),
      ...q(c, 'vertical clip with captions', 'vertical clips with captions'), ...q(y, 'YouTube video', 'YouTube videos')] };
}
/* Survey for plans. Uses the same question engine as single projects (flows.js).
 * The chosen plan lives in the address (#/plan/agents/twice), so it is never asked again. */
const IM_PLAN_QS = {
  agents: [
    { id: 'focus', question: 'What should your content show most?', intro: 'This sets the mix of shots and clips. You can change it any month.', options: [
      { value: 'listings', label: 'My listings', note: 'New and active properties' },
      { value: 'areas', label: 'The areas I work', note: 'Neighborhoods and communities' },
      { value: 'brand', label: 'Me or my team', note: 'Building our name locally' },
      { value: 'mix', label: 'A mix', note: 'A bit of each' }] },
    { id: 'team', question: 'Who is the plan for?', intro: 'Helps us set up scheduling and approvals.', options: [
      { value: 'solo', label: 'Just me' }, { value: 'team', label: 'A team', note: '2–10 agents' }, { value: 'brokerage', label: 'A brokerage', note: 'More than 10 agents' }] }],
  builders: [
    { id: 'job', question: 'What are you building?', intro: 'Helps us plan angles that will still work when the job is finished.', options: [
      { value: 'home', label: 'Custom home' }, { value: 'community', label: 'Homes or multi-unit' }, { value: 'commercial', label: 'Commercial' }, { value: 'trade', label: 'Trade work', note: 'Concrete, roofing, landscaping and so on' }] },
    { id: 'sites', question: 'How many sites need covering?', intro: 'Each visit covers one site.', options: [
      { value: 'one', label: 'One site' }, { value: 'few', label: '2–3 sites', note: 'We’ll split visits between them' }, { value: 'many', label: '4 or more', note: 'We’ll confirm the visits you need' }] },
    { id: 'use', question: 'Who will see the updates?', intro: 'Helps us frame and label each set.', options: [
      { value: 'owners', label: 'Owners or lenders', note: 'Clear progress records' }, { value: 'marketing', label: 'Future customers', note: 'Marketing and social' }, { value: 'both', label: 'Both' }] }],
  creators: [
    { id: 'topic', question: 'What do you make?', intro: 'Helps us match pacing and style.', options: [
      { value: 'talking', label: 'Talking to camera', note: 'Education, advice, podcasts' }, { value: 'story', label: 'Vlogs and stories' }, { value: 'business', label: 'Business content', note: 'Work, products, services' }, { value: 'other', label: 'Something else' }] },
    { id: 'footage', question: 'Where is your footage right now?', intro: 'So we know when the first edit can start.', options: [
      { value: 'ready', label: 'Ready to send' }, { value: 'weekly', label: 'I film every week' }, { value: 'soon', label: 'Not filmed yet' }] }]
};
function planSteps(who, t) {
  const onSite = t.mix.shoot + t.mix.visit > 0;
  return [...IM_PLAN_QS[who].map(q => ({ ...q, type: 'choice' })),
    ...(onSite ? [{ ...IM_DATA.flows['real-estate'].steps.find(s => s.type === 'location'), question: 'Where will most shoots be?',
      intro: 'An address, city or ZIP is enough. Travel is included within 20 miles of Phoenix, $25 a trip for 21–35 miles and $45 a trip for 36–50.', skipLabel: 'It changes, or I don’t know yet' }] : []),
    { id: 'start', type: 'choice', question: 'When do you want to start?', intro: 'We’ll confirm the first date with you.', options: [
      { value: 'asap', label: 'As soon as possible' }, { value: 'month', label: 'Within a month' }, { value: 'later', label: 'Later on' }, { value: 'unsure', label: 'Not sure yet' }] },
    { id: 'brief', type: 'note', question: 'Anything else we should know?', intro: 'Optional. Style, accounts you like, dates to work around.', placeholder: 'Example: two listings going live in Scottsdale next month', skipLabel: 'Skip' }];
}
