let catalogPromise

export function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(`${import.meta.env.BASE_URL}data/saveart.json`)
      .then((response) => {
        if (!response.ok) throw new Error('No se pudo cargar el catálogo de SaveArt.')
        return response.json()
      })
  }
  return catalogPromise
}

export function assetUrl(file) {
  return `${import.meta.env.BASE_URL}${file}`
}
