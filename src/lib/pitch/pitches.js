// Sales pitch content for the /pitch page.
// Placeholders in {curly braces} are filled in live from the fields at the top of the page:
//   {rep}   – the sales person's name
//   {store} – the store being called
//   {owner} – the owner / buyer's name (falls back to "there")
//   {catalog} – link to the live catalog

// Suggested pricing defaults. These are what every rep sees first; they can be
// adjusted on the /pitch page (saved per browser) or changed here for everyone.
// Industry standard for greeting cards is "keystone" – wholesale at 50% of retail.
export const DEFAULT_PRICING = {
	retail: 4.0, // suggested retail per card
	wholesale: 2.0, // price per card to the store
	minimum: 24, // opening order minimum (cards), mix & match
	packSize: 6, // cards sold in multiples of this per design
	volumeQty: 96, // cards needed for volume pricing
	volumePrice: 1.75, // per card at volumeQty+
	reorderMinimum: 12 // minimum for reorders
};

export const TERMS = {
	brand: 'Lamha Paper Co',
	// Public catalog link reps send to stores (always the live site, even when running locally).
	siteUrl: 'https://www.lamhapaper.co/',
	catalogUrl: 'https://www.lamhapaper.co/catalog',
	tagline: 'Greeting cards rooted in Muslim cultures, crafted with intention.',
	origin: 'Designed and made in Fremont, CA',
	sampleOffer: 'Free sample pack mailed or dropped off',
	reorder: 'Reorders ship within 1 week',
	consignment: 'Consignment available for first order (optional – confirm before offering)'
};

export const pitches = [
	{
		id: 'islamic-bookstore',
		label: 'Islamic Bookstore / Gift Shop',
		icon: '📚',
		why: 'Their customers already buy Eid and Ramadan gifts. Cards are an easy add-on at checkout.',
		categories: ['Eid'],
		opener:
			"Hi {owner}! This is {rep} with {brand} — we're a small greeting card studio out of Fremont, California. I'll be quick: we make Eid and occasion cards rooted in Muslim cultures, and I think they'd sit really well next to your gift section. Do you have two minutes?",
		body: [
			'Our cards are designed specifically for Muslim families — Eid morning, couples, parents, kids — not generic "Season\'s Greetings" cards with a crescent slapped on.',
			'Customers who buy a Quran stand, prayer mat or gift box almost always need a card to go with it. Right now most stores don\'t have one that actually fits.',
			'They\'re priced at {retail}, so it\'s an easy impulse add-on at the register.'
		],
		ask: "Could I send over our catalog and drop off a free sample pack so you can see the paper quality in person? What's the best email or number to send that to?",
		close: "Great — I'll send the catalog to you today and follow up {followup}. Thank you, {owner}!"
	},
	{
		id: 'halal-grocery',
		label: 'Halal / South Asian / Middle Eastern Grocery',
		icon: '🛒',
		why: 'High foot traffic before Eid. A small counter display turns into easy, high-margin sales.',
		categories: ['Eid'],
		opener:
			"Assalamu alaikum, is the owner or manager available? ... Hi {owner}, my name is {rep}, I'm with {brand}, a local greeting card company in Fremont. We make Eid cards for Muslim families and I wanted to see if you'd be open to carrying a small display before Eid.",
		body: [
			'In the weeks before Eid, your store is packed with families buying sweets, dates and gifts — and almost all of them are looking for an Eid card.',
			'We supply a small countertop display that takes up less than a foot of space.',
			'You buy at {wholesale} a card and they sell at {retail} — that\'s {margin} margin on every card. It\'s found money on the counter.'
		],
		ask: 'Would you be open to trying a small starter display before Eid? I can drop off samples this week so you can see them.',
		close: "Perfect. I'll text you our catalog link now and swing by {followup}. JazakAllah khair, {owner}!"
	},
	{
		id: 'boutique',
		label: 'Gift Boutique / Stationery Store',
		icon: '🎁',
		why: 'Boutiques want unique, locally-made products their customers can\'t find at Target.',
		categories: [],
		opener:
			"Hi {owner}! This is {rep} from {brand}. We're an independent card and paper studio based in Fremont, CA. I'm reaching out because we think our designs would be a great fit for {store}'s card wall.",
		body: [
			'Our cards are designed in-house and made locally — customers love supporting small makers, and it gives your card wall something nobody else nearby carries.',
			'We focus on culturally-rooted designs — Eid, family occasions, celebrations — which is a gap in most card sections. A lot of your customers are probably looking for these and walking out empty-handed.',
			'Opening orders start at just {minimum} cards, mix & match, so you can test a few designs for about {openingCost} with very little risk.'
		],
		ask: "Can I send you our catalog to look over? If anything catches your eye, I'd love to drop off samples.",
		close: "Wonderful — sending it now. I'll check back {followup} to hear what you think. Thanks so much, {owner}."
	},
	{
		id: 'mosque',
		label: 'Mosque / Islamic Center Gift Shop',
		icon: '🕌',
		why: 'Mosque shops and Eid bazaars are perfect seasonal channels — and often a fundraising opportunity.',
		categories: ['Eid'],
		opener:
			"Assalamu alaikum, this is {rep} from {brand}, a Muslim-owned greeting card studio in Fremont. I'm calling to see who handles the gift shop or the Eid bazaar at {store}?",
		body: [
			'We design Eid cards specifically for our community — families, couples, parents — and we\'d love to have them available to your congregation.',
			'This can also work as a fundraiser: the center buys at {wholesale}, sells at {retail}, and keeps {profitPerCard} a card for the masjid.',
			'We can provide a table display for Eid bazaars or Jummah.'
		],
		ask: 'Who would be the right person to send our catalog to, and when is your next bazaar or community event?',
		close: "JazakAllah khair. I'll email the catalog over and follow up {followup}."
	},
	{
		id: 'cafe',
		label: 'Café / Dessert Shop / Bakery',
		icon: '☕',
		why: 'People buying cakes, sweets and gift boxes for occasions need a card with it.',
		categories: [],
		opener:
			"Hi {owner}! This is {rep} with {brand} — we're a local card studio in Fremont. Quick question: when customers pick up a cake or a gift box from {store}, do they ever ask if you have cards?",
		body: [
			'(Let them answer — most say yes.) That\'s exactly why I\'m calling.',
			'We make beautiful occasion cards — Eid, celebrations, family moments — that pair perfectly with a dessert order.',
			'It\'s a small rack by the register, and it adds {retail} to tickets that are already happening.'
		],
		ask: 'Would you be open to me dropping off a few samples so you can see how they look next to your register?',
		close: "Great, I'll text you the catalog now and come by {followup}. Thanks, {owner}!"
	}
];

export const voicemail =
	"Hi {owner}, this is {rep} with {brand}, a local greeting card studio in Fremont, California. We make Eid and occasion cards rooted in Muslim cultures, and I think they'd be a great fit for {store}. I'll text over our catalog so you can take a look — you can reach me back at this number anytime. Thanks, and have a great day!";

export const followUpText =
	"Hi {owner}, it's {rep} from {brand} — thanks for your time today! Here's our catalog: {catalog} — happy to drop off free samples whenever works for you.";

export const followUpEmail = {
	subject: 'Greeting cards for {store} — {brand} catalog',
	body: `Hi {owner},

Thanks for taking the time to speak with me today. As promised, here's our catalog:
{catalog}

A few quick details:
• {origin}
• Wholesale: {wholesale} per card (suggested retail {retail} — {margin} margin)
• Opening order: {minimum} cards minimum, mix & match in packs of {packSize} (about {openingCost})
• Volume pricing: {volumePrice} per card at {volumeQty}+ cards
• Reorders: {reorderMinimum} card minimum
• {sample}

I'd love to drop off a sample pack so you can see the cards in person. What day works best this week?

Best,
{rep}
{brand}`
};

export const objections = [
	{
		q: "We don't sell cards.",
		a: "Totally understand — most of our stores didn't either. That's actually the opportunity: your customers are buying gifts and leaving to find a card somewhere else. A small counter display lets you capture that without changing anything else in the store."
	},
	{
		q: "We already have a card supplier.",
		a: "That's great — this wouldn't replace them. We fill a specific gap: cards designed for Muslim families and Eid. Most big suppliers don't carry anything that really fits. Would you be open to adding a few designs alongside what you have?"
	},
	{
		q: "Send me something / I'm busy.",
		a: "Absolutely, I'll keep it short. What's the best email or number to text the catalog to? And is there a better time later this week for a 2-minute follow-up?"
	},
	{
		q: "It's too expensive / margins are too low.",
		a: "Fair question. At {retail}, cards are a low-risk impulse buy for customers. You buy at {wholesale}, so you keep {profitPerCard} on every card — a {margin} margin. An opening order is only {minimum} cards (about {openingCost}), and at {volumeQty}+ cards the price drops to {volumePrice}."
	},
	{
		q: "What if they don't sell?",
		a: "We keep the first order small so there's very little risk, and we'll help you place them where they'll move — usually right by the register. (If approved: we can also do the first order on consignment.)"
	},
	{
		q: "Eid is too far away / it's not the season.",
		a: "That's actually the best time to plan — stores that set up early get the full rush. We can lock in your order now and deliver a few weeks before Eid so you're ready."
	},
	{
		q: "I need to talk to my partner / the owner.",
		a: "Of course. Can I send the catalog to both of you? And would it help if I dropped off samples so you can show them in person?"
	}
];

export const callTips = [
	'Smile while you talk — it comes through on the phone.',
	'Ask for the owner or buyer by name if you can find it first (Google, Instagram, Yelp).',
	'Best call windows: Tue–Thu, 10–11:30am or 2–4pm. Avoid lunch rush and weekends.',
	'Goal of the first call is NOT a sale — it\'s getting permission to send the catalog or drop off samples.',
	'Always end with a specific next step and date.',
	'Log every call (store, who you spoke with, outcome, follow-up date).'
];
