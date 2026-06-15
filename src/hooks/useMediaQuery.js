import { useState, useEffect, useCallback } from 'react'

/**
 * Custom hook for matching a CSS media query.
 * @param {string} query - The media query string to match
 * @returns {boolean} Whether the media query currently matches
 */
function useMediaQuerySingle(query) {
  const getMatch = useCallback(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  }, [query])

  const [matches, setMatches] = useState(getMatch)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)

    const handleChange = (e) => {
      setMatches(e.matches)
    }

    // Set initial value
    setMatches(mediaQuery.matches)

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
    // Fallback for older browsers
    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [query])

  return matches
}

/**
 * Custom hook for responsive breakpoint detection.
 * Returns booleans for common breakpoints.
 *
 * Breakpoints:
 * - isMobile: < 768px
 * - isTablet: >= 768px and < 1024px
 * - isDesktop: >= 1024px
 * - isLargeDesktop: >= 1280px
 *
 * @returns {{ isMobile: boolean, isTablet: boolean, isDesktop: boolean, isLargeDesktop: boolean }}
 */
export function useMediaQuery() {
  const isMobile = useMediaQuerySingle('(max-width: 767px)')
  const isTablet = useMediaQuerySingle('(min-width: 768px) and (max-width: 1023px)')
  const isDesktop = useMediaQuerySingle('(min-width: 1024px)')
  const isLargeDesktop = useMediaQuerySingle('(min-width: 1280px)')

  return {
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
  }
}

export default useMediaQuery
