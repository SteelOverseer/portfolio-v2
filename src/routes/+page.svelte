<script>
/**
  * @typedef {Object} OwnedGame
  * @property {string} appid
  * @property {string} name
  * @property {number} playtime_2weeks
  * @property {number} playtime_forever
  * @property {string} img_icon_url
  * @property {string} img_logo_url
  * @property {boolean} has_community_visible_stats
  * @property {number} rtime_last_played
*/

  let { data } = $props()
  /** @type { OwnedGame[] } */
  const topFiveGames = $derived(data?.topFiveGames ?? []);

  /** @type { OwnedGame | undefined } */
  const latestGame = $derived(data?.latestGame)

  /**
   * Current art from the store API, or the legacy URL if the lookup failed.
   * @param {string} appid
   */
  /** @param {number} minutes */
  const formatHours = (minutes) => {
    const hours = Math.round(minutes / 60)
    return `${hours} ${hours === 1 ? 'Hour' : 'Hours'} Played`
  }

  const gameArt = (appid) =>
    data?.gameArt?.[appid] ?? `https://steamcdn-a.akamaihd.net/steam/apps/${appid}/library_600x900.jpg`
</script>

<svelte:head>
  <title>Douglas Schultz</title>
  <meta property="og:title" content="Douglas Schultz" />
</svelte:head>

<div id="about">
  <div>
    <h2>Hi, I'm Doug</h2>
  </div>
  <div>
    <p>
      I'm a full-stack software engineer who likes building cool things and making life easier for the people who use them.
      <br><br>
      My day job is at IDI Billing Solutions. Despite the name, it's a lot more than billing: our software handles everything
      for telecom companies, from selling you a phone and turning it on to you paying the bill.
      On the side, I do contract work for <a class="beam-link beam-hover" href="https://roctechworks.com/#/" target="_blank" rel="noopener noreferrer">RocTechWorks</a>.
    </p>

    <h3>The Fun Stuff</h3>
    I've been an avid gamer my entire life. It started with <em>The Legend of Zelda</em>, <em>Metroid Prime</em>, and
    <em>Super Smash Bros.</em> on Nintendo, and has grown into a wide variety of games on my custom-built gaming PC.
    My Steam library keeps growing, but these are my top five most-played of all time.
    <br>
    <div id="steam-games">
      {#each topFiveGames as game}
        <div class="steam-game">
          <img 
            src={gameArt(game.appid)} 
            alt={game.name}
            width="200"
            height="300"
          >
          <div class="game-name">
            {game.name}
          </div>
          <div class="playtime">
            {formatHours(game.playtime_forever)}
          </div>
        </div>
      {/each}
    </div>
    <div id="currently-playing">
      <span id="currently-playing-blurb">
        <p>
          <em>Destiny 2</em> used to be my daily driver, but lately I've been branching out more into new titles.
        </p>
        {#if latestGame}
          Currently I'm playing:
        {:else}
          However, it looks like I've been too busy {data.busyPhrase} to pick up a game lately.
        {/if}
      </span>
      {#if latestGame}
        <div class="steam-game">
          <img 
            src={gameArt(latestGame.appid)} 
            alt={latestGame.name}
            width="200"
            height="300"
          >
          <div class="game-name">
            {latestGame.name}
          </div>
          <div class="playtime">
            {formatHours(latestGame.playtime_forever)}
          </div>
        </div>
      {/if}
    </div>
    <br>
      <p>
        Beyond video games, my biggest passion is <strong>Magic: The Gathering</strong>. 
        I've been playing casually since 2007, and now I meet up with friends weekly to play Commander.
        Head on over to the Library tab to check out some of my commanders!
      </p>
    <br>
  </div>
</div>

<style lang="scss">
  #steam-games {
    display: flex;
    justify-content: space-evenly;
    gap: 1rem;
    margin-top: 1rem;
    margin-bottom: 1rem;
  }

  .steam-game {
    display: flex;
    flex-direction: column;
    align-items: center;
    // min-content keeps the card as wide as the cover; long names wrap instead
    width: min-content;
    text-align: center;
    padding: 0.75rem;
    background: #1a1a1a;
    border: 1px solid #262626;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    transition: border-color 0.2s ease, transform 0.2s ease;

    &:hover {
      border-color: #660033;
      transform: translateY(-2px);
    }

    img {
      margin-bottom: 0.5rem;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
    }

    .playtime {
      color: #b3b3b3;
    }
  }

  .playtime {
    font-size: small;
  }

  // Extra top margin keeps this card from reading as part of the top five row
  #currently-playing {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 1.5rem;
    margin-top: 2.5rem;

    #currently-playing-blurb {
      width: 300px;
    }
  }


  @media only screen and (max-width: 1100px) {
    #steam-games {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      img {
        width: 100px;
        height: auto;
      }
    }

    #currently-playing {
      flex-direction: column;
      gap: 1rem;

      #currently-playing-blurb {
        width: 100%;
      }
    }

    .steam-game {
      padding: 0.5rem;
    }
  }
</style>