<script>
	// Store-facing wholesale catalog. This is the link sales reps send to stores.
	import { onMount } from 'svelte';
	import Api from '$lib/api/api';
	import { TERMS, DEFAULT_PRICING as P } from '$lib/pitch/pitches.js';

	let categories = [];
	let loading = true;
	let error = false;

	const money = (n) => '$' + Number(n).toFixed(2);
	const margin = Math.round((1 - P.wholesale / P.retail) * 100);

	$: collections = categories
		.map((c) => ({ ...c, items: c.products.filter((p) => p.active) }))
		.filter((c) => c.items.length);
	$: designCount = collections.reduce((n, c) => n + c.items.length, 0);

	const title = (p) => p.title.split('(')[0].trim();
	const image = (p) => p.greeting_card?.front_image_url || p.image_url;

	onMount(async () => {
		try {
			categories = await Api.get('/categories.json');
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
				<div class="grid">
					{#each c.items as p}
						<a class="item" href="/products/{p.id}">
							{#if image(p)}
								<img src={image(p)} alt={title(p)} loading="lazy" />
							{:else}
								<div class="noimg">Image coming soon</div>
							{/if}
							<strong>{title(p)}</strong>
							<span class="muted">{money(P.wholesale)} wholesale · {money(P.retail)} retail</span>
						</a>
					{/each}
				</div>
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
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 1rem;
	}
	.item {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		color: var(--ink);
		border: 1px solid var(--line);
		border-radius: 10px;
		padding: 0.6rem;
		transition: border-color 0.2s, transform 0.2s;
	}
	.item:hover {
		border-color: var(--accent);
		transform: translateY(-2px);
		text-decoration: none;
	}
	.item img,
	.noimg {
		width: 100%;
		aspect-ratio: 5 / 7;
		object-fit: cover;
		border-radius: 6px;
		background: #f2f2f2;
	}
	.noimg {
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		font-size: 0.8rem;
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
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
