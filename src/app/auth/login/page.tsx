'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function signIn() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) {
      setMessage(error.message)
    } else setMessage('Check your email for the sign-in link')
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-veyron-surface border border-veyron-borders rounded">
        <h2 className="text-2xl font-semibold">Sign in</h2>
        <p className="text-veyron-muted text-sm mt-2">Sign in with your email.</p>
        <label className="block mt-4">
          <span className="text-veyron-muted text-sm">Email</span>
          <input className="w-full mt-1 p-2 bg-transparent border border-veyron-borders rounded" value={email} onChange={e=>setEmail(e.target.value)} />
        </label>
        <div className="mt-4">
          <button onClick={signIn} className="w-full py-2 bg-veyron-accent text-white rounded" disabled={loading}>{loading? 'Sending...':'Send Magic Link'}</button>
        </div>
        {message && <div className="mt-3 text-sm text-veyron-muted">{message}</div>}
      </div>
    </div>
  )
}
