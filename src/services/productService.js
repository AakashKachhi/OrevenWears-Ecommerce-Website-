import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { demoProducts, demoCategories } from '../lib/demoData'

// ─────────────────────────────────────────────────────────────
// Product Service
//
// Every function tries Supabase first; if it is not configured
// (or the query fails) it falls back to the local demo data,
// so the storefront is always functional.
// ─────────────────────────────────────────────────────────────

/**
 * Get products with optional filtering, sorting, and search.
 *
 * @param {Object}  [filters={}]
 * @param {string}  [filters.category]     - Category slug
 * @param {string}  [filters.size]         - Size label (e.g. 'M')
 * @param {[number,number]} [filters.priceRange] - [min, max]
 * @param {string}  [filters.sort]         - Sort key (see sortOptions)
 * @param {string}  [filters.search]       - Free-text search
 * @param {string}  [filters.tag]          - Tag filter (e.g. 'new-arrival')
 * @param {number}  [filters.limit]        - Max results
 * @param {number}  [filters.offset]       - Pagination offset
 * @returns {Promise<{ data: Array, count: number }>}
 */
export async function getProducts(filters = {}) {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('products').select('*', { count: 'exact' })

      if (filters.category) {
        query = query.eq('category_slug', filters.category)
      }
      if (filters.search) {
        query = query.ilike('name', `%${filters.search}%`)
      }
      if (filters.priceRange) {
        query = query
          .gte('price', filters.priceRange[0])
          .lte('price', filters.priceRange[1])
      }
      if (filters.tag) {
        query = query.contains('tags', [filters.tag])
      }

      // Sorting
      switch (filters.sort) {
        case 'price-low':
          query = query.order('price', { ascending: true })
          break
        case 'price-high':
          query = query.order('price', { ascending: false })
          break
        case 'rating':
          query = query.order('rating', { ascending: false })
          break
        case 'popular':
          query = query.order('review_count', { ascending: false })
          break
        case 'name-asc':
          query = query.order('name', { ascending: true })
          break
        case 'name-desc':
          query = query.order('name', { ascending: false })
          break
        case 'newest':
        default:
          query = query.order('created_at', { ascending: false })
          break
      }

      if (filters.limit) query = query.limit(filters.limit)
      if (filters.offset) query = query.range(filters.offset, filters.offset + (filters.limit || 12) - 1)

      const { data, error, count } = await query
      if (!error) return { data, count }
    } catch {
      // Fall through to demo data
    }
  }

  // ── Demo-data fallback ──────────────────────────────────
  return filterDemoProducts(filters)
}

/**
 * Get a single product by its slug.
 */
export async function getProductBySlug(slug) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single()

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  return demoProducts.find((p) => p.slug === slug) || null
}

/**
 * Get a single product by its id.
 */
export async function getProductById(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  return demoProducts.find((p) => p.id === id) || null
}

/**
 * Get featured products for the homepage.
 */
export async function getFeaturedProducts() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(8)

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  return demoProducts.filter((p) => p.isFeatured)
}

/**
 * Get products related to a given product (same category, excluding self).
 */
export async function getRelatedProducts(productId, category, limit = 4) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .neq('id', productId)
        .limit(limit)

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  return demoProducts
    .filter((p) => p.category === category && p.id !== productId)
    .slice(0, limit)
}

/**
 * Get all categories.
 */
export async function getCategories() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true })

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  return demoCategories
}

/**
 * Search products by name or description.
 */
export async function searchProducts(query) {
  if (!query || query.trim().length === 0) return []

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
        .limit(20)

      if (!error && data) return data
    } catch {
      // fall through
    }
  }

  const q = query.toLowerCase().trim()
  return demoProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  )
}

// ─────────────────────────────────────────────────────────────
// Admin Methods
// ─────────────────────────────────────────────────────────────

export async function createProduct(productData) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .insert([productData])
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  // Fallback demo mode
  return { ...productData, id: `prod-${Date.now()}` }
}

export async function updateProduct(id, productData) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .update(productData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  // Fallback demo mode
  return { id, ...productData }
}

export async function deleteProduct(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  }
  return true
}

export async function createCategory(categoryData) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .insert([categoryData])
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  return { ...categoryData, id: `cat-${Date.now()}` }
}

export async function updateCategory(id, categoryData) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .update(categoryData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  return { id, ...categoryData }
}

export async function deleteCategory(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  }
  return true
}

export async function uploadProductImage(file) {
  if (isSupabaseConfigured && supabase) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath)
      
    return data.publicUrl
  }
  // Fallback: create a fake URL or local blob URL
  return URL.createObjectURL(file)
}

// ─────────────────────────────────────────────────────────────
// Internal helpers — filtering demo data in-memory
// ─────────────────────────────────────────────────────────────

function filterDemoProducts(filters) {
  let results = [...demoProducts]

  // Category filter
  if (filters.category) {
    const slug = filters.category
    // Support virtual categories
    if (slug === 'new-arrivals') {
      results = results.filter((p) => p.tags.includes('new-arrival'))
    } else if (slug === 'best-sellers') {
      results = results.filter((p) => p.tags.includes('best-seller'))
    } else if (slug === 'sale') {
      results = results.filter((p) => p.discountPrice !== null)
    } else {
      results = results.filter((p) => p.categorySlug === slug)
    }
  }

  // Tag filter
  if (filters.tag) {
    results = results.filter((p) => p.tags.includes(filters.tag))
  }

  // Size filter — only include products that have the size in stock
  if (filters.size) {
    results = results.filter((p) =>
      p.sizes.some((s) => s.size === filters.size && s.stock > 0)
    )
  }

  // Price range filter
  if (filters.priceRange) {
    const [min, max] = filters.priceRange
    results = results.filter((p) => {
      const price = p.discountPrice ?? p.price
      return price >= min && price <= max
    })
  }

  // Free-text search
  if (filters.search) {
    const q = filters.search.toLowerCase().trim()
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q))
    )
  }

  // Sort
  switch (filters.sort) {
    case 'price-low':
      results.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price))
      break
    case 'price-high':
      results.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price))
      break
    case 'rating':
      results.sort((a, b) => b.rating - a.rating)
      break
    case 'popular':
      results.sort((a, b) => b.reviewCount - a.reviewCount)
      break
    case 'name-asc':
      results.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'name-desc':
      results.sort((a, b) => b.name.localeCompare(a.name))
      break
    case 'newest':
    default:
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      break
  }

  const totalCount = results.length

  // Pagination
  if (filters.offset) {
    results = results.slice(filters.offset)
  }
  if (filters.limit) {
    results = results.slice(0, filters.limit)
  }

  return { data: results, count: totalCount }
}
