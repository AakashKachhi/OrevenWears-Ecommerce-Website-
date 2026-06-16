import { supabase, isSupabaseConfigured } from '../lib/supabase'

const DEFAULT_SETTINGS = {
  general: {
    siteName: 'ORVEN WEARS',
    siteUrl: 'https://orvenwears.com',
    tagline: 'Elevate Your Style',
    phone: '+92 300 123 4567',
    email: 'hello@orvenwears.com',
    address: 'Lahore, Pakistan',
  },
  whatsapp: {
    number: '923001234567',
    defaultMessage: 'Hi! I have a question about ORVEN WEARS.',
    buttonVisible: true,
    position: 'bottom-right',
    departments: [
      { name: 'General Support', number: '923001234567' },
      { name: 'Sales & Bulk Orders', number: '923007654321' }
    ]
  },
  seo: {
    metaTitle: 'ORVEN WEARS | Premium Fashion & Lifestyle Clothing',
    metaDescription: 'Discover premium fashion at ORVEN WEARS.',
    keywords: 'premium clothing, luxury fashion',
    ogImage: '',
    robotsTxt: 'User-agent: *\nAllow: /',
    googleAnalyticsId: '',
  },
  shipping: {
    freeShippingThreshold: 100,
    standardRate: 0,
    expressRate: 12,
    estimatedDays: '5-7 business days',
  },
  social: {
    instagram: '',
    facebook: '',
    twitter: '',
    tiktok: '',
  }
}

const DEFAULT_PAYMENT_METHODS = [
  {
    method_key: 'cod',
    display_name: 'Cash on Delivery',
    is_enabled: true,
    instructions: 'Pay when your order arrives',
    sort_order: 1,
  },
  {
    method_key: 'easypaisa',
    display_name: 'EasyPaisa',
    is_enabled: true,
    account_number: '0300-1234567',
    account_title: 'ORVEN WEARS',
    instructions: 'Transfer to our EasyPaisa account and upload the screenshot.',
    sort_order: 2,
  },
  {
    method_key: 'jazzcash',
    display_name: 'JazzCash',
    is_enabled: true,
    account_number: '0301-9876543',
    account_title: 'ORVEN WEARS',
    instructions: 'Transfer to our JazzCash account and upload the screenshot.',
    sort_order: 3,
  },
  {
    method_key: 'bank_transfer',
    display_name: 'Bank Transfer',
    is_enabled: true,
    account_number: '0102-3456789-0123',
    account_title: 'ORVEN WEARS PVT LTD',
    bank_name: 'Meezan Bank',
    iban: 'PK36MEZN0001020345678901',
    instructions: 'Direct bank transfer. Please upload transaction confirmation screenshot.',
    sort_order: 4,
  },
]

// Helper for local storage key
const getSettingKey = (key) => `orven-settings-${key}`
const PAYMENT_METHODS_KEY = 'orven-payment-methods'

/**
 * Get site settings for a specific key (general, whatsapp, seo, shipping, social).
 */
export async function getSiteSettings(key) {
  const defaultVal = DEFAULT_SETTINGS[key] || {}

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', key)
        .single()

      if (!error && data) {
        return { ...defaultVal, ...data.value }
      }
    } catch {
      // Fall through to local storage/defaults
    }
  }

  // Local Storage fallback
  try {
    const localData = localStorage.getItem(getSettingKey(key))
    if (localData) {
      return { ...defaultVal, ...JSON.parse(localData) }
    }
  } catch {
    // Fall through
  }

  return defaultVal
}

/**
 * Save site settings for a key.
 */
export async function saveSiteSettings(key, value) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert(
          { key, value, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        )

      if (error) {
        console.error(`Error saving site settings for key ${key} to Supabase:`, error)
        return { success: false, error: error.message }
      }
      
      // Also sync to local storage for quick access
      try {
        localStorage.setItem(getSettingKey(key), JSON.stringify(value))
      } catch {}

      return { success: true }
    } catch (err) {
      console.error('Error saving settings to Supabase:', err)
      return { success: false, error: err.message }
    }
  }

  // Local storage fallback
  try {
    localStorage.setItem(getSettingKey(key), JSON.stringify(value))
    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Get payment methods.
 */
export async function getPaymentMethods() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .order('sort_order', { ascending: true })

      if (!error && data && data.length > 0) {
        return data
      }
    } catch {
      // Fall through
    }
  }

  // Local Storage fallback
  try {
    const localData = localStorage.getItem(PAYMENT_METHODS_KEY)
    if (localData) {
      return JSON.parse(localData)
    }
  } catch {
    // Fall through
  }

  // Save defaults if not already present in local storage
  try {
    localStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(DEFAULT_PAYMENT_METHODS))
  } catch {
    // ignore
  }

  return DEFAULT_PAYMENT_METHODS
}

/**
 * Save / Update details for a single payment method.
 */
export async function savePaymentMethod(methodKey, updatedData) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('payment_methods')
        .update({
          display_name: updatedData.display_name,
          is_enabled: updatedData.is_enabled,
          account_number: updatedData.account_number || null,
          account_title: updatedData.account_title || null,
          bank_name: updatedData.bank_name || null,
          iban: updatedData.iban || null,
          instructions: updatedData.instructions || null,
          updated_at: new Date().toISOString(),
        })
        .eq('method_key', methodKey)

      if (error) {
        console.error(`Error updating payment method ${methodKey} in Supabase:`, error)
        return { success: false, error: error.message }
      }

      // Also sync to local storage
      try {
        const methods = await getPaymentMethods()
        const updatedMethods = methods.map((m) =>
          m.method_key === methodKey ? { ...m, ...updatedData } : m
        )
        localStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(updatedMethods))
      } catch {}

      return { success: true }
    } catch (err) {
      console.error('Error saving payment method to Supabase:', err)
      return { success: false, error: err.message }
    }
  }

  // Local storage fallback
  try {
    const methods = await getPaymentMethods()
    const updatedMethods = methods.map((m) =>
      m.method_key === methodKey ? { ...m, ...updatedData } : m
    )
    localStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(updatedMethods))
    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
}

