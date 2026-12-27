// English is the source. si.ts and ta.ts must have exactly the same shape (TypeScript checks it).
// Flavour names, Sunstar and Jannah Marketing stay in Latin letters everywhere, as printed on the label.
const en = {
  meta: {
    home: { title: 'Sunstar by Jannah Marketing | Sri Lankan soda', desc: 'Sunstar is proper soda from Sainthamaruthu, Sri Lanka. Orange, Cola, Lemon Up, Cream Soda and Nesta, by Jannah Marketing (Pvt) Ltd.' },
    about: { title: 'Our story | Sunstar by Jannah Marketing', desc: 'Jannah Marketing (Pvt) Ltd started in Sainthamaruthu in 2023 with one goal: make a soda people actually love.' },
    contact: { title: 'Contact and distributors | Sunstar by Jannah Marketing', desc: 'Call 077 907 7134, send a WhatsApp or write to Sunstar. Apply to become a distributor in your district.' },
    shop: { title: 'Shop | Sunstar by Jannah Marketing', desc: 'Order Sunstar Orange, Cola, Lemon Up, Cream Soda and Nesta in every size.' },
    checkout: { title: 'Checkout | Sunstar by Jannah Marketing' },
  },
  nav: {
    home: 'Home', about: 'About', contact: 'Contact', shop: 'Shop', distributor: 'Become a distributor',
    main: 'Main', open: 'Open menu', close: 'Close menu', language: 'Language', cart: (n: number) => `Open cart, ${n} items`,
  },
  tagline: ['Feel', 'the', 'fizz.'],
  hero: { text: 'Sunstar is proper soda from Sainthamaruthu, poured all over Sri Lanka.', cta: 'Meet the flavours' },
  flavours: {
    label: 'Sunstar flavours', sizes: 'Pack sizes', jump: 'Jump to a flavour',
    orange: { line: 'Sweet up front. Tangy right after.', blurb: 'Bright, loud and best served so cold it hurts a little.', pick: 'Orange. Obviously.' },
    cola: { line: 'Dark, bold, fizzy to the last sip.', blurb: 'Goes with kottu, goes with cricket, goes with doing nothing at all.', pick: 'Cola. No contest.' },
    'lemon-up': { line: 'Clear, sharp, wide awake.', blurb: 'A clean squeeze of lemon for the hottest part of the day.', pick: 'Lemon Up. Sharp choice.' },
    'cream-soda': { line: 'Creamy, golden, just how you remember it.', blurb: 'One sip and you are ten years old again, sitting on the front step.', pick: 'Cream Soda. Always.' },
    nesta: { line: 'Blackcurrant. Ice cold. Gone too soon.', blurb: 'Deep and fruity. Pour it over ice, then try to make it last.', pick: 'Nesta. Good taste.' },
  },
  fizz: { words: ['Crack.', 'Hiss.', 'Ahhh.'], note: 'The best three seconds of any hot afternoon.' },
  island: {
    steps: [
      { title: 'It starts in Sainthamaruthu.', text: 'Jannah Marketing opens its doors in a small town on the east coast, with one idea: make the perfect soda.' },
      { title: 'The east gets the first sip.', text: 'Sunstar launches, and the Eastern Province is first to taste it.' },
      { title: 'Then the whole island.', text: 'From Jaffna down to Matara, Sunstar hits the road and spreads across Sri Lanka.' },
    ],
    cta: 'Read our story',
    map: 'Map of Sri Lanka showing Sunstar spreading from Sainthamaruthu to the whole island',
  },
  lineup: { ask: 'Which one’s yours?' },
  dist: {
    title: 'Drive Sunstar in your district.',
    intro: 'Know your roads? Know your shops? Become a Sunstar distributor and bring all five flavours to your area.',
    steps: [
      { title: 'Send the form', text: 'Pick your district and tell us how to reach you.' },
      { title: 'We call you', text: 'We talk about your area, your shops and your vehicle.' },
      { title: 'Start your route', text: 'We agree the flavours, the sizes and the first load together.' },
    ],
    tap: 'Tap your district',
    picked: (d: string) => `${d}. Good choice.`,
    formTitle: 'Apply to distribute',
    name: 'Your name', phone: 'Phone number', business: 'Business name (optional)', district: 'District', choose: 'Choose a district',
    kind: 'Which one is you?',
    kinds: { distributor: 'I already distribute', shop: 'I own a shop', fresh: 'I’m starting new' },
    note: 'Anything else? (optional)', notePlaceholder: 'Your vehicle, the towns you cover, your questions',
    send: 'Send application', whatsapp: 'Send on WhatsApp instead',
    doneTitle: 'Got it. Thank you!', doneText: 'Your application is with us. We will call you on the number you gave.',
  },
  form: {
    sending: 'Sending…', error: 'That didn’t send. Check your connection and try again, or call 077 907 7134.', again: 'Send another',
  },
  contact: {
    title: 'Say hello.',
    intro: 'A question, some feedback or a big order: call us, send a WhatsApp, or write below.',
    call: 'Call', whatsapp: 'WhatsApp', email: 'Email', visit: 'Visit', hours: 'Open',
    chat: 'Start a chat', address: 'B293 Boliverian Village, Sainthamaruthu', directions: 'Get directions',
    weekdays: 'Monday to Friday, 9 am to 6 pm', saturday: 'Saturday, 9 am to 2 pm',
    formTitle: 'Write to us', name: 'Your name', emailField: 'Your email', topic: 'What is it about?',
    topics: { general: 'A question', order: 'An order', support: 'A problem', feedback: 'Feedback' },
    message: 'Your message', send: 'Send message',
    doneTitle: 'Message sent.', doneText: 'Thank you for writing. We will reply to your email.',
    map: 'Map of Sainthamaruthu',
  },
  about: {
    title: 'We’re here for the fizz.',
    intro: 'Jannah Marketing (Pvt) Ltd makes Sunstar in five flavours, from a small town on Sri Lanka’s east coast.',
    story: 'We started with one simple goal: make a soda people actually love. Our neighbours in Sainthamaruthu tasted it first. Then the east coast. Now it’s on its way to every corner of Sri Lanka.',
    years: [
      { year: '2023', title: 'We open our doors', text: 'Jannah Marketing starts in Sainthamaruthu, with a plan to create the perfect soda.' },
      { year: '2024', title: 'Sunstar arrives', text: 'Our first flavours go on sale in the Eastern Province.' },
      { year: '2025', title: 'Out on the road', text: 'Sunstar travels beyond the east and into provinces across the island.' },
      { year: '2026', title: 'In more fridges', text: 'More homes, more shops and more hot afternoons with something cold to open.' },
    ],
    valuesTitle: 'What we care about',
    values: [
      { title: 'Taste first', text: 'If we wouldn’t finish the bottle ourselves, it doesn’t go out.' },
      { title: 'Plenty of fizz', text: 'Highly carbonated, so the last sip still has a kick.' },
      { title: 'Our community', text: 'Soda is for sharing. We make it for weddings, matches and front steps.' },
      { title: 'New ideas', text: 'We keep trying flavours until one surprises us.' },
    ],
    endTitle: 'Now taste it.', shop: 'Shop the flavours',
  },
  shop: {
    title: 'Fill your fridge.',
    intro: 'Pick a flavour, pick a size, then send your order by WhatsApp or email. We confirm delivery with you.',
    size: 'Size', add: 'Add to cart',
    resale: 'Buying to resell?', resaleText: 'Shop orders are for homes, parties and events. For stock, talk to us about distribution.',
  },
  cart: {
    title: 'Your cart', items: (n: number) => (n === 1 ? '1 item' : `${n} items`), close: 'Close cart',
    remove: 'Remove', less: 'One less', more: 'One more', each: 'each',
    empty: 'Nothing cold in here yet.', emptyText: 'Add a flavour and it will show up here.', shop: 'Go to the shop',
    total: 'Total', delivery: 'We confirm delivery with you after you order.', checkout: 'Checkout',
  },
  checkout: {
    title: 'Almost yours.', back: 'Keep shopping', summary: 'Your order', details: 'Your details',
    name: 'Your name', phone: 'Phone number', email: 'Email', city: 'City or district', note: 'Note (optional)', notePlaceholder: 'A party, an event, a delivery time',
    whatsapp: 'Order on WhatsApp', byEmail: 'Order by email',
    how: 'This opens WhatsApp or your email app with the order written for you. Press send there to finish.',
    terms: 'By ordering, you agree to our', and: 'and',
  },
  footer: {
    explore: 'Explore', talk: 'Talk to us', language: 'Language', privacy: 'Privacy', terms: 'Terms', by: 'Built by', top: 'Back to top',
  },
  districts: {
    ampara: 'Ampara', anuradhapura: 'Anuradhapura', badulla: 'Badulla', batticaloa: 'Batticaloa', colombo: 'Colombo',
    galle: 'Galle', gampaha: 'Gampaha', hambantota: 'Hambantota', jaffna: 'Jaffna', kalutara: 'Kalutara',
    kandy: 'Kandy', kegalle: 'Kegalle', kilinochchi: 'Kilinochchi', kurunegala: 'Kurunegala', mannar: 'Mannar',
    matale: 'Matale', matara: 'Matara', moneragala: 'Moneragala', mullaitivu: 'Mullaitivu', 'nuwara-eliya': 'Nuwara Eliya',
    polonnaruwa: 'Polonnaruwa', puttalam: 'Puttalam', ratnapura: 'Ratnapura', trincomalee: 'Trincomalee', vavuniya: 'Vavuniya',
  },
};

export type Dict = typeof en;
export type DistrictId = keyof Dict['districts'];
export default en;
