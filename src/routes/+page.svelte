<script lang="ts">
  import { marked } from 'marked';
  import mission from '$lib/mission.md?raw';
  import { contacts } from '$lib/contacts';
  import { stewards } from '$lib/stewards';
  import { invitations } from '$lib/invitations';
  import './office.css';
</script>

<svelte:head>
  <title>Sutton SignWriting Office</title>
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

<a class="skip" href="#main">Skip to main content</a>
<header id="top">
  <a class="wordmark" href="#top">
    <img src="/favicon.svg" alt="" width="38" height="38" />
    Sutton SignWriting Office
  </a>
  <nav>
    <a href="#stewards">Stewards</a>
    <a href="#work">Work with us</a>
    <a href="#contact">Contact</a>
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
</main>
