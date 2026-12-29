/* Draft legal pages. Each entry: [title, intro, [[heading, paragraphs]]].
 * Shoot, deposit, travel and revision rules come from data.js so they are stated once. */
const rule = label => IM_DATA.bookingTermsPlaceholder.items.find(i => i.label.startsWith(label)).text;
const EMAIL = '<a href="mailto:contact@instrumental-media.co">contact@instrumental-media.co</a>';
const PLAN_TERMS = [
  'Your plan runs month to month, or for a 3-month minimum at the larger discount. After 3 months it carries on month to month.',
  '<b>Clip capacity.</b> Your fee reserves editing time for the clips in your plan, spread evenly over each month. Send enough usable footage by the agreed upload deadline. Late uploads move delivery dates. If footage is missing or insufficient, billing continues and we deliver as many clips as the material supports.',
  '<b>Unused clips.</b> You get one credit for each clip we couldn’t make because there was too little footage. Each credit lasts 30 days. You can hold up to two weeks’ worth of clips, and we fit them in as our schedule allows.',
  '<b>Example.</b> On a plan with 8 clips a month, two weeks’ worth is 4 clips. If you send enough footage for 5 clips one month, you get 3 credits. If you already hold 2, only 2 more fit under the limit.',
  '<b>If we fall short.</b> When you send enough usable footage on time and we miss the agreed delivery, we owe you the missing clips or a refund for them. These credits are separate, never expire and have no limit.',
  '<b>Pausing.</b> You can pause future billing by giving advance notice. Your plan states the upload deadline and the notice needed. Paused months don’t count toward a 3-month minimum, so the minimum ends that much later.',
  '<b>Optional extras.</b> With your approval and for an added fee, we can source stock footage, create AI-generated supporting footage, film on location, reuse approved material, or add motion graphics.',
  '<b>Leaving a 3-month plan early.</b> You can leave a 3-month plan early, and the price changes to match how long you stayed. If you leave before one full month, that month is charged at the full single-project price. If you leave after one month or more, every month you used is charged at the month-to-month price. You pay the difference from what you’ve already been billed.',
  '<b>Example.</b> A plan is $1,058 a month with a 3-month minimum, $1,117 month to month, and $1,176 as single projects. Leave after two months and you pay the $59 difference for each month, $118 in total. Leave in the first month and you pay $118 more for that month.'];
const IM_LEGAL = {
  terms: ['Terms of service', 'Terms for shoots, editing, monthly plans and use of our photos and video.', [
    ['Who we are', ['These terms are between you and Instrumental Media, based in Phoenix, Arizona. The registered business name will be added before launch.']],
    ['Monthly plans', PLAN_TERMS],
    ['Payment for single projects', [rule('Deposit'), rule('Payments')]],
    ['Travel', [rule('Travel')]],
    ['Access and permission', ['When you book, you confirm that you have the owner’s permission for the property to be photographed and that we can get to it at the booked time. Please have the yard clear, gates unlocked and pets inside.']],
    ['Weather, airspace and safety', ['We only fly when it’s safe and allowed. Wind, rain, dust, smoke, extreme heat or a temporary flight restriction can postpone a shoot. When we postpone, we reschedule at no charge. If an address can’t be flown at all, we tell you and refund your deposit in full. The pilot has the final say on whether a flight goes ahead.']],
    ['Cancelling a shoot', [rule('Cancellations')]],
    ['Revisions', [rule('Revisions')]],
    ['Who owns the photos and video', ['Instrumental Media owns the copyright in what we shoot. When you’ve paid for property work, you get a license to use the files to market the property you booked: on the MLS, listing sites, social media, print and email, for as long as you market it.', 'The license doesn’t let you sell the files, give them to another agent, seller or business for their own use, use them for another property, or present them as someone else’s work. If someone else wants to use them, ask us and we’ll usually say yes.', 'We may show the work in our portfolio and marketing, without the street address. If you’d rather we didn’t, tell us before the shoot.']],
    ['Limits on liability', ['If something goes wrong with a shoot, the most we owe you is what you paid for that shoot. We aren’t responsible for indirect losses, such as how long a listing takes to sell.']],
    ['This website', ['The text, photos, video, logo and design of this site belong to Instrumental Media or to the creators credited on the page, and may not be copied without permission.']],
    ['Arizona law', ['These terms are governed by Arizona law. Any dispute goes to the courts of Maricopa County, Arizona.']],
    ['Changes', ['We may update these terms. The version posted when you book is the one that applies to that booking. Send questions to ' + EMAIL + '.']]]],
  cancellation: ['Cancellation policy', 'How to cancel or move a shoot, and how to pause a monthly plan.', [
    ['Weather', [rule('Weather')]],
    ['Single shoots', [rule('Cancellations')]],
    ['Monthly plans', ['Month-to-month plans can stop before the next billing date.', PLAN_TERMS[5], PLAN_TERMS[7], PLAN_TERMS[8]]]]],
  privacy: ['Privacy notice', 'What Instrumental Media collects, why, and what you can ask us to do with it.', [
    ['What we collect', ['<b>What you send us.</b> Your name, email or phone number, the property address, timing and anything you write in a form, email, text or call. Our web host, Netlify, stores what you send in a form and emails it to us.', '<b>Booking and payment.</b> Bookings and payments go through Square. Square handles your card details under its own privacy policy. We never see your full card number.', '<b>Basic visit data.</b> Our web host keeps standard server logs (IP address, browser type, pages visited and time) to keep the site running and secure. The site loads its fonts from Google Fonts, so Google receives your IP address when a page loads.', 'We don’t use analytics, advertising trackers or cookies of our own. If that changes, we’ll update this notice first.']],
    ['How we use it', ['To answer you, quote and schedule work, check airspace for the address, deliver your files, take payment and keep the business records the law requires. We don’t sell your information or share it for advertising.']],
    ['Who we share it with', ['Only the services we need to run the business, such as Square, our email and file delivery providers and our web host, and anyone the law requires us to share it with.']],
    ['People and property in aerial footage', ['Aerial shots can show neighboring homes, cars or people by chance. We plan shots around the property we were hired for and avoid filming people. We don’t publish the street address with work we show in our portfolio. If you appear in our footage, or it shows your home, and you want something blurred or removed, contact us and we’ll take care of it.']],
    ['How long we keep it', ['Messages that don’t turn into a booking are deleted within 12 months. Booking and payment records are kept as long as tax law requires. How long we keep delivered photos and video will be confirmed before launch.']],
    ['Your choices', ['You can ask us what we hold about you, ask us to correct it, or ask us to delete it, unless we have to keep it by law. We only contact you about your own enquiry or booking, unless you ask to hear from us. Email ' + EMAIL + '.']],
    ['Children', ['This site and our services are for adults. We don’t knowingly collect information from children under 13.']],
    ['Changes', ['If we change this notice, we’ll post the new version here with a new effective date.']]]]
};
