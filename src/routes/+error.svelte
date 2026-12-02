<script>
  import { page } from '$app/state';
</script>

<svelte:head>
  <title>{page.status === 404 ? 'Page Not Found' : 'Error'} | Douglas Schultz</title>
</svelte:head>

<div id="error">
  <h2>{page.status}</h2>
  {#if page.status === 404}
    <p>That page doesn't exist. It may have moved, or the link might have a typo.</p>
  {:else}
    <p>Something went wrong on my end. Try again in a bit.</p>
  {/if}
  <a class="beam-link beam-hover" href="/">Head back to the About page</a>
</div>

<style lang="scss">
  #error {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding-top: 3rem;

    h2 {
      font-size: 4rem;
      margin: 0;
      color: #ffffff;

      // Short accent bar, like the site's section dividers
      &::after {
        content: '';
        display: block;
        // Spans the full width of the status number
        width: 100%;
        height: 3px;
        margin: 0.5rem auto 0;
        background: #660033;
      }
    }

    p {
      color: #b3b3b3;
      margin: 1rem 0 1.5rem;
    }
  }
</style>
