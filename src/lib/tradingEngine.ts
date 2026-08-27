export class TradingEngine {
  constructor(supabaseAdmin) {
    this.supabase = supabaseAdmin
  }

  async runOnce() {
    // Fetch active allocations
    const { data: allocations } = await this.supabase
      .from('allocations')
      .select('*')
      .eq('status','active')
      .limit(50)

    if (!allocations) return

    for (const alloc of allocations) {
      try {
        // naive simulator: open a single position per allocation randomly
        const asset = 'EURUSD'
        const side = Math.random() > 0.5 ? 'long' : 'short'
        const entryPrice = 1.1000 + Math.random() * 0.01
        const size = parseFloat((alloc.amount_allocated / entryPrice).toFixed(6))

        // create position
        const { data: pos } = await this.supabase.from('positions').insert([{ allocation_id: alloc.id, user_id: alloc.user_id, asset, side, entry_price: entryPrice, current_price: entryPrice, size, unrealized_pnl: 0, realized_pnl: 0 }]).select('*')
        const position = pos[0]

        // create trade
        await this.supabase.from('trades').insert([{ position_id: position.id, allocation_id: alloc.id, user_id: alloc.user_id, price: entryPrice, size, side, fees: 0 }])

        // publish notification
        await this.supabase.from('notifications').insert([{ user_id: alloc.user_id, title: 'Position opened', body: `Opened ${side} ${asset} at ${entryPrice}`, type: 'position_opened' }])

      } catch (err) {
        console.error('Engine error', err)
      }
    }
  }

  async closePosition(positionId) {
    // fetch position
    const { data: positions } = await this.supabase.from('positions').select('*').eq('id', positionId).limit(1)
    if (!positions || positions.length === 0) return
    const p = positions[0]
    const closePrice = p.current_price * (1 + (Math.random() - 0.5) * 0.02)
    const realized = ((closePrice - p.entry_price) * p.size) * (p.side === 'long' ? 1 : -1)

    await this.supabase.from('positions').update({ status: 'closed', closed_at: new Date().toISOString(), current_price: closePrice, realized_pnl: realized }).eq('id', positionId)
    await this.supabase.from('trades').insert([{ position_id: positionId, allocation_id: p.allocation_id, user_id: p.user_id, price: closePrice, size: p.size, side: p.side, fees: 0 }])

    // ledger transaction for P&L
    await this.supabase.from('wallets').select('*').eq('user_id', p.user_id).limit(1).then(async ({ data }) => {
      const wallet = data?.[0]
      if (wallet) {
        await this.supabase.from('transactions').insert([{ wallet_id: wallet.id, user_id: p.user_id, type: 'profit', amount: realized, currency: 'USD', status: 'completed' }])
      }
    })

    await this.supabase.from('notifications').insert([{ user_id: p.user_id, title: 'Position closed', body: `Position ${positionId} closed. P&L: ${realized.toFixed(2)}`, type: 'position_closed' }])
  }
}
