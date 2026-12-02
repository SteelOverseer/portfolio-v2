<script>
import DeckList from "./DeckList.svelte";
import { afterNavigate, pushState } from "$app/navigation";
import { page } from "$app/state";

/**
  * @typedef {Object} Face
  * @property {string} large
  * @property {string} art_crop
*/

/**
  * @typedef {Object} Card
  * @property {string} name
  * @property {number} quantity
  * @property {string} type_line
  * @property {Face[]} faces
  * @property {string} [error]
*/

/** 
  * @typedef {Object} Deck
  * @property {string} deckName
  * @property {Card[]} commanders
  * @property {Card[]} mainboard
*/

/** @type {{ data: { decks: Deck[] } & import('./$types').PageData }} */
let { data } = $props();

const decks = $derived([...(data.decks || [])].sort((a, b) => a.deckName.localeCompare(b.deckName)))

// The selected deck lives in the URL (?deck=Name) so decks can be linked to.
// This page is prerendered, so the query string can only be read in the
// browser: afterNavigate picks up the deck the page was opened with, and
// pushState records each pick as a history entry so back/forward work.
/** @type {string | null} */
let initialDeckName = $state(null)
afterNavigate(({ to }) => {
  initialDeckName = to?.url.searchParams.get('deck') ?? null
})

const selectedDeckName = $derived(page.state.deck ?? initialDeckName)
const selectedDeck = $derived(decks.find((deck) => deck.deckName === selectedDeckName) ?? null)

/** @param {Deck} deck */
const selectDeck = (deck) => {
  if (deck.deckName === selectedDeckName) return
  const url = new URL(page.url)
  url.searchParams.set('deck', deck.deckName)
  pushState(url, { deck: deck.deckName })
}

// raw (not proxied) so handleHover can compare it to the card it's given
let hoveredCard = $state.raw(null);
let cardPreview = $state(null)
let flipped = $state(false)
let activeMobileCard = $state(null);
let mobileFlip = $state(0)

// Each card goes in exactly one section. Order matters: a card with several
// types (Urza's Saga, Seat of the Synod, artifact creatures) lands in the first
// matching section, so lands and creatures win over artifact/enchantment.
const CATEGORY_ORDER = ['creature', 'land', 'planeswalker', 'battle', 'instant', 'sorcery', 'artifact', 'enchantment']

/** @param {Card[]} cards */
const groupByCategory = (cards) => {
  /** @type {Record<string, Card[]>} */
  const groups = Object.fromEntries(CATEGORY_ORDER.map((category) => [category, []]))
  for (const card of cards) {
    if (card.error) {
      console.error(`${card.error}: ${card.name}`)
      continue
    }
    // Double-faced cards are sorted by their front face
    const frontType = card.type_line?.split(' // ')[0].toLowerCase() ?? ''
    const category = CATEGORY_ORDER.find((type) => frontType.includes(type))
    if (category) {
      groups[category].push(card)
    } else {
      console.error(`Uncategorized card: ${card.name} (${card.type_line})`)
    }
  }
  return groups
}

let commanders = $derived(selectedDeck?.commanders || null);
let groups = $derived(groupByCategory(selectedDeck?.mainboard ?? []));
// Display order of the decklist sections
let sections = $derived([
  { title: 'Creatures', cards: groups.creature },
  { title: 'Instants', cards: groups.instant },
  { title: 'Sorceries', cards: groups.sorcery },
  { title: 'Artifacts', cards: groups.artifact },
  { title: 'Enchantments', cards: groups.enchantment },
  { title: 'Planeswalkers', cards: groups.planeswalker },
  { title: 'Battles', cards: groups.battle },
  { title: 'Lands', cards: groups.land }
]);

/** @param {Card} value */
const handleHover = (value) => {
  // Hover and focus both land here; ignore repeats so a flipped card stays flipped
  if (hoveredCard === value) return
  hoveredCard = value;
  flipped = false
  cardPreview = hoveredCard.faces[0].large;
}

/** @param {Card} card */
const rotateCard = (card) => {
  if (window.innerWidth <= 800) {
    mobileFlip = 1
    activeMobileCard = card
    return;
  }

  handleHover(card)
  flipped = !flipped
  
  if (flipped) {
    cardPreview = hoveredCard.faces[1].large;
  }
  else {
    cardPreview = hoveredCard.faces[0].large;
  }
}

const closeMobileCard = () => {
  activeMobileCard = null
  mobileFlip = 0
}

/** @param {KeyboardEvent} event */
const handleKeydown = (event) => {
  if (event.key === 'Escape' && activeMobileCard) closeMobileCard()
}

/** @param {Card} card */
const handleCardClick = (card) => {
  if (window.innerWidth <= 800) {
    activeMobileCard = card;
  }
}

</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
  <title>Library | Douglas Schultz</title>
  <meta property="og:title" content="Library | Douglas Schultz" />
</svelte:head>

<nav id="magic-nav" class:has-selection={selectedDeck != null}>
  {#each decks as deck}
    <button
      class="image-button"
      aria-pressed={selectedDeck === deck}
      onclick={() => selectDeck(deck)}
    >
      {#if deck.commanders && deck.commanders.length > 0}
        {#if deck.commanders.length >= 2}
          <div class="partner-split-container">
            <img 
              class="partner-primary"
              src={deck.commanders[0].faces?.[0]?.art_crop}
              alt={deck.commanders[0].name}
            >
            <img 
              class="partner-secondary"
              src={deck.commanders[1].faces?.[0]?.art_crop}
              alt={deck.commanders[1].name}
            >
          </div>
        {:else}
          <img 
            src={deck.commanders[0].faces?.[0]?.art_crop}
            alt={deck.commanders[0].name}
          >
        {/if}
      {/if}
    </button>
  {/each}
</nav>
<div id="magic-view">
  {#if selectedDeck == null}
    Select a commander to see the decklist!
  {:else}
    <div id="deck-view">
      <DeckList 
        {commanders}
        {sections}
        showCardPreview={handleHover}
        {rotateCard}
        {handleCardClick}
      />
    </div>
    <div id="card-window" class="desktop-only">
      {#if hoveredCard}
        <img 
          src={cardPreview}
          alt={hoveredCard.name}
        >
      {:else}
        Hover a card to see a preview
      {/if}
    </div>
  {/if}
  {#if activeMobileCard}
    <button 
      class="mobile-card-overlay" 
      role="dialog"
      aria-label="Close card preview"
      onclick={closeMobileCard}
    >
      <div class="modal-content">
        <img 
          src={activeMobileCard.faces?.[mobileFlip]?.large} 
          alt={activeMobileCard.name} 
        />
        <p class="tap-close-hint">Tap anywhere to close</p>
      </div>
    </button>
  {/if}
</div>

<style lang="scss">
  #magic-nav {
    margin-top: 2rem;
    margin-bottom: 2rem;
    max-height: 340px;
    width: 100%;
    overflow-x: scroll;
    display: grid;
    
    grid-template-rows: repeat(2, 1fr);
    
    grid-auto-flow: column;
    grid-auto-columns: max-content; 
    
    overflow-x: auto;
    overflow-y: hidden;
    
    gap: 10px;
    padding: 10px 0;
    
    -webkit-overflow-scrolling: touch;

    /* Firefox support */
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
    scrollbar-width: thin;
    
    .image-button {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      width: 150px;
      height: 150px;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .image-button {
      transition: opacity 0.2s ease, filter 0.2s ease;
    }

    // Fade the other commanders once a deck is picked so the selected one stands out
    &.has-selection .image-button {
      &[aria-pressed="false"] {
        opacity: 0.4;
        filter: grayscale(60%);
      }

      &:hover,
      &:focus-visible {
        opacity: 1;
        filter: none;
      }
    }
  }

  /* Chrome, Edge, and Safari support */
  #magic-nav::-webkit-scrollbar {
    height: 6px;
  }

  #magic-nav::-webkit-scrollbar-track {
    background: transparent; 
  }
  
  #magic-nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.15); 
    border-radius: 10px;
    transition: background 0.2s ease;
  }

  #magic-nav::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.3); 
  }

  #magic-view {
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    width: 100%;
  }

  #deck-view {
    width: 65%;
  }

  #card-window {
    width: 35%;
    position: sticky;
    top: 2rem;
    height: auto;
    align-self: start;
    
    img {
      width: 100%;
      height: auto;
      border-radius: 4% / 3%;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
    }
  }

  .partner-split-container {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;

    img {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .partner-primary {
      z-index: 2;
      clip-path: polygon(0 0, 100% 0, 0 100%);
    }

    .partner-secondary {
      z-index: 1;
      transform-origin: center center;
      transform: scale(1.4) translate(15%, 10%);
    }
  }

  .mobile-card-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    border: none;
    background-color: rgba(0, 0, 0, 0.85); 
    text-align: inherit;
    font-family: inherit;
    padding: 0;
    z-index: 9999;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;

    .modal-content {
      width: 85%;
      max-width: 340px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;

      img {
        width: 100%;
        height: auto;
        border-radius: 4.75% / 3.5%;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.8);
        animation: zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .tap-close-hint {
        color: #aaaaaa;
        font-size: 0.9rem;
        letter-spacing: 0.5px;
        text-transform: uppercase;
      }
    }
  }

  @media only screen and (max-width: 800px) {
    #magic-nav {
      width: 22.5rem;
    }
    
    .desktop-only {
      display: none;
    }
  }
</style>
