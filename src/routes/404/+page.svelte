<script lang="ts">
  import Wordmark from '$lib/Wordmark.svelte';
  import '../office.css';
</script>

<svelte:head>
  <title>Page not found | Sutton SignWriting Office</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<main>
  <header class="opening">
    <div>
      <p class="wordmark"><Wordmark /></p>
      <h1>Page not found</h1>
      <p>We couldn’t find this page. Visit the homepage or contact the Office for help finding what you need.</p>
      <div class="actions">
        <a href="/">Home</a>
        <a href="/#contact">Contact the Office</a>
      </div>
    </div>
  </header>
</main>
