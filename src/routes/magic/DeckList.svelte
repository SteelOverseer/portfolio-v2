<script>
import Fa from 'svelte-fa';
import { faArrowsRotate } from '@fortawesome/free-solid-svg-icons';

/**
 * @typedef {{ title: string, cards: any[] }} Section
 */

/** @type {{
 *   commanders?: any[] | null,
 *   sections?: Section[],
 *   showCardPreview: (card: any) => void,
 *   rotateCard: (card: any) => void,
 *   handleCardClick: (card: any) => void
 * }} */
let {
  commanders = null,
  sections = [],
  showCardPreview,
  rotateCard,
  handleCardClick
} = $props();

/** @param {string} name */
const formatMainName = (name) => name.split(' // ')[0]

/** @param {any} card */
const isDoubleFaced = (card) => card.name.includes(' // ') && card.faces?.length > 1

/** Counts copies, not unique cards, so a deck's sections add up to its size
 * @param {any[]} cards */
const countCards = (cards) => cards.reduce((total, card) => total + (card.quantity || 1), 0)
</script>

{#snippet cardRow(/** @type {any} */ card, /** @type {boolean} */ isCommander)}
  <!-- Hover previews for mouse users; the button's focus does the same for keyboard users -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="card-row"
    class:premium-banner={isCommander}
    style={isCommander ? `--art-url: url('${card.faces?.[0]?.art_crop || ''}')` : undefined}
    onmouseenter={() => showCardPreview(card)}
  >
    <button
      type="button"
      class="card-name-btn"
      onfocus={() => showCardPreview(card)}
      onclick={() => handleCardClick(card)}
    >
      {#if !isCommander}
        <span class="quantity">{card.quantity || 1}</span>
      {/if}
      <span class="card-name">{formatMainName(card.name)}</span>
    </button>

    {#if isDoubleFaced(card)}
      <button
        type="button"
        class="rotate-card"
        aria-label={`Flip ${formatMainName(card.name)}`}
        onfocus={() => showCardPreview(card)}
        onclick={() => rotateCard(card)}
      >
        <Fa icon={faArrowsRotate} />
      </button>
    {/if}
  </div>
{/snippet}

<div id="decklist">
  {#if commanders?.length}
    <div class="category-block">
      <h3>{commanders.length > 1 ? 'Commanders' : 'Commander'}</h3>
      <hr>
      {#each commanders as commander}
        {@render cardRow(commander, true)}
      {/each}
    </div>
  {/if}

  {#each sections as section}
    {#if section.cards.length > 0}
      <div class="category-block">
        <h3>{section.title} <span class="count">({countCards(section.cards)})</span></h3>
        <hr>
        {#each section.cards as card}
          {@render cardRow(card, false)}
        {/each}
      </div>
    {/if}
  {/each}
</div>

<style lang="scss">
  #decklist {
    border: 3px solid #660033;
    box-shadow: #000000 6px 2px 8px 0px;
    background-color: #121212; /* Gives contrast to the light text rows */
    color: #ffffff;
    
    column-count: 3;
    column-gap: 24px;
    padding: 2rem;
    margin-right: 20px;
  }

  .category-block {
    break-inside: avoid-column;
    display: flex;
    flex-direction: column;
    margin-bottom: 24px;
  }

  h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    color: #e0e0e0;
    text-transform: uppercase;
    letter-spacing: 0.05em;

    .count {
      color: #888888;
      font-weight: 400;
    }
  }

  hr {
    width: 100%;
    border: 0;
    border-top: 1px solid #660033;
    margin: 6px 0 10px 0;
  }

  .card-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 2px 8px;
    margin-bottom: 2px;
    border-radius: 4px;
    transition: all 0.15s ease-in-out;

    &:hover {
      background-color: rgba(255, 255, 255, 0.07);
      color: #ffffff;
      
      .card-name-btn {
        padding-left: 4px;
      }

      .rotate-card {
        opacity: 0.7;
      }
    }
  }

  .card-name-btn {
    flex-grow: 1;
    background: none;
    border: none;
    padding: 4px 0;
    margin: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    text-align: left;
    overflow: hidden;
    transition: padding 0s ease-in-out;
    display: flex;
    flex-direction: row;

    &:focus-visible {
      outline: 2px solid #d9d9d9;
      outline-offset: 2px;
      border-radius: 2px;
    }

    .quantity {
      font-weight: 700;
      color: #888888;
      min-width: 28px;
      font-size: 0.95rem;
      line-height: 1.4;
    }

    .card-name {
      font-size: 0.95rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: block;
    }
  }

  .rotate-card {
    background: none;
    border: none;
    padding: 6px;
    margin: 0 0 0 8px;
    font: inherit;
    color: inherit;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0.3;
    border-radius: 4px;
    transition: all 0s ease-in-out;

    &:hover,
    &:focus-visible {
      opacity: 1 !important;
      background-color: rgba(255, 255, 255, 0.15);
      color: #00cc44;
    }
  }

  .premium-banner {
    height: 45px;
    margin-top: 4px;
    margin-bottom: 8px;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    
    background-image: 
      linear-gradient(90deg, rgba(15, 15, 15, 0.9) 35%, rgba(15, 15, 15, 0.3) 100%),
      var(--art-url);
    background-size: cover;
    background-position: center 25%;

    .card-name {
      font-weight: 700;
      color: #ffffff;
      text-shadow: 1px 1px 3px rgba(0,0,0,0.8);
    }

    &:hover {
      padding-left: 16px;
      background-image: 
        linear-gradient(90deg, rgba(102, 0, 51, 0.95) 40%, rgba(15, 15, 15, 0.2) 100%),
        var(--art-url);
    }
  }

  @media only screen and (max-width: 800px) {
    #decklist {      
      column-count: 1;
      width: 100%;
      margin-right: 0px;
      padding: 1.25rem;
    }
  }
</style>