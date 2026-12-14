import type { Place } from '@/shared/lib/catalog'

export type Position = {lat:number;lng:number;heading?:number;accuracy?:number}

export type MapProps = {
  places: Place[]
  selectedId: string | null
  visited: Set<string>
  en?: boolean
  focusLocal?: boolean
  routeIds?: string[]
  onSelect: (id: string) => void
  onFailure: () => void
  position?: Position
  locateRequest: number
  following: boolean
  onStopFollowing: () => void
  route?: [number, number][]
  planning: boolean
  nearbyRadius?: number
  origin?: Position
}
