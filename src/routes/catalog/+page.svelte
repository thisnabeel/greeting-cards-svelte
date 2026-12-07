<script>
	// Store-facing wholesale catalog. This is the link sales reps send to stores.
	import { onMount } from 'svelte';
	import Api from '$lib/api/api';
	import { TERMS, DEFAULT_PRICING as P } from '$lib/pitch/pitches.js';
	import { buildCardViews } from '$lib/cardStudio/cardViews.js';

	let categories = [];
	let loading = true;
	let error = false;
	// product id -> { front, back, insideLeft, insideRight, ready }
	let views = {};

	const money = (n) => '$' + Number(n).toFixed(2);
	const margin = Math.round((1 - P.wholesale / P.retail) * 100);

	$: collections = categories
		.map((c) => ({ ...c, items: c.products.filter((p) => p.active) }))
		.filter((c) => c.items.length);
	$: designCount = collections.reduce((n, c) => n + c.items.length, 0);

	const title = (p) => p.title.split('(')[0].trim();
	const fallback = (p) => p.greeting_card?.front_image_url || p.image_url;

	async function loadViews(products) {
		// Build a few cards at a time so the page stays responsive.
		const queue = [...products];
		const worker = async () => {
			while (queue.length) {
				const p = queue.shift();
				const v = p.greeting_card ? await buildCardViews(p.greeting_card) : {};
				views = { ...views, [p.id]: { ...v, ready: true } };
			}
		};
		await Promise.all([worker(), worker(), worker()]);
	}

	onMount(async () => {
		try {
			categories = await Api.get('/categories.json');
			loading = false;
			loadViews(categories.flatMap((c) => c.products.filter((p) => p.active)));
		} catch (e) {
			console.error(e);
			error = true;
		}
		loading = false;
	});
</script>

<svelte:head>
	<title>Wholesale Catalog · {TERMS.brand}</title>
	<meta
		name="description"
		content="Wholesale greeting cards rooted in Muslim cultures. Designed and made in Fremont, CA."
	/>
</svelte:head>

<div class="catalog">
	<header>
		<p class="eyebrow">Wholesale catalog</p>
		<h1>{TERMS.tagline}</h1>
		<p class="sub">{TERMS.origin}.</p>
	</header>

	<section class="terms">
		<div class="stat">
			<span class="big">{money(P.wholesale)}</span>
			<small>wholesale per card</small>
		</div>
		<div class="stat">
			<span class="big">{money(P.retail)}</span>
			<small>suggested retail</small>
		</div>
		<div class="stat">
			<span class="big">{margin}%</span>
			<small>your margin</small>
		</div>
		<div class="stat">
			<span class="big">{P.minimum}</span>
			<small>card opening minimum</small>
		</div>
		<ul>
			<li>Mix & match designs in packs of {P.packSize}</li>
			<li>{money(P.volumePrice)} per card at {P.volumeQty}+ cards</li>
			<li>Reorders from {P.reorderMinimum} cards · {TERMS.reorder.toLowerCase()}</li>
			<li>{TERMS.sampleOffer}</li>
		</ul>
	</section>

	{#if loading}
		<p class="muted center">Loading designs…</p>
	{:else if error}
		<p class="muted center">Couldn't load the catalog right now. Please try again shortly.</p>
	{:else}
		<p class="muted center">{designCount} designs available</p>
		{#each collections as c}
			<section class="collection">
				<h2>{c.title}</h2>
				{#each c.items as p}
					{@const v = views[p.id] || {}}
					<article class="row">
						<div class="row-head">
							<div>
								<h3>{title(p)}</h3>
								<span class="muted">{money(P.wholesale)} wholesale · {money(P.retail)} retail</span>
							</div>
							<a class="view" href="/products/{p.id}">View card →</a>
						</div>
						<div class="views">
							<figure class="panel">
								<div class="frame">
									{#if v.front}
										<img src={v.front} alt="{title(p)} front" loading="lazy" />
									{:else if v.ready}
										{#if fallback(p)}<img src={fallback(p)} alt="{title(p)} front" />{:else}<div class="empty">Image coming soon</div>{/if}
									{:else}
										<div class="skeleton" />
									{/if}
								</div>
								<figcaption>Front</figcaption>
							</figure>
							<figure class="panel inside">
								<div class="frame spread">
									{#if v.insideLeft && v.insideRight}
										<img src={v.insideLeft} alt="{title(p)} inside left" loading="lazy" />
										<img src={v.insideRight} alt="{title(p)} inside right" loading="lazy" />
									{:else if v.ready}
										<div class="empty">Inside preview unavailable</div>
									{:else}
										<div class="skeleton" />
									{/if}
								</div>
								<figcaption>Inside</figcaption>
							</figure>
							<figure class="panel">
								<div class="frame">
									{#if v.back}
										<img src={v.back} alt="{title(p)} back" loading="lazy" />
									{:else if v.ready}
										<div class="empty">Back preview unavailable</div>
									{:else}
										<div class="skeleton" />
									{/if}
								</div>
								<figcaption>Back</figcaption>
							</figure>
						</div>
					</article>
				{/each}
			</section>
		{/each}
	{/if}

	<footer>
		<h2>Interested in carrying {TERMS.brand}?</h2>
		<p>Reply to the rep who sent you this link, and we'll get a free sample pack to you.</p>
	</footer>
</div>

<style>
	.catalog {
		--accent: #6ab04c;
		--ink: #2d3436;
		--line: #e6e6e6;
		color: var(--ink);
		font-family: 'Work Sans', var(--font-body);
	}
	header {
		text-align: center;
		margin-bottom: 1.5rem;
	}
	.eyebrow {
		font-family: 'Cedarville Cursive', cursive;
		font-size: 1.3rem;
		margin: 0;
	}
	h1 {
		font-family: 'Montserrat', sans-serif;
		font-weight: 700;
		color: var(--accent);
		margin: 0.25rem 0;
	}
	.sub,
	.muted {
		color: #777;
	}
	.muted {
		font-size: 0.85rem;
	}
	.center {
		text-align: center;
	}

	.terms {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		background: #f4faf1;
		border: 1px solid #cfe8c4;
		border-radius: 12px;
		padding: 1.25rem;
		margin-bottom: 1.5rem;
	}
	.stat {
		text-align: center;
	}
	.big {
		display: block;
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--accent);
	}
	.stat small {
		color: #666;
		font-size: 0.8rem;
	}
	.terms ul {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 1.5rem;
		margin: 0.5rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.9rem;
	}
	.terms li::before {
		content: '✓ ';
		color: var(--accent);
		font-weight: 700;
	}

	.collection h2 {
		font-family: 'Montserrat', sans-serif;
		font-weight: 700;
		font-size: 1.3rem;
		text-align: center;
		margin: 1.5rem 0 1rem;
	}
	.row {
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 1rem;
		margin-bottom: 1rem;
	}
	.row-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		flex-wrap: wrap;
		margin-bottom: 0.75rem;
	}
	.row-head h3 {
		margin: 0 0 0.15rem;
		font-family: 'Montserrat', sans-serif;
		font-size: 1.1rem;
	}
	.view {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--accent);
	}
	.views {
		display: grid;
		/* front : inside spread (two panels) : back */
		grid-template-columns: 1fr 2fr 1fr;
		gap: 1rem;
		align-items: end;
	}
	.panel {
		margin: 0;
		min-width: 0;
	}
	.frame {
		aspect-ratio: 5 / 7;
		background: #f4f4f4;
		border-radius: 6px;
		overflow: hidden;
		display: flex;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
	}
	.frame.spread {
		aspect-ratio: 10 / 7;
	}
	.frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		min-width: 0;
	}
	.frame.spread img {
		width: 50%;
	}
	.frame.spread img + img {
		border-left: 1px solid rgba(0, 0, 0, 0.08);
	}
	figcaption {
		text-align: center;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #888;
		margin-top: 0.5rem;
	}
	.empty {
		margin: auto;
		color: #999;
		font-size: 0.8rem;
		text-align: center;
		padding: 0.5rem;
	}
	.skeleton {
		flex: 1;
		background: linear-gradient(90deg, #f0f0f0 25%, #e6e6e6 50%, #f0f0f0 75%);
		background-size: 200% 100%;
		animation: shimmer 1.2s infinite;
	}
	@keyframes shimmer {
		to {
			background-position: -200% 0;
		}
	}

	footer {
		text-align: center;
		margin: 2.5rem 0 1rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
	}
	footer h2 {
		font-size: 1.15rem;
		font-weight: 700;
	}

	@media (max-width: 640px) {
		.terms {
			grid-template-columns: repeat(2, 1fr);
		}
		.views {
			grid-template-columns: 1fr 1fr;
		}
		.panel.inside {
			grid-column: 1 / -1;
			order: 3;
		}
	}
</style>
