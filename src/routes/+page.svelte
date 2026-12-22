<script lang="ts">
  import { marked } from 'marked';
  import mission from '$lib/mission.md?raw';
  import './office.css';

  const contacts: { topic: string; address: string }[] = [
    { topic: 'General inquiries', address: 'office@signwriting.org' }
  ];
  const general = contacts[0];
</script>

<svelte:head>
  <title>Sutton SignWriting Office</title>
</svelte:head>

<a class="skip" href="#main">Skip to main content</a>
<main id="main" tabindex="-1">
  <header id="top">
    <h1>Sutton SignWriting Office</h1>
    {@html marked.parse(mission, { async: false })}
    <a href="#contact">Contact the Office <span aria-hidden="true">↓</span></a>
  </header>

  <section>
    <h2 id="contact" tabindex="-1">Contact the Office</h2>
    <p>
      Steve Slevinski coordinates correspondence for the Office.
      If you’re unsure where to begin, write to
      <a href="mailto:{general.address}?subject={encodeURIComponent(general.topic)}">{general.address}</a>.
    </p>
  </section>
</main>
