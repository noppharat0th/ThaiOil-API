export type OilBrand = 'ptt' | 'shell' | 'caltex' | 'bcp' | 'pt' | 'susco'

export interface OilPrice {
  product: string
  price: number
  priceDate: string | null
}

export interface OilBrandResult {
  success: boolean
  brand: string
  updatedAt: string
  data: OilPrice[]
}

export class OilFetchError extends Error {
  constructor(
    public readonly brand: string,
    message: string,
  ) {
    super(message)
    this.name = 'OilFetchError'
  }
}
