import './style.css'

const genLimit = 151
let limit = 15
let offset = 0

type TypeProps = {
  slot: number
  type: {
    name: string
    url: string
  }
}

type SpriteProps = {
  other: {
    'official-artwork': {
      front_default: string
    }
  }
}

type PokemonProps = {
  id: number
  name: string
  sprites: SpriteProps
  types: TypeProps[]
}

const lastPageReached = () => offset + limit >= genLimit

const updateQueryParameters = () => {
  offset += limit

  if (lastPageReached()) {
    limit = genLimit - offset
  }
}

const getApiUrl = (limit: number, offset: number) =>
  `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`

const fetchPokemonData = async (url: string): Promise<PokemonProps[]> => {
  const response = await fetch(url)
  const { results } = await response.json()
  const promises = results.map(
    async ({ url }: { name: string; url: string }) => await fetch(url)
  )
  const responses = await Promise.all(promises)
  const pokemonPromises = responses.map(response => response.json())

  return await Promise.all(pokemonPromises)
}

const createPokemonCard = ({ id, name, sprites, types }: PokemonProps) => {
  const { front_default: spriteUrl } = sprites.other['official-artwork']
  const pokemonTypes = types.map(({ type }) => type.name)
  const [primaryType] = pokemonTypes

  const figure = document.createElement('figure')
  figure.classList.add('sprite')

  const img = document.createElement('img')
  img.src = spriteUrl
  img.alt = name
  img.loading = 'lazy'

  figure.appendChild(img)

  const h2 = document.createElement('h2')
  h2.textContent = name

  const p = document.createElement('p')
  p.textContent = `#${String(id).padStart(3, '0')}`

  const header = document.createElement('header')
  header.appendChild(h2)
  header.appendChild(p)

  const typesList = document.createElement('ul')
  typesList.classList.add('types')

  types.forEach(({ type }: TypeProps) => {
    const typeLi = document.createElement('li')
    typeLi.classList.add(type.name)
    typeLi.textContent = type.name

    typesList.appendChild(typeLi)
  })

  const infoSection = document.createElement('section')
  infoSection.classList.add('info')
  infoSection.appendChild(header)
  infoSection.appendChild(typesList)

  const article = document.createElement('article')
  article.classList.add('pokemon-card', primaryType)
  article.appendChild(figure)
  article.appendChild(infoSection)

  const li = document.createElement('li')
  li.appendChild(article)

  return li
}

const renderPokedex = async (
  pokedex: HTMLUListElement,
  observer: IntersectionObserver
) => {
  const fragment = document.createDocumentFragment()
  const url = getApiUrl(limit, offset)
  const pokemons = await fetchPokemonData(url)

  pokemons.forEach((pokemon: PokemonProps) => {
    const pokemonCard = createPokemonCard(pokemon)

    fragment.appendChild(pokemonCard)
  })

  pokedex.appendChild(fragment)
  observer.observe(pokedex.lastElementChild!)
}

const createInfiniteScrollObserver = (pokedex: HTMLUListElement) => {
  const handleIntersect: IntersectionObserverCallback = async (
    [lastCard]: IntersectionObserverEntry[],
    observer: IntersectionObserver
  ) => {
    if (lastCard.isIntersecting && !lastPageReached()) {
      observer.unobserve(lastCard.target)

      updateQueryParameters()
      await renderPokedex(pokedex, observer)
    }
  }

  return new IntersectionObserver(handleIntersect, { rootMargin: '100px' })
}

const renderApp = async () => {
  const pokedex = document.createElement('ul')
  pokedex.classList.add('pokedex')

  const app = document.querySelector('#app')!
  app.innerHTML = '<h1>Pokédex</h1>'
  app.appendChild(pokedex)

  const lastCardObserver = createInfiniteScrollObserver(pokedex)
  await renderPokedex(pokedex, lastCardObserver)
}

renderApp()
