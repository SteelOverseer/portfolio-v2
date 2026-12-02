<script>
  import '../style.css'
  import Fa from 'svelte-fa'
  import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
  import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons'
  import { onMount } from 'svelte';
  import { preloadData } from '$app/navigation';
  /**
   * @typedef {Object} Props
   * @property {import('svelte').Snippet} [children]
   */

  /** @type {Props} */
  let { children } = $props();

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
      <a href="/">About</a>
      <a href="/projects">Projects</a>
      <a href="/magic">Library</a>
      <a href="/uses">Uses</a>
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