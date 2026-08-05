import * as cheerio from 'cheerio'
import type { OilBrand, OilBrandResult, OilPrice } from './types.js'
import { OilFetchError } from './types.js'


const SOURCE_URL = 'http://gasprice.kapook.com/gasprice.php'

const SELECTOR = {
  DATE: 'h2.text-lg',
  ITEMS: 'ul > li',
  NAME: '.min-w-0.flex-1 > p.truncate',
  PRICE: '.shrink-0.text-right > p.text-xl',
} as const

export const SUPPORTED_BRANDS: OilBrand[] = [
  'ptt',
  'shell',
  'caltex',
  'bcp',
  'pt',
  'susco',
]


async function fetchPage(): Promise<string> {
  const res = await fetch(SOURCE_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml',
    },
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${SOURCE_URL}`)
  }

  return res.text()
}

function parseBrand(html: string, brand: OilBrand): { prices: OilPrice[]; priceDate: string | null } {
  const $ = cheerio.load(html)

  const rawDate = $(SELECTOR.DATE).text()
  const priceDate = rawDate.replace('อัปเดตราคาน้ำมันล่าสุด', '').trim() || null

  const sectionId = `#brand-${brand}`
  const prices: OilPrice[] = []

  $(`${sectionId} ${SELECTOR.ITEMS}`).each((_, el) => {
    const product = $(el).find(SELECTOR.NAME).text().trim()
    const priceText = $(el).find(SELECTOR.PRICE).text().trim()
    const price = parseFloat(priceText)

    if (product && priceText && !Number.isNaN(price)) {
      prices.push({ product, price, priceDate })
    }
  })

  return { prices, priceDate }
}

export async function getOilPrices(brand: OilBrand): Promise<OilBrandResult> {
  const html = await fetchPage()
  const { prices } = parseBrand(html, brand)

  if (prices.length === 0) {
    throw new OilFetchError(brand, `ไม่พบราคาน้ำมันของ ${brand.toUpperCase()}`)
  }

  return {
    success: true,
    brand: brand.toUpperCase(),
    updatedAt: new Date().toISOString(),
    data: prices,
  }
}

export async function getAllOilPrices(): Promise<OilBrandResult[]> {
  const html = await fetchPage()

  return SUPPORTED_BRANDS.map((brand) => {
    try {
      const { prices } = parseBrand(html, brand)

      if (prices.length === 0) {
        return {
          success: false,
          brand: brand.toUpperCase(),
          updatedAt: new Date().toISOString(),
          data: [],
        }
      }

      return {
        success: true,
        brand: brand.toUpperCase(),
        updatedAt: new Date().toISOString(),
        data: prices,
      }
    } catch {
      return {
        success: false,
        brand: brand.toUpperCase(),
        updatedAt: new Date().toISOString(),
        data: [],
      }
    }
  })
}
