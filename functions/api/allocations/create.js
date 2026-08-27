const { supabaseAdmin } = require('../../supabaseAdmin')

exports.handler = async function(event, context) {
  try {
    const body = JSON.parse(event.body || '{}')
    const { user_id, allocation } = body

    if (!user_id || !allocation) {
      return { statusCode: 400, body: JSON.stringify({ error: 'user_id and allocation required' }) }
    }

    // allocation: { type: 'copy'|'strategy', reference_id, amount }
    const { type, reference_id, amount } = allocation

    // Fetch user's wallet
    const { data: wallets, error: wErr } = await supabaseAdmin
      .from('wallets')
      .select('*')
      .eq('user_id', user_id)
      .limit(1)

    if (wErr) return { statusCode: 500, body: JSON.stringify({ error: wErr.message }) }
    if (!wallets || wallets.length === 0) return { statusCode: 404, body: JSON.stringify({ error: 'Wallet not found' }) }

    const wallet = wallets[0]

    // Compute available balance from transactions (completed deposits - withdrawals - allocations)
    const { data: ledger, error: lErr } = await supabaseAdmin.rpc('compute_available_balance', { in_wallet_id: wallet.id })
    // Fallback: use snapshot
    let available = wallet.balance_snapshot
    if (ledger && ledger.length) available = parseFloat(ledger[0].available)

    if (parseFloat(amount) > parseFloat(available)) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Insufficient available balance' }) }
    }

    // Create allocation and a ledger transaction atomically
    const { data: allocData, error: allocErr } = await supabaseAdmin.rpc('create_allocation_with_transaction', {
      in_user_id: user_id,
      in_type: type,
      in_reference_id: reference_id,
      in_amount: amount,
      in_wallet_id: wallet.id
    })

    if (allocErr) return { statusCode: 500, body: JSON.stringify({ error: allocErr.message }) }

    return { statusCode: 200, body: JSON.stringify({ allocation: allocData }) }
  } catch (err) {
    console.error(err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal server error' }) }
  }
}
