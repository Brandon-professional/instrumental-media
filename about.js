/* About page: what we do, with a way straight into the questions for each service. */
const IM_ABOUT = [
  ['Real estate', 'assets/desert-property.webp', [
    ['Listing photos and video', 'Edited aerial photos of a property and its surroundings, with a short highlight video if you want one.', 'Get a listing estimate', 'real-estate'],
    ['Monthly plan for agents', 'Regular shoots, videos and clips, so you have something new to post between listings.', 'See agent plans', 'plan:agents']]],
  ['Builders and businesses', 'assets/city-dusk.webp', [
    ['Job-site progress', 'The same site photographed on a schedule, for owners, lenders and your own marketing.', 'See builder plans', 'plan:builders'],
    ['Business and event video', 'We film your work, space or event and edit it into a finished video.', 'Get a video estimate', 'videography']]],
  ['Creators', 'assets/editing-suite.webp', [
    ['YouTube and short film editing', 'Send us your footage. We handle the cut, pacing, color and sound.', 'Get an editing estimate', 'choose-editing'],
    ['Monthly plan for creators', 'A set number of finished clips or videos each month, from footage you send.', 'See creator plans', 'plan:creators']]]
];
const aboutPage = () => `<div class="about"><section class="details"><h1>About Instrumental Media</h1>
  <p class="intro">We’re a photo, video and editing business based in Phoenix. We film from the air and on the ground, and we edit footage you’ve already shot. Hire us for one project, or have new content made every month.</p>
  <div class="actions"><a class="button" href="#/plans">Build a monthly plan</a><a class="button secondary" href="#/single">See single projects</a></div></section>
  ${IM_ABOUT.map(([h, img, rows]) => `<section class="does"><img src="${img}" alt="" loading="lazy"><div><h2>${h}</h2>${rows.map(([n, d, cta, to]) => `<h3>${n}</h3><p>${d}</p><a class="button secondary go" href="#/${to.startsWith('plan:') ? 'plans' : to}"${to.startsWith('plan:') ? ` data-plan="${to.slice(5)}"` : ''}>${cta}</a>`).join('')}</div></section>`).join('')}
  <p class="fine">Images are AI-generated concepts, not our portfolio work.</p>
  <section class="details"><h2>Not sure what you need?</h2><p class="intro">Tell us what you’re working on and we’ll suggest a plan or a price.</p><div class="actions"><a class="button" href="#/plan-call">Plan it on a call</a><a class="button secondary" href="#/contact">Send a message</a></div></section></div>`;
