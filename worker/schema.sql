CREATE TABLE IF NOT EXISTS wallets (
  telegram_user_id TEXT PRIMARY KEY,
  coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0)
);
CREATE TABLE IF NOT EXISTS ad_rewards (
  ymid TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ad_rewards_user ON ad_rewards(telegram_user_id);
