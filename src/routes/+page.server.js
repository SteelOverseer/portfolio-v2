import { STEAM_API_KEY, STEAM_USER_ID } from '$env/static/private';

/**
 * Fetches a Steam endpoint and returns its `response.games` array,
 * or an empty array if the request fails or Steam omits `games`.
 * @param {string} url
 */
const fetchGames = async (url) => {
  try {
    const resp = await fetch(url)
    if (!resp.ok) {
      console.error(`Steam API request failed: ${resp.status} ${resp.statusText}`)
      return []
    }
    const json = await resp.json()
    return json?.response?.games ?? []
  } catch (err) {
    console.error('Steam API request error:', err instanceof Error ? err.message : err)
    return []
  }
}

const STEAM_ASSET_BASE = 'https://shared.akamai.steamstatic.com/store_item_assets/'

/**
 * Looks up current portrait (600x900) art for each app. The unhashed
 * `/steam/apps/{appid}/library_600x900.jpg` URL is frozen at old art, so the
 * hashed paths have to come from the store API. Falls back to the header image
 * when a game has no library capsule.
 * @param {(string | number)[]} appids
 * @returns {Promise<Record<string, string>>} appid -> image URL
 */
const fetchGameArt = async (appids) => {
  if (appids.length === 0) return {}
  const input = {
    ids: appids.map((appid) => ({ appid: Number(appid) })),
    context: { language: 'english', country_code: 'US' },
    data_request: { include_assets: true }
  }
  const url = `https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(input))}`
  try {
    const resp = await fetch(url)
    if (!resp.ok) {
      console.error(`Steam store request failed: ${resp.status} ${resp.statusText}`)
      return {}
    }
    const json = await resp.json()
    /** @type {Record<string, string>} */
    const art = {}
    for (const item of json?.response?.store_items ?? []) {
      const assets = item?.assets
      const file = assets?.library_capsule ?? assets?.header
      if (!assets?.asset_url_format || !file) continue
      art[item.appid] = STEAM_ASSET_BASE + assets.asset_url_format.replace('${FILENAME}', file)
    }
    return art
  } catch (err) {
    console.error('Steam store request error:', err instanceof Error ? err.message : err)
    return {}
  }
}

const RECENT_WINDOW_SECONDS = 14 * 24 * 60 * 60

// Fills in "too busy ___ to pick up a game lately" when nothing was played recently
const busyPhrases = [
  'building decks',
  'playing Magic',
  'being a girl dad',
  'petting cats',
  'tinkering with side projects',
  'tweaking my Omarchy setup'
]

/** @type {import('./$types').PageServerLoad} */
export const load = async ({ setHeaders }) => {
  // Steam data barely changes minute to minute, so let the browser reuse it on
  // back/forward navigation and let Netlify's CDN serve it to other visitors,
  // refreshing in the background once it goes stale.
  setHeaders({
    'cache-control': 'public, max-age=900',
    'netlify-cdn-cache-control': 'public, durable, s-maxage=900, stale-while-revalidate=86400'
  })

  const getOwnedGamesURL = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${STEAM_API_KEY}&steamid=${STEAM_USER_ID}&format=json&include_appinfo=true`
  const ownedGames = await fetchGames(getOwnedGamesURL)

  const topFiveGames = [...ownedGames]
    .sort((a, b) => b.playtime_forever - a.playtime_forever)
    .slice(0, 5)

  // GetRecentlyPlayedGames sorts by playtime over the last two weeks, not by
  // recency, so pick the most recently launched game from the owned list instead.
  // Anything older than two weeks counts as not playing lately.
  const recentCutoff = Date.now() / 1000 - RECENT_WINDOW_SECONDS
  const latestGame = ownedGames
    .filter((game) => (game.rtime_last_played ?? 0) > recentCutoff)
    .sort((a, b) => b.rtime_last_played - a.rtime_last_played)[0]

  const gameArt = await fetchGameArt(
    [...new Set([...topFiveGames, latestGame].filter(Boolean).map((game) => game.appid))]
  )

  const busyPhrase = busyPhrases[Math.floor(Math.random() * busyPhrases.length)]

  return { topFiveGames, latestGame, gameArt, busyPhrase }
};
