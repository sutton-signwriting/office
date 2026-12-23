<script lang="ts">
  import { metadata, labels, copy } from '$lib/english';
  import Wordmark from '$lib/Wordmark.svelte';
  import '../office.css';
</script>

<svelte:head>
  <title>{labels.missing} | {metadata.title}</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<main>
  <header class="opening">
    <div>
      <p class="wordmark"><Wordmark /></p>
      <h1>{labels.missing}</h1>
      <p>{copy.missing}</p>
      <div class="actions">
        <a href="/" data-print-url={metadata.canonical}>{labels.home}</a>
        <a href="/#contact" data-print-url="{metadata.canonical}#contact">{labels.contactOffice}</a>
      </div>
    </div>
  </header>
</main>
