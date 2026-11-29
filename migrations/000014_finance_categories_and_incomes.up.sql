-- Custom shared finance categories and manual arena income entries

CREATE TABLE IF NOT EXISTS arena_finance_categories (
    id         BIGSERIAL PRIMARY KEY,
    arena_id   BIGINT NOT NULL REFERENCES arenas(id) ON DELETE CASCADE,
    name       VARCHAR(64) NOT NULL,
    scope      VARCHAR(16) NOT NULL DEFAULT 'both',
    icon       VARCHAR(32) NOT NULL DEFAULT 'pricetag-outline',
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_arena_finance_categories_scope CHECK (scope IN ('both', 'income', 'expense'))
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_arena_finance_categories_name
    ON arena_finance_categories (arena_id, LOWER(TRIM(name)));

ALTER TABLE arena_expenses DROP CONSTRAINT IF EXISTS chk_arena_expenses_category;
ALTER TABLE arena_expenses ALTER COLUMN category TYPE VARCHAR(64);
ALTER TABLE arena_expenses ADD COLUMN IF NOT EXISTS category_id BIGINT REFERENCES arena_finance_categories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_arena_expenses_cat_id
    ON arena_expenses (category_id);

CREATE TABLE IF NOT EXISTS arena_incomes (
    id          BIGSERIAL PRIMARY KEY,
    arena_id    BIGINT NOT NULL REFERENCES arenas(id) ON DELETE CASCADE,
    created_by  BIGINT REFERENCES users(id) ON DELETE SET NULL,
    category    VARCHAR(64) NOT NULL DEFAULT 'other',
    category_id BIGINT REFERENCES arena_finance_categories(id) ON DELETE SET NULL,
    title       VARCHAR(160) NOT NULL,
    amount      INTEGER NOT NULL CHECK (amount > 0),
    income_date VARCHAR(20) NOT NULL,
    notes       TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_arena_incomes_date_iso CHECK (income_date ~ '^\d{4}-\d{2}-\d{2}$')
);

CREATE INDEX IF NOT EXISTS idx_arena_incomes_arena_date
    ON arena_incomes (arena_id, income_date DESC);
