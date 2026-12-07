<script>
	import { onMount } from 'svelte';
	import Api from '$lib/api/api';
	import {
		TERMS,
		DEFAULT_PRICING,
		pitches,
		voicemail,
		followUpText,
		followUpEmail,
		objections,
		callTips
	} from '$lib/pitch/pitches.js';

	let rep = '';
	let store = '';
	let owner = '';
	let followup = 'later this week';
	let selectedId = pitches[0].id;
	let categories = [];
	let catalogError = false;
	let copied = '';
	let loaded = false;
	let pricing = { ...DEFAULT_PRICING };
	let editingPricing = false;

	const money = (n) => '$' + (Number(n) || 0).toFixed(2);
	$: margin = pricing.retail > 0 ? Math.round((1 - pricing.wholesale / pricing.retail) * 100) : 0;
	$: profitPerCard = pricing.retail - pricing.wholesale;
	$: openingCost = pricing.minimum * pricing.wholesale;
	$: isCustomPricing = Object.keys(DEFAULT_PRICING).some(
		(k) => Number(pricing[k]) !== DEFAULT_PRICING[k]
	);

	$: selected = pitches.find((p) => p.id === selectedId);
	const catalogUrl = TERMS.catalogUrl;

	// Re-run fill() whenever any field changes.
	$: vars = {
		rep: rep || '[your name]',
		store: store || '[store name]',
		owner: owner || 'there',
		followup: followup || 'later this week',
		catalog: catalogUrl,
		brand: TERMS.brand,
		retail: money(pricing.retail),
		wholesale: money(pricing.wholesale),
		margin: margin + '%',
		profitPerCard: money(profitPerCard),
		minimum: String(pricing.minimum),
		openingCost: money(openingCost),
		packSize: String(pricing.packSize),
		volumeQty: String(pricing.volumeQty),
		volumePrice: money(pricing.volumePrice),
		reorderMinimum: String(pricing.reorderMinimum),
		origin: TERMS.origin,
		sample: TERMS.sampleOffer
	};
	$: fill = (text) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

	$: activeProducts = categories.flatMap((c) =>
		c.products.filter((p) => p.active).map((p) => ({ ...p, categoryTitle: c.title }))
	);
	$: recommended = selected.categories.length
		? activeProducts.filter((p) =>
				selected.categories.some((name) =>
					p.categoryTitle.toLowerCase().includes(name.toLowerCase())
				)
		  )
		: activeProducts;
	$: catalogCategories = categories.filter((c) => c.products.some((p) => p.active));

	$: fullScript = selected
		? [
				'OPENER',
				fill(selected.opener),
				'',
				'PITCH',
				...selected.body.map((b) => '• ' + fill(b)),
				'',
				'THE ASK',
				fill(selected.ask),
				'',
				'CLOSE',
				fill(selected.close)
		  ].join('\n')
		: '';

	$: emailSubject = fill(followUpEmail.subject);
	$: emailBody = fill(followUpEmail.body);

	function productTitle(p) {
		return p.title.split('(')[0].trim();
	}

	function productImage(p) {
		return p.greeting_card?.front_image_url || p.image_url;
	}

	async function copy(text, key) {
		try {
			await navigator.clipboard.writeText(text);
			copied = key;
			setTimeout(() => (copied === key ? (copied = '') : null), 1500);
		} catch (e) {
			console.error('Copy failed', e);
		}
	}

	function remember(key, value) {
		try {
			localStorage.setItem('pitch:' + key, value);
		} catch (e) {
			// storage unavailable – ignore
		}
	}

	onMount(async () => {
		try {
			rep = localStorage.getItem('pitch:rep') || '';
			const saved = JSON.parse(localStorage.getItem('pitch:pricing') || 'null');
			if (saved) pricing = { ...DEFAULT_PRICING, ...saved };
		} catch (e) {
			// storage unavailable – ignore
		}
		loaded = true;
		try {
			categories = await Api.get('/categories.json');
		} catch (e) {
			console.error(e);
			catalogError = true;
		}
	});

	$: if (loaded) remember('rep', rep);
	$: if (loaded) remember('pricing', JSON.stringify(pricing));

	function resetPricing() {
		pricing = { ...DEFAULT_PRICING };
	}

	const pricingFields = [
		{ key: 'wholesale', label: 'Wholesale / card', money: true },
		{ key: 'retail', label: 'Suggested retail', money: true },
		{ key: 'minimum', label: 'Opening minimum (cards)' },
		{ key: 'packSize', label: 'Pack size per design' },
		{ key: 'volumeQty', label: 'Volume tier at (cards)' },
		{ key: 'volumePrice', label: 'Volume price / card', money: true },
		{ key: 'reorderMinimum', label: 'Reorder minimum (cards)' }
	];
</script>

<svelte:head>
	<title>Sales Pitch Playbook</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="pitch">
	<header class="intro">
		<h1>Sales Pitch Playbook</h1>
		<p class="sub">
			Cold-call scripts for pitching {TERMS.brand} to stores. Fill in the fields below and every
			script updates automatically.
		</p>
	</header>

	<section class="card fields">
		<label>
			<span>Your name</span>
			<input bind:value={rep} placeholder="e.g. Sara" />
		</label>
		<label>
			<span>Store name</span>
			<input bind:value={store} placeholder="e.g. Noor Books" />
		</label>
		<label>
			<span>Owner / buyer</span>
			<input bind:value={owner} placeholder="e.g. Ahmed" />
		</label>
		<label>
			<span>Follow-up</span>
			<input bind:value={followup} placeholder="e.g. on Thursday" />
		</label>
	</section>

	<section class="card catalog-link">
		<div>
			<strong>Catalog link to send:</strong>
			<a href={catalogUrl} target="_blank" rel="noopener">{catalogUrl}</a>
		</div>
		<button on:click={() => copy(catalogUrl, 'catalog')}>
			{copied === 'catalog' ? 'Copied!' : 'Copy link'}
		</button>
	</section>

	<nav class="tabs" aria-label="Store type">
		{#each pitches as p}
			<button
				class:active={p.id === selectedId}
				on:click={() => (selectedId = p.id)}
				aria-pressed={p.id === selectedId}
			>
				<span class="icon">{p.icon}</span>
				{p.label}
			</button>
		{/each}
	</nav>

	<div class="grid">
		<section class="card script">
			<div class="script-head">
				<h2>{selected.icon} {selected.label}</h2>
				<button on:click={() => copy(fullScript, 'script')}>
					{copied === 'script' ? 'Copied!' : 'Copy script'}
				</button>
			</div>
			<p class="why"><strong>Why they'll care:</strong> {selected.why}</p>

			<div class="step">
				<span class="step-label">1 · Opener</span>
				<p class="say">{fill(selected.opener)}</p>
			</div>

			<div class="step">
				<span class="step-label">2 · Pitch</span>
				<ul>
					{#each selected.body as line}
						<li>{fill(line)}</li>
					{/each}
				</ul>
			</div>

			<div class="step">
				<span class="step-label">3 · The ask</span>
				<p class="say">{fill(selected.ask)}</p>
			</div>

			<div class="step">
				<span class="step-label">4 · Close</span>
				<p class="say">{fill(selected.close)}</p>
			</div>
		</section>

		<aside class="side">
			<section class="card pricing">
				<div class="script-head">
					<h3>Pricing & minimums</h3>
					<button class="small" on:click={() => (editingPricing = !editingPricing)}>
						{editingPricing ? 'Done' : 'Edit'}
					</button>
				</div>
				{#if isCustomPricing}
					<p class="custom-note">
						Custom pricing · <button class="link" on:click={resetPricing}>reset to suggested</button>
					</p>
				{/if}

				{#if editingPricing}
					<div class="price-form">
						{#each pricingFields as f}
							<label>
								<span>{f.label}</span>
								<div class="input-wrap" class:money={f.money}>
									<input
										type="number"
										min="0"
										step={f.money ? '0.05' : '1'}
										bind:value={pricing[f.key]}
									/>
								</div>
								<small>Suggested: {f.money ? money(DEFAULT_PRICING[f.key]) : DEFAULT_PRICING[f.key]}</small>
							</label>
						{/each}
					</div>
				{:else}
					<div class="price-hero">
						<div>
							<span class="big">{money(pricing.wholesale)}</span>
							<small>wholesale / card</small>
						</div>
						<div>
							<span class="big">{money(pricing.retail)}</span>
							<small>retail / card</small>
						</div>
						<div>
							<span class="big">{margin}%</span>
							<small>store margin</small>
						</div>
					</div>
					<dl>
						<dt>Opening order</dt>
						<dd>
							{pricing.minimum} cards min, mix & match in packs of {pricing.packSize}
							<br /><span class="muted">≈ {money(openingCost)} for the store</span>
						</dd>
						<dt>Volume</dt>
						<dd>{money(pricing.volumePrice)} / card at {pricing.volumeQty}+ cards</dd>
						<dt>Reorders</dt>
						<dd>{pricing.reorderMinimum} card minimum</dd>
						<dt>Store profit</dt>
						<dd>{money(profitPerCard)} per card sold</dd>
					</dl>
				{/if}
			</section>

			<section class="card">
				<h3>Quick facts</h3>
				<dl>
					<dt>Brand</dt>
					<dd>{TERMS.brand}</dd>
					<dt>Story</dt>
					<dd>{TERMS.tagline} {TERMS.origin}.</dd>
					<dt>Samples</dt>
					<dd>{TERMS.sampleOffer}</dd>
					<dt>Reorders</dt>
					<dd>{TERMS.reorder}</dd>
					<dt>Consignment</dt>
					<dd>{TERMS.consignment}</dd>
				</dl>
			</section>

			<section class="card">
				<h3>Call tips</h3>
				<ul class="tips">
					{#each callTips as tip}
						<li>{tip}</li>
					{/each}
				</ul>
			</section>
		</aside>
	</div>

	<section class="card">
		<div class="script-head">
			<h2>Products to mention</h2>
			<span class="muted">
				{selected.categories.length ? selected.categories.join(', ') + ' collection' : 'Full catalog'}
			</span>
		</div>
		{#if catalogError}
			<p class="muted">Couldn't load the catalog. Is the API running?</p>
		{:else if !categories.length}
			<p class="muted">Loading catalog…</p>
		{:else if !recommended.length}
			<p class="muted">No active products in this collection yet.</p>
		{:else}
			<div class="products">
				{#each recommended as p}
					<a class="product" href="{TERMS.siteUrl}products/{p.id}" target="_blank" rel="noopener">
						{#if productImage(p)}
							<img src={productImage(p)} alt={productTitle(p)} loading="lazy" />
						{:else}
							<div class="noimg">No image</div>
						{/if}
						<strong>{productTitle(p)}</strong>
						<span class="muted">${p.price} · {p.categoryTitle}</span>
					</a>
				{/each}
			</div>
		{/if}
	</section>

	<div class="grid two">
		<section class="card">
			<div class="script-head">
				<h2>Voicemail</h2>
				<button on:click={() => copy(fill(voicemail), 'vm')}>
					{copied === 'vm' ? 'Copied!' : 'Copy'}
				</button>
			</div>
			<p class="say">{fill(voicemail)}</p>
		</section>

		<section class="card">
			<div class="script-head">
				<h2>Follow-up text</h2>
				<button on:click={() => copy(fill(followUpText), 'sms')}>
					{copied === 'sms' ? 'Copied!' : 'Copy'}
				</button>
			</div>
			<p class="say">{fill(followUpText)}</p>
		</section>
	</div>

	<section class="card">
		<div class="script-head">
			<h2>Follow-up email</h2>
			<div class="btns">
				<button on:click={() => copy(`Subject: ${emailSubject}\n\n${emailBody}`, 'email')}>
					{copied === 'email' ? 'Copied!' : 'Copy'}
				</button>
				<a
					class="btn"
					href="mailto:?subject={encodeURIComponent(emailSubject)}&body={encodeURIComponent(
						emailBody
					)}">Open in email</a
				>
			</div>
		</div>
		<p><strong>Subject:</strong> {emailSubject}</p>
		<pre class="email">{emailBody}</pre>
	</section>

	<section class="card">
		<h2>Handling objections</h2>
		{#each objections as o}
			<details>
				<summary>“{o.q}”</summary>
				<p class="say">{fill(o.a)}</p>
			</details>
		{/each}
	</section>

	<section class="card">
		<h2>Full catalog</h2>
		{#if catalogCategories.length}
			{#each catalogCategories as c}
				<h3 class="cat-title">{c.title}</h3>
				<div class="products">
					{#each c.products.filter((p) => p.active) as p}
						<a class="product" href="{TERMS.siteUrl}products/{p.id}" target="_blank" rel="noopener">
							{#if productImage(p)}
								<img src={productImage(p)} alt={productTitle(p)} loading="lazy" />
							{:else}
								<div class="noimg">No image</div>
							{/if}
							<strong>{productTitle(p)}</strong>
							<span class="muted">${p.price}</span>
						</a>
					{/each}
				</div>
			{/each}
		{:else if !catalogError}
			<p class="muted">Loading catalog…</p>
		{/if}
	</section>
</div>

<style>
	.pitch {
		--accent: #6ab04c;
		--ink: #2d3436;
		--line: #e3e3e3;
		color: var(--ink);
		font-family: 'Work Sans', var(--font-body);
	}

	.intro {
		text-align: center;
		margin-bottom: 1rem;
	}
	.intro h1 {
		font-family: 'Montserrat', sans-serif;
		font-weight: 700;
		color: var(--accent);
		margin-bottom: 0.25rem;
	}
	.sub,
	.muted {
		color: #777;
	}
	.muted {
		font-size: 0.85rem;
	}

	.card {
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 10px;
		padding: 1rem 1.25rem;
		margin-bottom: 1rem;
	}

	h2 {
		font-size: 1.15rem;
		font-weight: 700;
		margin: 0 0 0.5rem;
	}
	h3 {
		font-size: 1rem;
		margin: 0 0 0.5rem;
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 0.75rem;
	}
	.fields label {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.8rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		color: #666;
	}
	.fields input {
		font: inherit;
		font-size: 1rem;
		text-transform: none;
		letter-spacing: normal;
		padding: 0.5rem 0.6rem;
		border: 1px solid #ccc;
		border-radius: 6px;
		color: var(--ink);
	}
	.fields input:focus {
		outline: 2px solid var(--accent);
		border-color: transparent;
	}

	.catalog-link {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
		background: #f4faf1;
		border-color: #cfe8c4;
	}
	.catalog-link a {
		word-break: break-all;
	}

	button,
	.btn {
		font: inherit;
		font-size: 0.85rem;
		font-weight: 600;
		background: var(--accent);
		color: #fff;
		border: none;
		border-radius: 6px;
		padding: 0.45rem 0.9rem;
		cursor: pointer;
		white-space: nowrap;
		text-decoration: none;
		display: inline-block;
	}
	button:hover,
	.btn:hover {
		filter: brightness(0.93);
		text-decoration: none;
	}
	.btns {
		display: flex;
		gap: 0.5rem;
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	.tabs button {
		background: #fff;
		color: var(--ink);
		border: 1px solid var(--line);
		white-space: normal;
		text-align: left;
	}
	.tabs button.active {
		background: var(--ink);
		color: #fff;
		border-color: var(--ink);
	}
	.icon {
		margin-right: 0.25rem;
	}

	.grid {
		display: grid;
		grid-template-columns: 2fr 1fr;
		gap: 1rem;
		align-items: start;
	}
	.grid.two {
		grid-template-columns: 1fr 1fr;
	}
	.grid > .card,
	.side .card {
		margin-bottom: 0;
	}
	.grid {
		margin-bottom: 1rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.script-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-bottom: 0.5rem;
	}
	.script-head h2 {
		margin: 0;
	}

	.why {
		background: #fff8e6;
		border-radius: 6px;
		padding: 0.5rem 0.75rem;
		font-size: 0.9rem;
	}

	.step {
		border-left: 3px solid var(--accent);
		padding-left: 0.85rem;
		margin: 1rem 0;
	}
	.step-label {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--accent);
	}
	.say {
		font-size: 1.02rem;
		line-height: 1.6;
		margin: 0.25rem 0 0;
	}
	.step ul {
		margin: 0.25rem 0 0;
		padding-left: 1.1rem;
		line-height: 1.6;
	}
	.step li {
		margin-bottom: 0.35rem;
	}

	dl {
		margin: 0;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.35rem 0.75rem;
		font-size: 0.88rem;
	}
	dt {
		font-weight: 700;
	}
	dd {
		margin: 0;
	}

	.tips {
		padding-left: 1.1rem;
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.5;
	}
	.tips li {
		margin-bottom: 0.35rem;
	}

	.products {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 0.75rem;
	}
	.product {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		color: var(--ink);
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 0.5rem;
		font-size: 0.9rem;
		transition: border-color 0.2s;
	}
	.product:hover {
		border-color: var(--accent);
		text-decoration: none;
	}
	.product img,
	.noimg {
		width: 100%;
		aspect-ratio: 5 / 7;
		object-fit: cover;
		border-radius: 4px;
		background: #f2f2f2;
	}
	.noimg {
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		font-size: 0.8rem;
	}
	.cat-title {
		margin-top: 1rem;
	}

	.email {
		white-space: pre-wrap;
		font-family: inherit;
		font-size: 0.95rem;
		background: #fafafa;
		box-shadow: none;
		border: 1px solid var(--line);
		line-height: 1.55;
	}

	details {
		border-bottom: 1px solid var(--line);
		padding: 0.6rem 0;
	}
	details:last-child {
		border-bottom: none;
	}
	summary {
		cursor: pointer;
		font-weight: 600;
	}
	details .say {
		margin-top: 0.5rem;
		padding-left: 0.85rem;
		border-left: 3px solid var(--accent);
	}

	.pricing {
		border-color: #cfe8c4;
	}
	button.small {
		padding: 0.25rem 0.7rem;
		font-size: 0.8rem;
	}
	button.link {
		background: none;
		color: var(--accent);
		padding: 0;
		font-size: inherit;
		text-decoration: underline;
	}
	.custom-note {
		font-size: 0.8rem;
		color: #b7791f;
		margin: 0 0 0.5rem;
	}
	.price-hero {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.5rem;
		text-align: center;
		background: #f4faf1;
		border-radius: 8px;
		padding: 0.6rem 0.25rem;
		margin-bottom: 0.75rem;
	}
	.price-hero .big {
		display: block;
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--accent);
	}
	.price-hero small {
		font-size: 0.7rem;
		color: #777;
	}
	.price-form {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.price-form label {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		font-size: 0.8rem;
		font-weight: 600;
	}
	.price-form small {
		font-weight: 400;
		color: #888;
	}
	.input-wrap {
		position: relative;
	}
	.input-wrap.money::before {
		content: '$';
		position: absolute;
		left: 0.55rem;
		top: 50%;
		transform: translateY(-50%);
		color: #888;
	}
	.input-wrap input {
		font: inherit;
		width: 100%;
		box-sizing: border-box;
		padding: 0.4rem 0.55rem;
		border: 1px solid #ccc;
		border-radius: 6px;
	}
	.input-wrap.money input {
		padding-left: 1.3rem;
	}

	@media (max-width: 800px) {
		.grid,
		.grid.two {
			grid-template-columns: 1fr;
		}
	}
</style>
