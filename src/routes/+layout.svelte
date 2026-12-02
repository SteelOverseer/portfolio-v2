<script>
  import '../style.css'
  import Fa from 'svelte-fa'
  import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
  import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons'
  import { onMount } from 'svelte';
  import { preloadData } from '$app/navigation';
  import { page } from '$app/state';
  /**
   * @typedef {Object} Props
   * @property {import('svelte').Snippet} [children]
   */

  /** @type {Props} */
  let { children } = $props();

  const navLinks = [
    { href: '/', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/magic', label: 'Library' },
    { href: '/uses', label: 'Uses' }
  ];

  /** @param {string} href */
  const isCurrent = (href) =>
    href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

  onMount(async () => {
    try {
      await Promise.all([
        preloadData('/magic'),
      ]);
    } catch (error) {
      console.error('Background preloading failed:', error);
    }
  });
</script>

<div id="layout">
  <div id="header">
    <h1>
      Douglas Schultz
    </h1>
    <div id="links">
      <a href="mailto:doug@dougschultz.dev" aria-label="Email">
        <Fa icon={faEnvelope} style="font-size: 30px;" />
      </a>
      <a href="https://github.com/SteelOverseer" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <Fa icon={faGithub} style="font-size: 30px;" />
      </a>
      <a href="https://www.linkedin.com/in/douglas-schultz-7a9819a7/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
        <Fa icon={faLinkedin} style="font-size: 30px;" />
      </a>
    </div>
    
    <div id="subtext">
      Full-stack software engineer. Gamer. Magic player.
    </div>
  
    <nav>
      {#each navLinks as link}
        <a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>{link.label}</a>
      {/each}
    </nav>
  </div>

  <div id="content">
    {@render children?.()}
  </div>
</div>


<style lang="scss">
  #layout {
    font-family: Sentient;
    color: white;
    display: flex;
    flex-direction: column;
    align-items: center;
    
    #header {
      border-bottom: 5px solid #660033;
      // Faint maroon wash that fades out before the text so contrast is unaffected
      background: linear-gradient(180deg, rgba(102, 0, 51, 0.35) 0%, rgba(102, 0, 51, 0) 100%);
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-bottom: 1rem;

      #links {
        display: flex;
        flex-direction: row;
        justify-content: space-evenly;
        width: 8rem;

        // Light icons for contrast on #131313; hover glow matches .beam-hover links
        a {
          color: #d9d9d9;
          transition: color 0.2s ease, filter 0.2s ease;

          &:hover,
          &:focus-visible {
            color: #ffffff;
            filter: drop-shadow(0 0 6px rgba(0, 255, 102, 0.8)) drop-shadow(0 0 12px rgba(0, 255, 102, 0.4));
          }
        }
      }

      #subtext {
        padding: 1rem;
      }

      h1 {
        margin-bottom: 5px;
      }

      nav {
        width: 100%;
        display: flex;
        flex-direction: row;
        justify-content: space-around;
        
        a {
          font-size: x-large;
          text-decoration: none;
          padding-bottom: 4px;
          // Transparent border keeps every link the same height as the current one
          border-bottom: 3px solid transparent;
          transition: text-shadow 0.2s ease, border-color 0.2s ease;

          &:hover,
          &:focus-visible {
            text-shadow: 0 0 10px rgba(0, 255, 102, 0.8), 0 0 20px rgba(0, 255, 102, 0.4);
          }

          &[aria-current='page'] {
            border-bottom-color: #660033;
          }
        }
      }
    }

    #content {
      width: 90%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-bottom: 5rem;
    }
  }

</style>