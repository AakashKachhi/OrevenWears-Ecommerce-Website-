import { supabase, isSupabaseConfigured } from '../lib/supabase'

export async function getCoupons() {
  if (!isSupabaseConfigured || !supabase) return []
  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching coupons:', err)
    return []
  }
}

export async function getCouponByCode(code) {
  if (!isSupabaseConfigured || !supabase) return null
  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()
    if (error) {
      if (error.code !== 'PGRST116') console.error('Error fetching coupon:', error)
      return null
    }
    return data
  } catch (err) {
    console.error('Error finding coupon:', err)
    return null
  }
}

export async function createCoupon(couponData) {
  if (!isSupabaseConfigured || !supabase) return null
  try {
    const { data, error } = await supabase
      .from('coupons')
      .insert([{
        code: couponData.code.toUpperCase(),
        discount_type: couponData.discountType,
        discount_value: parseFloat(couponData.discountValue),
        min_order: couponData.minOrder ? parseFloat(couponData.minOrder) : 0,
        max_uses: couponData.maxUsage ? parseInt(couponData.maxUsage) : null,
        description: couponData.description || null,
        start_date: couponData.startDate ? new Date(couponData.startDate).toISOString() : null,
        end_date: couponData.endDate ? new Date(couponData.endDate).toISOString() : null,
        is_active: couponData.active !== undefined ? couponData.active : true,
      }])
      .select()
      .single()
    if (error) throw error
    return data
  } catch (err) {
    console.error('Error creating coupon:', err)
    throw err
  }
}

export async function updateCoupon(id, couponData) {
  if (!isSupabaseConfigured || !supabase) return null
  try {
    const { data, error } = await supabase
      .from('coupons')
      .update({
        code: couponData.code.toUpperCase(),
        discount_type: couponData.discountType,
        discount_value: parseFloat(couponData.discountValue),
        min_order: couponData.minOrder ? parseFloat(couponData.minOrder) : 0,
        max_uses: couponData.maxUsage ? parseInt(couponData.maxUsage) : null,
        description: couponData.description || null,
        start_date: couponData.startDate ? new Date(couponData.startDate).toISOString() : null,
        end_date: couponData.endDate ? new Date(couponData.endDate).toISOString() : null,
        is_active: couponData.active,
      })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  } catch (err) {
    console.error('Error updating coupon:', err)
    throw err
  }
}

export async function deleteCoupon(id) {
  if (!isSupabaseConfigured || !supabase) return false
  try {
    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', id)
    if (error) throw error
    return true
  } catch (err) {
    console.error('Error deleting coupon:', err)
    throw err
  }
}

export async function toggleCouponActive(id, currentActiveStatus) {
  if (!isSupabaseConfigured || !supabase) return null
  try {
    const { data, error } = await supabase
      .from('coupons')
      .update({ is_active: !currentActiveStatus })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  } catch (err) {
    console.error('Error toggling coupon:', err)
    throw err
  }
}
