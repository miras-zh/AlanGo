DROP TABLE IF EXISTS arena_incomes;
DROP INDEX IF EXISTS idx_arena_expenses_cat_id;
ALTER TABLE arena_expenses DROP COLUMN IF EXISTS category_id;
DROP TABLE IF EXISTS arena_finance_categories;
