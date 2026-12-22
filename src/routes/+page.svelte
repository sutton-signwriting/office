<script lang="ts">
  import '@fontsource-variable/public-sans';
  import '@fontsource-variable/source-serif-4/standard.css';
  import './office.css';
  import countries from '../lib/countries.json';
  import contacts from '../lib/contacts.json';
  import partners from '../content/partners.md?raw';
  import { marked } from 'marked';

  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const places = Object.entries(countries)
    .map(([code, languages]) => ({ code, country: names.of(code) ?? code, languages }))
    .sort((a, b) => a.country.localeCompare(b.country, 'en'));
</script>

<svelte:head>
  <title>Sutton SignWriting Office</title>
  <meta name="description" content="Meet the three stewards of Sutton SignWriting. Contact the Office about education, research, partnerships and preserving sign language dictionaries." />
  <link rel="canonical" href="https://office.signwriting.org/" />
  <script src="/countries.js" defer></script>
</svelte:head>

<a href="#main" class="skip">Skip to content</a>
<header id="top">
  <div class="wrap bar">
    <a class="brand" href="#top"><img src="/favicon.svg" width="38" height="38" alt="" /> Sutton SignWriting Office</a>
    <nav aria-label="Main">
      <a href="#stewards">Stewards</a>
      <a href="#work">Work with us</a>
      <a href="#places">International</a>
      <a href="#contact">Contact</a>
    </nav>
  </div>
</header>
<main id="main">
  <div class="hero">
    <div class="wrap opening">
      <div>
        <h1>Sutton SignWriting<br />Office</h1>
        <p>We bring teachers, researchers and institutions together to keep sign languages in print and online.</p>
        <div class="actions">
          <a class="button" href="#contact">Contact the Office <span aria-hidden="true">↓</span></a>
          <a href="#work">Work with us <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <figure>
        <div class="seal">
          <img src="/sign.svg" width="90" height="138" alt="SIGN" />
          <img src="/writing.svg" width="68" height="126" alt="WRITING" />
        </div>
        <figcaption>Sign &amp; Writing · American Sign Language</figcaption>
      </figure>
    </div>
  </div>
  <section class="wrap" id="stewards">
    <h2>Three Stewards</h2>
    <div class="people">
      <article>
        <div class="role">01 &nbsp; The writing system</div>
        <h3>Valerie Sutton</h3>
        <p>Valerie created Sutton SignWriting. Her symbols let writers record handshapes, movement and facial expressions on the page.</p>
        <a href="https://www.signwriting.org/lessons/">Explore Valerie’s lessons ↗</a>
      </article>
      <article>
        <div class="role">02 &nbsp; Writing and teaching</div>
        <h3>Adam Frost</h3>
        <p>Adam teaches American Sign Language and writes in SignWriting. He refined the drawings that give the digital symbols their shape.</p>
        <a href="mailto:education@signwriting.org">Ask about teaching ↗</a>
      </article>
      <article>
        <div class="role">03 &nbsp; Technology and continuity</div>
        <h3>Steve Slevinski</h3>
        <p>Steve developed Formal SignWriting and built SignPuddle. He maintains the software and works with partners to preserve the dictionaries.</p>
        <a href="https://steveslevinski.me/">Read Steve’s work ↗</a>
      </article>
    </div>
  </section>
  <section class="wrap split" id="work">
    <h2>Work with us</h2>
    <div>{@html marked.parse(partners, { async: false })}</div>
  </section>
  <section class="wrap split" id="contact">
    <div>
      <h2>Contact the Office</h2>
      <p>Steve Slevinski coordinates correspondence. If you’re unsure where to start, write to the Office.</p>
    </div>
    <dl>
      {#each contacts as [topic, alias]}
        <div>
          <dt>{topic}</dt>
          <dd><a href="mailto:{alias}@signwriting.org?subject={encodeURIComponent(topic)}">{alias}@signwriting.org</a></dd>
        </div>
      {/each}
    </dl>
  </section>
  <section class="wrap split" id="places">
    <h2>International</h2>
    <div>
      <p>Look up sign languages by country. This directory draws on Sutton SignWriting records from September 2026. It covers some of the languages used in each place.</p>
      <details id="directory">
        <summary>Browse sign languages by country</summary>
        <label hidden id="search">Find a country or sign language
          <input type="search" id="query" />
        </label>
        <p id="match" role="status"></p>
        <dl>
          {#each places as place}
            <div data-code={place.code}>
              <dt>{place.country}</dt>
              <dd>{place.languages.join(', ')}</dd>
            </div>
          {/each}
        </dl>
      </details>
      <p><a href="mailto:help@signwriting.org?subject=Translations">Suggest a correction or help translate this site</a></p>
    </div>
  </section>
</main>
<footer id="resources">
  <div class="wrap">
    <h2>Around SignWriting</h2>
    <div class="elsewhere">
      <a href="https://www.signwriting.org/">Lessons and community ↗</a>
      <a href="https://steveslevinski.me/publications/" id="publications">Research and publications ↗</a>
      <a href="https://www.sutton-signwriting.io/">Fonts and developer tools ↗</a>
    </div>
  </div>
</footer>
