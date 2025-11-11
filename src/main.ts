import './style.css'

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

const fetchPokemonData = async (url: string) => {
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
  const { front_default: sriteUrl } = sprites.other['official-artwork']
  const pokemonTypes = types.map(({ type }) => type.name)
  const [primaryType] = pokemonTypes

  const figure = document.createElement('figure')
  figure.classList.add('sprite')

  const img = document.createElement('img')
  img.src = sriteUrl
  img.alt = name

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

const renderPokedex = async (pokedex: HTMLUListElement) => {
  const fragment = document.createDocumentFragment()
  const url = 'https://pokeapi.co/api/v2/pokemon?limit=9'
  const pokemons = await fetchPokemonData(url)

  pokemons.forEach(pokemon => {
    const pokemonCard = createPokemonCard(pokemon)

    fragment.appendChild(pokemonCard)
  })

  pokedex.appendChild(fragment)
}

const renderApp = async () => {
  const pokedex = document.createElement('ul')
  pokedex.classList.add('pokedex')

  const app = document.querySelector('#app')!
  app.appendChild(pokedex)

  await renderPokedex(pokedex)
}

renderApp()
