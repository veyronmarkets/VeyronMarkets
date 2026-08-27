'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function signUp() {
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email })
    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Check your email for verification link. After confirming, complete your profile.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-veyron-surface border border-veyron-borders rounded">
        <h2 className="text-2xl font-semibold">Create an account</h2>
        <p className="text-veyron-muted text-sm mt-2">Sign up with your email to get started.</p>
        <label className="block mt-3">
          <span className="text-veyron-muted text-sm">First name</span>
          <input className="w-full mt-1 p-2 bg-transparent border border-veyron-borders rounded" value={firstName} onChange={e=>setFirstName(e.target.value)} />
        </label>
        <label className="block mt-3">
          <span className="text-veyron-muted text-sm">Last name</span>
          <input className="w-full mt-1 p-2 bg-transparent border border-veyron-borders rounded" value={lastName} onChange={e=>setLastName(e.target.value)} />
        </label>
        <label className="block mt-3">
          <span className="text-veyron-muted text-sm">Email</span>
          <input className="w-full mt-1 p-2 bg-transparent border border-veyron-borders rounded" value={email} onChange={e=>setEmail(e.target.value)} />
        </label>

        <div className="mt-4">
          <button onClick={signUp} className="w-full py-2 bg-veyron-accent text-white rounded" disabled={loading}>{loading? 'Creating...':'Create account'}</button>
        </div>
        {message && <div className="mt-3 text-sm text-veyron-muted">{message}</div>}
      </div>
    </div>
  )
}
