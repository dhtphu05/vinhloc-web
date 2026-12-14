import selectedCatalog from '@catalog'
import type { Catalog, Intent, Offering } from './catalog-schema'

export type { Catalog, Intent, Offering, Photo, Place, Product, Provider, ServiceStatus, Source, Story } from './catalog-schema'

// The prebuild check validates each catalog. Vite resolves only the selected JSON.
export const catalog = selectedCatalog as unknown as Catalog

export function createCatalogQueries(data: Catalog) {
  const getPlaceById = (id: string) => data.places.find(place => place.id === id)
  const getPlaceBySlug = (slug?: string) => data.places.find(place => place.slug === slug)
  const getRoute = (id: string) => [data.route, ...data.routes].find(t => t.id === id)
  const getStories = (placeId: string) => data.stories.filter(story => story.placeId === placeId)
  const getSources = (ids: string[]) => data.sources.filter(source => ids.includes(source.id))
  const routePlaces = data.route.placeIds.map(id => getPlaceById(id)!)

  function resolveOffering(item: Offering) {
    const provider = data.providers.find(row => row.id === item.providerId)!
    const product = data.products.find(row => row.id === item.productId) ?? null
    const venue = item.intent === 'buy' ? provider.retail : provider.visit
    return {
      ...item, provider, product, status: venue.status, address: venue.address, hours: venue.hours,
      contactUrl: venue.status === 'paused' ? null : venue.contactUrl,
      directionsUrl: venue.status === 'available' ? venue.directionsUrl : null,
      verifiedAt: venue.verifiedAt ?? item.verifiedAt,
    }
  }

  function getOfferings(placeId: string | undefined, intent: Intent) {
    const kind = intent === 'ask' ? 'visit' : intent
    const statuses = {available: 0, appointment: 1, unknown: 2, paused: 3}
    return data.offerings.filter(row => (placeId === undefined || row.placeId === placeId) && row.intent === kind)
      .map(resolveOffering)
      .filter(row => intent !== 'ask' || row.status === 'appointment')
      .sort((a, b) => {
        const state = statuses[a.status] - statuses[b.status]
        if (state) return state
        if (a.travelMinutes === b.travelMinutes) return a.id.localeCompare(b.id, 'en')
        return (a.travelMinutes ?? Infinity) - (b.travelMinutes ?? Infinity)
      })
  }

  return { getPlaceById, getPlaceBySlug, getRoute, getStories, getSources, getOfferings, routePlaces }
}

export const { getPlaceById, getPlaceBySlug, getRoute, getStories, getSources, getOfferings, routePlaces }
  = createCatalogQueries(catalog)
export type ResolvedOffering = ReturnType<typeof getOfferings>[number]
