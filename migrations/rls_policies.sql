-- Row Level Security policies for Veyron Markets

-- Enable RLS
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- app_users: allow users to select only their own app_user row
CREATE POLICY "app_users_select_self" ON app_users
  FOR SELECT USING (auth.uid()::uuid = auth_uid);

-- profiles: owner-only
CREATE POLICY "profiles_owner" ON profiles
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = profiles.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = profiles.user_id)
  );

-- wallets: owner-only
CREATE POLICY "wallets_owner" ON wallets
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = wallets.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = wallets.user_id)
  );

-- transactions: owner-only
CREATE POLICY "transactions_owner" ON transactions
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = transactions.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = transactions.user_id)
  );

-- allocations: owner-only
CREATE POLICY "allocations_owner" ON allocations
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = allocations.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = allocations.user_id)
  );

-- positions & trades: owner-only
CREATE POLICY "positions_owner" ON positions
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = positions.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = positions.user_id)
  );

CREATE POLICY "trades_owner" ON trades
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = trades.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = trades.user_id)
  );

-- notifications: owner-only
CREATE POLICY "notifications_owner" ON notifications
  FOR ALL USING (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = notifications.user_id)
  ) WITH CHECK (
    auth.uid()::uuid = (SELECT auth_uid FROM app_users WHERE id = notifications.user_id)
  );

-- public read on traders and strategies
ALTER TABLE traders ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_active_traders" ON traders
  FOR SELECT USING (is_active = true);

CREATE POLICY "public_read_active_strategies" ON strategies
  FOR SELECT USING (is_active = true);
