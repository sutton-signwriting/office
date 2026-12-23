<script lang="ts">
  import { metadata, copy, labels, resources } from '$lib/english';
  import Wordmark from '$lib/Wordmark.svelte';
  import { marked } from 'marked';
  import mission from '$lib/mission.md?raw';
  import { contacts } from '$lib/contacts';
  import { countryResources } from '$lib/countryResources';
  import { stewards } from '$lib/stewards';
  import { invitations } from '$lib/invitations';
  import type { PageProps } from './$types';
  import './office.css';

  let { data }: PageProps = $props();
  const directory = $derived(data.directory);
  const sourceDate = new Intl.DateTimeFormat(metadata.locale, { dateStyle: 'long', timeZone: 'UTC' });

  const { title, description, canonical } = metadata;
</script>

<svelte:head>
  <script type="module" src="/directory.js"></script>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content={metadata.locale.replace('-', '_')} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content="{canonical}office.png" />
  <meta property="og:image:alt" content={metadata.imageAlt} />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<a class="skip" href="#main">{labels.skip}</a>
<header id="top">
  <a class="wordmark" href="#top"><Wordmark /></a>
  <nav>
    <a href="#stewards">{labels.stewards}</a>
    <a href="#work">{labels.work}</a>
    <a href="#contact">{labels.contact}</a>
    <a href="#places">{labels.international}</a>
  </nav>
</header>
<main id="main" tabindex="-1">
  <header class="opening">
    <div>
      <h1>{title}</h1>
      {@html marked.parse(mission, { async: false })}
      <div class="actions">
        <a href="#contact">{labels.contactOffice} <span aria-hidden="true">↓</span></a>
        <a href="#work">{labels.work} <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div role="img" aria-labelledby="asl-caption">
      <div class="disc" dir="ltr">
        <img src="/sign.svg" width="45" height="69" alt="" />
        <img src="/writing.svg" width="34" height="63" alt="" />
      </div>
      <p id="asl-caption" aria-hidden="true">{copy.caption}</p>
    </div>
  </header>

  <section aria-labelledby="stewards">
    <h2 id="stewards" tabindex="-1">{labels.profiles}</h2>
    <div class="profiles">
      {#each stewards as steward}
        <article>
          <p class="role">{steward.role}</p>
          <h3>{steward.name}</h3>
          <p>{steward.contribution}</p>
          <a href={steward.href}>
            {steward.action}<span aria-hidden="true">&nbsp;↗</span>
          </a>
        </article>
      {/each}
    </div>
  </section>

  <section aria-labelledby="work">
    <h2 id="work" tabindex="-1">{labels.work}</h2>
    {#each invitations as item}
      <article class="invitation">
        <h3>{item.area}</h3>
        <p>{item.invitation}</p>
        <a href={item.href} data-address={item.address}>{item.action}<span aria-hidden="true">&nbsp;✉</span></a>
      </article>
    {/each}
    <a class="proposal" href="https://steveslevinski.me/support/institutional-stewardship/">
      {copy.proposal}<span aria-hidden="true">&nbsp;↗</span>
    </a>
  </section>

  <section aria-labelledby="contact">
    <h2 id="contact" tabindex="-1">{labels.contactOffice}</h2>
    <p>{copy.office}</p>
    <p>
      {copy.contact} <bdi>{contacts.general.address}</bdi>.
    </p>
    <ul class="contacts">
      {#each Object.values(contacts) as contact}
        <li>
          <strong>{contact.topic}</strong>
          <a dir="ltr" href={contact.href}>{contact.address}</a>
          {#if contact === contacts.security}
            <small>{copy.security}</small>
          {/if}
        </li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="places">
    <h2 id="places" tabindex="-1">{labels.international}</h2>
    <div class="directory-intro">
      <p>{copy.directory}</p>
      <p>
        {directory.attribution} · <time datetime={directory.date}>{sourceDate.format(new Date(directory.date))}</time>
      </p>
      <a href={contacts.translations.href} data-address={contacts.translations.address}>{labels.correction}<span aria-hidden="true">&nbsp;✉</span></a>
    </div>
    <details>
      <summary>{labels.browse}</summary>
      <div id="filters" hidden>
        <label>{labels.country}
          <select autocomplete="off">
            <option value="">{labels.all}</option>
            {#each directory.countries as country (country.code)}
              <option value={country.code}>{country.name}</option>
            {/each}
          </select>
        </label>
        <label>{labels.search}
          <input type="search" autocomplete="off" spellcheck="false" />
        </label>
        <button type="button">{labels.clear}</button>
        <span role="status" aria-live="polite"></span>
        <a hidden href="#places">{labels.share}</a>
      </div>
      <div class="international-sign">
        <h3>{directory.international.name}</h3>
        <p>{copy.internationalSign}</p>
      </div>
      <ul class="countries" aria-label={labels.countries}>
        {#each directory.countries as country (country.code)}
          <li data-code={country.code}>
            <h3>{country.name}</h3>
            <ul>
              {#each country.languages as language (language.id)}
                <li>{language.name}</li>
              {/each}
            </ul>
            {#if countryResources[country.code]}
              <a href={countryResources[country.code]}>
                SignWriting resources for {country.name}<span aria-hidden="true">&nbsp;↗</span>
              </a>
            {/if}
          </li>
        {/each}
      </ul>
    </details>
  </section>
</main>

<footer>
  <a class="wordmark" href="#top"><Wordmark /></a>
  <h2 id="resources" tabindex="-1">{labels.around}</h2>
  <ul>
    {#each resources as resource}
      <li>
        <a href={resource.href}>{resource.name}<span aria-hidden="true">&nbsp;↗</span></a>
        {resource.description}
      </li>
    {/each}
  </ul>
</footer>
