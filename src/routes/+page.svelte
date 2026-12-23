<script lang="ts">
  import Wordmark from '$lib/Wordmark.svelte';
  import { marked } from 'marked';
  import mission from '$lib/mission.md?raw';
  import { contacts } from '$lib/contacts';
  import { stewards } from '$lib/stewards';
  import { invitations } from '$lib/invitations';
  import type { PageProps } from './$types';
  import './office.css';

  let { data }: PageProps = $props();
  const directory = $derived(data.directory);
  const sourceDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

  const title = 'Sutton SignWriting Office';
  const description = 'Meet the three stewards of Sutton SignWriting, explore institutional partnerships, and contact the Office.';
  const canonical = 'https://office.signwriting.org/';
</script>

<svelte:head>
  <script type="module" src="/directory.js"></script>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content="{canonical}office.png" />
  <meta property="og:image:alt" content="Sutton SignWriting Office with the signs for SIGN and WRITING in American Sign Language" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<a class="skip" href="#main">Skip to main content</a>
<header id="top">
  <a class="wordmark" href="#top"><Wordmark /></a>
  <nav>
    <a href="#stewards">Stewards</a>
    <a href="#work">Work with us</a>
    <a href="#contact">Contact</a>
    <a href="#places">International</a>
  </nav>
</header>
<main id="main" tabindex="-1">
  <header class="opening">
    <div>
      <h1>Sutton SignWriting Office</h1>
      {@html marked.parse(mission, { async: false })}
      <div class="actions">
        <a href="#contact">Contact the Office <span aria-hidden="true">↓</span></a>
        <a href="#work">Work with us <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div role="img" aria-labelledby="asl-caption">
      <div class="disc">
        <img src="/sign.svg" width="45" height="69" alt="" />
        <img src="/writing.svg" width="34" height="63" alt="" />
      </div>
      <p id="asl-caption" aria-hidden="true">SIGN and WRITING in American Sign Language</p>
    </div>
  </header>

  <section aria-labelledby="stewards">
    <h2 id="stewards" tabindex="-1">Three Stewards</h2>
    <div class="profiles">
      {#each stewards as steward}
        <article>
          <p class="role">{steward.role}</p>
          <h3>{steward.name}</h3>
          <p>{steward.contribution}</p>
          <a href={steward.href}>
            {steward.action}<span aria-hidden="true">&nbsp;{steward.href.startsWith('mailto:') ? '✉' : '↗'}</span>
          </a>
        </article>
      {/each}
    </div>
  </section>

  <section aria-labelledby="work">
    <h2 id="work" tabindex="-1">Work with us</h2>
    {#each invitations as item}
      <article class="invitation">
        <h3>{item.area}</h3>
        <p>{item.invitation}</p>
        <a href={item.href}>{item.action}<span aria-hidden="true">&nbsp;✉</span></a>
      </article>
    {/each}
    <a class="proposal" href="https://steveslevinski.me/support/institutional-stewardship/">
      Read Steve’s proposal for institutional stewardship<span aria-hidden="true">&nbsp;↗</span>
    </a>
  </section>

  <section aria-labelledby="contact">
    <h2 id="contact" tabindex="-1">Contact the Office</h2>
    <p>
      Steve Slevinski coordinates correspondence for the Office.
      If you’re unsure where to begin, write to {contacts.general.address}.
    </p>
    <ul class="contacts">
      {#each Object.values(contacts) as contact}
        <li>
          <strong>{contact.topic}</strong>
          <a href={contact.href}>{contact.address}</a>
          {#if contact === contacts.security}
            <small>Please leave passwords and other credentials out of your message.</small>
          {/if}
        </li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="places">
    <h2 id="places" tabindex="-1">International</h2>
    <div class="directory-intro">
      <p>Find sign languages recorded in the Sutton SignWriting project by country. This directory is incomplete, and we welcome additions and corrections.</p>
      <p>
        {directory.attribution} · <time datetime={directory.date}>{sourceDate.format(new Date(directory.date))}</time>
      </p>
      <a href={contacts.translations.href}>Suggest a correction or help translate this site<span aria-hidden="true">&nbsp;✉</span></a>
    </div>
    <details>
      <summary>Browse sign languages by country</summary>
      <div id="filters" hidden>
        <label>Country
          <select autocomplete="off">
            <option value="">All countries</option>
            {#each directory.countries as country (country.code)}
              <option value={country.code}>{country.name}</option>
            {/each}
          </select>
        </label>
        <label>Find a country or sign language
          <input type="search" autocomplete="off" spellcheck="false" />
        </label>
        <button type="button">Clear</button>
        <span role="status" aria-live="polite"></span>
        <a hidden href="#places">Link to country</a>
      </div>
      <div class="international-sign">
        <h3>{directory.international.name}</h3>
        <p>For communication across countries.</p>
      </div>
      <ul class="countries" aria-label="Countries">
        {#each directory.countries as country (country.code)}
          <li data-code={country.code}>
            <h3>{country.name}</h3>
            <ul>
              {#each country.languages as language (language.id)}
                <li>{language.name}</li>
              {/each}
            </ul>
          </li>
        {/each}
      </ul>
    </details>
  </section>
</main>

<footer>
  <a class="wordmark" href="#top"><Wordmark /></a>
  <h2 id="resources" tabindex="-1">Around SignWriting</h2>
  <ul>
    <li>
      <a href="https://www.signwriting.org/">SignWriting.org<span aria-hidden="true">&nbsp;↗</span></a>
      Learn SignWriting, explore its history, and discover community projects.
    </li>
    <li>
      <a href="https://steveslevinski.me/">SteveSlevinski.me<span aria-hidden="true">&nbsp;↗</span></a>
      Read Steve’s research, publications, and account of his work.
    </li>
    <li>
      <a href="https://www.sutton-signwriting.io/">Sutton-SignWriting.io<span aria-hidden="true">&nbsp;↗</span></a>
      Find Formal SignWriting, fonts, software packages, and developer tools.
    </li>
  </ul>
</footer>
