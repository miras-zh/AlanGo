package sport

import (
	"testing"
	"time"
)

func TestDeriveClientSegment(t *testing.T) {
	if got := deriveClientSegment("blocked", 100000, 10); got != "blocked" {
		t.Fatalf("expected override 'blocked', got %q", got)
	}
	if got := deriveClientSegment("", 45000, 1); got != "vip" {
		t.Fatalf("expected auto 'vip' for >40k spent, got %q", got)
	}
	if got := deriveClientSegment("", 12000, 5); got != "vip" {
		t.Fatalf("expected auto 'vip' for >=5 bookings, got %q", got)
	}
	if got := deriveClientSegment("", 20000, 2); got != "regular" {
		t.Fatalf("expected auto 'regular' for 2 bookings, got %q", got)
	}
	if got := deriveClientSegment("", 10000, 1); got != "new" {
		t.Fatalf("expected auto 'new' for 1 booking, got %q", got)
	}
}

func TestPeriodBoundsAndExpenseCategory(t *testing.T) {
	if !validExpenseCategory("salary") || !validExpenseCategory("utilities") || validExpenseCategory("unknown") {
		t.Fatal("expense category validation mismatch")
	}
	now := time.Now().In(venueTZ)
	norm, _, _, _, days := periodBounds("today", now)
	if norm != "today" || days != 1 {
		t.Fatalf("unexpected today bounds: norm=%s days=%d", norm, days)
	}
	norm, _, _, _, days = periodBounds("invalid", now)
	if norm != "month" || days != 30 {
		t.Fatalf("unexpected fallback bounds: norm=%s days=%d", norm, days)
	}
}

func TestFinanceCategoryHelpersAndAggregation(t *testing.T) {
	if !validCategoryScope("both") || !validCategoryScope("income") || !validCategoryScope("expense") || validCategoryScope("bad") {
		t.Fatal("category scope validation mismatch")
	}
	if got := sanitizeFinanceCategoryLabel("  "); got != "other" {
		t.Fatalf("expected 'other' fallback, got %q", got)
	}
	if got := sanitizeFinanceCategoryLabel(" Бар и напитки "); got != "Бар и напитки" {
		t.Fatalf("unexpected sanitized label %q", got)
	}
	title, dateStr, notes, err := normalizeEntryFields("  Продажа воды ", "2026-11-29", "  наличные ")
	if err != nil || title != "Продажа воды" || dateStr != "2026-11-29" || notes != "наличные" {
		t.Fatalf("normalizeEntryFields unexpected: %q %q %q %v", title, dateStr, notes, err)
	}

	total, cats := aggregateCategories([]struct {
		Category string
		Amount   int
	}{
		{Category: "Бар", Amount: 12000},
		{Category: "rent", Amount: 50000},
		{Category: "Бар", Amount: 8000},
		{Category: "Турнир", Amount: 35000},
	})
	if total != 105000 {
		t.Fatalf("expected total 105000, got %d", total)
	}
	if len(cats) != 3 || cats[0].Category != "rent" || cats[1].Category != "Турнир" || cats[2].Category != "Бар" || cats[2].Amount != 20000 || cats[2].Count != 2 {
		t.Fatalf("unexpected category aggregation: %+v", cats)
	}
}
