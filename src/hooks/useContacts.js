/**
 * Contacts integration using the Web Contact Picker API.
 * Supported on Android Chrome 80+ and Samsung Internet.
 * iOS Safari does NOT support this API.
 *
 * For full contacts sync (like WhatsApp), the Capacitor Contacts plugin
 * is needed — see src/pages/Integrations.jsx for setup instructions.
 */

import { useState, useCallback } from 'react'

export function useContacts() {
  const [contacts,  setContacts]  = useState([])
  const [status,    setStatus]    = useState('idle')  // idle|loading|done|unsupported|denied
  const [error,     setError]     = useState(null)

  const supported = 'contacts' in navigator && 'ContactsManager' in window

  // ── Pick contacts via Web Contact Picker ──────────────────────────────────
  const pickContacts = useCallback(async () => {
    if (!supported) {
      setStatus('unsupported')
      return []
    }
    setStatus('loading')
    setError(null)
    try {
      const props    = ['name', 'tel', 'email']
      const selected = await navigator.contacts.select(props, { multiple: true })
      const mapped   = selected.map((c, i) => ({
        id:     `contact_${i}_${Date.now()}`,
        name:   c.name?.[0]   || 'Unknown',
        phone:  c.tel?.[0]    || null,
        email:  c.email?.[0]  || null,
      }))
      setContacts(mapped)
      setStatus('done')
      return mapped
    } catch (err) {
      if (err.name === 'SecurityError' || err.name === 'AbortError') {
        setStatus('denied')
      } else {
        setStatus('idle')
        setError(err.message)
      }
      return []
    }
  }, [supported])

  // ── Match contacts against registered NeighborFit users ──────────────────
  function matchWithUsers(contacts, allUsers) {
    return contacts.filter(c =>
      c.phone && allUsers.some(u =>
        u.phone && u.phone.replace(/\D/g,'') === c.phone.replace(/\D/g,'')
      )
    )
  }

  return {
    contacts,
    status,
    error,
    supported,
    pickContacts,
    matchWithUsers,
  }
}
