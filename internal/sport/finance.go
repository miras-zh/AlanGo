package sport

import (
	"context"
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"alango/internal/auth"

	"github.com/gorilla/mux"
	"gorm.io/gorm"
)

var (
	ErrExpenseNotFound        = errors.New("расход не найден")
	ErrIncomeNotFound         = errors.New("доход не найден")
	ErrCategoryNotFound       = errors.New("категория не найдена")
	ErrCategoryExists         = errors.New("категория с таким названием уже существует")
	ErrInvalidCategoryName    = errors.New("укажите название категории")
	ErrInvalidCategoryScope   = errors.New("недопустимый тип категории")
	ErrInvalidExpenseCategory = errors.New("недопустимая категория")
	ErrInvalidExpenseTitle    = errors.New("укажите название операции")
	ErrInvalidExpenseAmount   = errors.New("сумма должна быть больше 0")
)

type FinanceCategory struct {
	ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	ArenaID   uint      `gorm:"column:arena_id;not null" json:"arena_id"`
	Name      string    `gorm:"column:name;type:varchar(64);not null" json:"name"`
	Scope     string    `gorm:"column:scope;type:varchar(16);not null;default:'both'" json:"scope"`
	Icon      string    `gorm:"column:icon;type:varchar(32);not null;default:'pricetag-outline'" json:"icon"`
	CreatedBy *uint     `gorm:"column:created_by" json:"created_by,omitempty"`
	CreatedAt time.Time `gorm:"column:created_at;default:now()" json:"created_at"`
}

func (FinanceCategory) TableName() string { return "arena_finance_categories" }

type ArenaExpense struct {
	ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	ArenaID     uint      `gorm:"column:arena_id;not null" json:"arena_id"`
	CreatedBy   *uint     `gorm:"column:created_by" json:"created_by,omitempty"`
	Category    string    `gorm:"column:category;type:varchar(64);not null;default:'other'" json:"category"`
	CategoryID  *uint     `gorm:"column:category_id" json:"category_id,omitempty"`
	Title       string    `gorm:"column:title;type:varchar(160);not null" json:"title"`
	Amount      int       `gorm:"column:amount;not null" json:"amount"`
	ExpenseDate string    `gorm:"column:expense_date;type:varchar(20);not null" json:"expense_date"`
	Notes       string    `gorm:"column:notes;type:text;not null;default:''" json:"notes"`
	CreatedAt   time.Time `gorm:"column:created_at;default:now()" json:"created_at"`
	UpdatedAt   time.Time `gorm:"column:updated_at;default:now()" json:"updated_at"`
}

func (ArenaExpense) TableName() string { return "arena_expenses" }

type ArenaIncome struct {
	ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	ArenaID    uint      `gorm:"column:arena_id;not null" json:"arena_id"`
	CreatedBy  *uint     `gorm:"column:created_by" json:"created_by,omitempty"`
	Category   string    `gorm:"column:category;type:varchar(64);not null;default:'other'" json:"category"`
	CategoryID *uint     `gorm:"column:category_id" json:"category_id,omitempty"`
	Title      string    `gorm:"column:title;type:varchar(160);not null" json:"title"`
	Amount     int       `gorm:"column:amount;not null" json:"amount"`
	IncomeDate string    `gorm:"column:income_date;type:varchar(20);not null" json:"income_date"`
	Notes      string    `gorm:"column:notes;type:text;not null;default:''" json:"notes"`
	CreatedAt  time.Time `gorm:"column:created_at;default:now()" json:"created_at"`
	UpdatedAt  time.Time `gorm:"column:updated_at;default:now()" json:"updated_at"`
}

func (ArenaIncome) TableName() string { return "arena_incomes" }

type CreateFinanceCategoryRequest struct {
	Name  string `json:"name"`
	Scope string `json:"scope"`
	Icon  string `json:"icon"`
}

type CreateExpenseRequest struct {
	Category    string `json:"category"`
	CategoryID  *uint  `json:"category_id"`
	Title       string `json:"title"`
	Amount      int    `json:"amount"`
	ExpenseDate string `json:"expense_date"`
	Notes       string `json:"notes"`
}

type CreateIncomeRequest struct {
	Category   string `json:"category"`
	CategoryID *uint  `json:"category_id"`
	Title      string `json:"title"`
	Amount     int    `json:"amount"`
	IncomeDate string `json:"income_date"`
	Notes      string `json:"notes"`
}

type HallRevenueItem struct {
	HallID     uint    `json:"hall_id"`
	HallTitle  string  `json:"hall_title"`
	SportType  string  `json:"sport_type"`
	Revenue    int     `json:"revenue"`
	Collected  int     `json:"collected"`
	HoursCount float64 `json:"hours_count"`
}

type ExpenseCategoryItem struct {
	Category string `json:"category"`
	Amount   int    `json:"amount"`
	Count    int    `json:"count"`
}

type FinanceTransactionItem struct {
	ID         uint   `json:"id"`
	ClientName string `json:"client_name"`
	HallTitle  string `json:"hall_title"`
	Amount     int    `json:"amount"`
	PaidAmount int    `json:"paid_amount"`
	Date       string `json:"date"`
	TimeSlot   string `json:"time_slot"`
}

type FinanceReport struct {
	Period                 string                   `json:"period"`
	TotalRevenue           int                      `json:"total_revenue"`
	BookingRevenue         int                      `json:"booking_revenue"`
	ManualIncomeTotal      int                      `json:"manual_income_total"`
	CollectedAmount        int                      `json:"collected_amount"`
	UnpaidAmount           int                      `json:"unpaid_amount"`
	TotalExpenses          int                      `json:"total_expenses"`
	NetProfit              int                      `json:"net_profit"`
	AccruedProfit          int                      `json:"accrued_profit"`
	ConfirmedBookingsCount int                      `json:"confirmed_bookings_count"`
	HoursPlayed            float64                  `json:"hours_played"`
	AverageCheckPerHour    *int                     `json:"average_check_per_hour"`
	UtilizationRate        int                      `json:"utilization_rate"`
	GrowthPercent          *float64                 `json:"growth_percent"`
	HallRevenues           []HallRevenueItem        `json:"hall_revenues"`
	ExpenseCategories      []ExpenseCategoryItem    `json:"expense_categories"`
	IncomeCategories       []ExpenseCategoryItem    `json:"income_categories"`
	RecentTransactions     []FinanceTransactionItem `json:"recent_transactions"`
	Expenses               []ArenaExpense           `json:"expenses"`
	Incomes                []ArenaIncome            `json:"incomes"`
	CustomCategories       []FinanceCategory        `json:"custom_categories"`
}

var builtinCategoryOrder = []string{
	"rent", "salary", "utilities", "equipment", "marketing", "bar", "rental", "tournament", "other",
}

func validCategoryScope(scope string) bool {
	return scope == "both" || scope == "income" || scope == "expense"
}

func validExpenseCategory(cat string) bool {
	switch cat {
	case "rent", "salary", "utilities", "equipment", "marketing", "other":
		return true
	default:
		return false
	}
}

func sanitizeFinanceCategoryLabel(raw string) string {
	val := strings.TrimSpace(raw)
	if val == "" {
		return "other"
	}
	if utf8.RuneCountInString(val) > 64 {
		return string([]rune(val)[:64])
	}
	return val
}

func normalizeEntryFields(title, rawDate, notes string) (string, string, string, error) {
	cleanTitle := strings.TrimSpace(title)
	if cleanTitle == "" {
		return "", "", "", ErrInvalidExpenseTitle
	}
	if utf8.RuneCountInString(cleanTitle) > 160 {
		cleanTitle = string([]rune(cleanTitle)[:160])
	}
	dateStr := strings.TrimSpace(rawDate)
	if dateStr == "" {
		dateStr = time.Now().In(venueTZ).Format("2006-01-02")
	}
	day, err := parseDate(dateStr)
	if err != nil {
		return "", "", "", err
	}
	cleanNotes := strings.TrimSpace(notes)
	if utf8.RuneCountInString(cleanNotes) > 1000 {
		cleanNotes = string([]rune(cleanNotes)[:1000])
	}
	return cleanTitle, day.Format("2006-01-02"), cleanNotes, nil
}

func (s *Service) resolveCategoryForArena(ctx context.Context, arenaID uint, kind, rawCategory string, categoryID *uint) (string, *uint, error) {
	if categoryID != nil && *categoryID > 0 {
		var cat FinanceCategory
		if err := s.db.WithContext(ctx).
			Where("id = ? AND arena_id = ?", *categoryID, arenaID).
			Take(&cat).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return "", nil, ErrCategoryNotFound
			}
			return "", nil, err
		}
		if cat.Scope != "both" && cat.Scope != kind {
			return "", nil, ErrInvalidExpenseCategory
		}
		id := cat.ID
		return cat.Name, &id, nil
	}

	label := sanitizeFinanceCategoryLabel(rawCategory)
	if label != "other" {
		var cat FinanceCategory
		err := s.db.WithContext(ctx).
			Where("arena_id = ? AND LOWER(TRIM(name)) = LOWER(?)", arenaID, label).
			Take(&cat).Error
		if err == nil {
			id := cat.ID
			return cat.Name, &id, nil
		}
	}
	return label, nil, nil
}

func (s *Service) ListFinanceCategories(ctx context.Context, arenaID uint) ([]FinanceCategory, error) {
	var cats []FinanceCategory
	if err := s.db.WithContext(ctx).
		Where("arena_id = ?", arenaID).
		Order("id ASC").
		Find(&cats).Error; err != nil {
		return nil, err
	}
	return cats, nil
}

func (s *Service) CreateFinanceCategory(ctx context.Context, arenaID, userID uint, req CreateFinanceCategoryRequest) (*FinanceCategory, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return nil, ErrInvalidCategoryName
	}
	if utf8.RuneCountInString(name) > 64 {
		name = string([]rune(name)[:64])
	}
	scope := strings.TrimSpace(req.Scope)
	if scope == "" {
		scope = "both"
	}
	if !validCategoryScope(scope) {
		return nil, ErrInvalidCategoryScope
	}
	icon := strings.TrimSpace(req.Icon)
	if icon == "" {
		icon = "pricetag-outline"
	}
	if utf8.RuneCountInString(icon) > 32 {
		icon = string([]rune(icon)[:32])
	}

	var existing int64
	if err := s.db.WithContext(ctx).
		Model(&FinanceCategory{}).
		Where("arena_id = ? AND LOWER(TRIM(name)) = LOWER(?)", arenaID, name).
		Count(&existing).Error; err != nil {
		return nil, err
	}
	if existing > 0 {
		return nil, ErrCategoryExists
	}

	uid := userID
	cat := FinanceCategory{
		ArenaID:   arenaID,
		Name:      name,
		Scope:     scope,
		Icon:      icon,
		CreatedBy: &uid,
		CreatedAt: time.Now(),
	}
	if err := s.db.WithContext(ctx).Create(&cat).Error; err != nil {
		return nil, err
	}
	return &cat, nil
}

func (s *Service) DeleteFinanceCategory(ctx context.Context, arenaID, categoryID uint) error {
	res := s.db.WithContext(ctx).
		Where("id = ? AND arena_id = ?", categoryID, arenaID).
		Delete(&FinanceCategory{})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return ErrCategoryNotFound
	}
	return nil
}

func (s *Service) CreateExpense(ctx context.Context, arenaID, userID uint, req CreateExpenseRequest) (*ArenaExpense, error) {
	if req.Amount <= 0 {
		return nil, ErrInvalidExpenseAmount
	}
	title, dateStr, notes, err := normalizeEntryFields(req.Title, req.ExpenseDate, req.Notes)
	if err != nil {
		return nil, err
	}
	catName, catID, err := s.resolveCategoryForArena(ctx, arenaID, "expense", req.Category, req.CategoryID)
	if err != nil {
		return nil, err
	}
	uid := userID
	now := time.Now()
	exp := ArenaExpense{
		ArenaID:     arenaID,
		CreatedBy:   &uid,
		Category:    catName,
		CategoryID:  catID,
		Title:       title,
		Amount:      req.Amount,
		ExpenseDate: dateStr,
		Notes:       notes,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := s.db.WithContext(ctx).Create(&exp).Error; err != nil {
		return nil, err
	}
	return &exp, nil
}

func (s *Service) DeleteExpense(ctx context.Context, arenaID, expenseID uint) error {
	res := s.db.WithContext(ctx).Where("id = ? AND arena_id = ?", expenseID, arenaID).Delete(&ArenaExpense{})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return ErrExpenseNotFound
	}
	return nil
}

func (s *Service) CreateIncome(ctx context.Context, arenaID, userID uint, req CreateIncomeRequest) (*ArenaIncome, error) {
	if req.Amount <= 0 {
		return nil, ErrInvalidExpenseAmount
	}
	title, dateStr, notes, err := normalizeEntryFields(req.Title, req.IncomeDate, req.Notes)
	if err != nil {
		return nil, err
	}
	catName, catID, err := s.resolveCategoryForArena(ctx, arenaID, "income", req.Category, req.CategoryID)
	if err != nil {
		return nil, err
	}
	uid := userID
	now := time.Now()
	inc := ArenaIncome{
		ArenaID:    arenaID,
		CreatedBy:  &uid,
		Category:   catName,
		CategoryID: catID,
		Title:      title,
		Amount:     req.Amount,
		IncomeDate: dateStr,
		Notes:      notes,
		CreatedAt:  now,
		UpdatedAt:  now,
	}
	if err := s.db.WithContext(ctx).Create(&inc).Error; err != nil {
		return nil, err
	}
	return &inc, nil
}

func (s *Service) DeleteIncome(ctx context.Context, arenaID, incomeID uint) error {
	res := s.db.WithContext(ctx).Where("id = ? AND arena_id = ?", incomeID, arenaID).Delete(&ArenaIncome{})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return ErrIncomeNotFound
	}
	return nil
}

func periodBounds(period string, now time.Time) (norm string, from, to, prevFrom string, days int) {
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, venueTZ)
	tomorrow := today.AddDate(0, 0, 1)
	switch period {
	case "today":
		return "today", today.Format("2006-01-02"), tomorrow.Format("2006-01-02"), today.AddDate(0, 0, -1).Format("2006-01-02"), 1
	case "week":
		start := tomorrow.AddDate(0, 0, -7)
		return "week", start.Format("2006-01-02"), tomorrow.Format("2006-01-02"), start.AddDate(0, 0, -7).Format("2006-01-02"), 7
	case "all":
		return "all", "", "", "", 0
	default:
		start := tomorrow.AddDate(0, 0, -30)
		return "month", start.Format("2006-01-02"), tomorrow.Format("2006-01-02"), start.AddDate(0, 0, -30).Format("2006-01-02"), 30
	}
}

func (s *Service) availableScheduleHours(ctx context.Context, halls []Hall, fromStr string, days int) float64 {
	if days <= 0 || len(halls) == 0 {
		return 0
	}
	startDay, err := parseDate(fromStr)
	if err != nil {
		return float64(len(halls)*days) * 15
	}
	totalMinutes := 0
	for _, h := range halls {
		week, err := s.GetHallSchedule(ctx, h.ID)
		if err != nil {
			totalMinutes += days * 15 * 60
			continue
		}
		byDow := make(map[int]HallScheduleDay, 7)
		for _, d := range week {
			byDow[d.DayOfWeek] = d
		}
		for i := 0; i < days; i++ {
			cur := startDay.AddDate(0, 0, i)
			sched, ok := byDow[int(cur.Weekday())]
			if !ok {
				totalMinutes += 15 * 60
				continue
			}
			if sched.IsClosed {
				continue
			}
			open, e1 := parseClock(sched.StartTime)
			closeMins, e2 := parseClock(sched.EndTime)
			if e1 == nil && e2 == nil && closeMins > open {
				totalMinutes += closeMins - open
			}
		}
	}
	return float64(totalMinutes) / 60.0
}

func aggregateCategories(entries []struct {
	Category string
	Amount   int
}) (int, []ExpenseCategoryItem) {
	total := 0
	catMap := make(map[string]*ExpenseCategoryItem)
	for _, e := range entries {
		total += e.Amount
		c, ok := catMap[e.Category]
		if !ok {
			c = &ExpenseCategoryItem{Category: e.Category}
			catMap[e.Category] = c
		}
		c.Amount += e.Amount
		c.Count++
	}
	list := make([]ExpenseCategoryItem, 0, len(catMap))
	seen := make(map[string]struct{}, len(catMap))
	for _, k := range builtinCategoryOrder {
		if c, ok := catMap[k]; ok {
			list = append(list, *c)
			seen[k] = struct{}{}
		}
	}
	var custom []ExpenseCategoryItem
	for k, c := range catMap {
		if _, ok := seen[k]; !ok {
			custom = append(custom, *c)
		}
	}
	sort.Slice(custom, func(i, j int) bool {
		if custom[i].Amount != custom[j].Amount {
			return custom[i].Amount > custom[j].Amount
		}
		return custom[i].Category < custom[j].Category
	})
	list = append(list, custom...)
	return total, list
}

func (s *Service) GetFinanceReport(ctx context.Context, arenaID uint, period string) (*FinanceReport, error) {
	normPeriod, from, to, prevFrom, days := periodBounds(period, time.Now().In(venueTZ))

	var halls []Hall
	if err := s.db.WithContext(ctx).Where("arena_id = ?", arenaID).Order("id ASC").Find(&halls).Error; err != nil {
		return nil, err
	}

	bq := s.db.WithContext(ctx).Table("bookings").
		Select("bookings.*, halls.title as hall_title, halls.sport_type as sport_type").
		Joins("JOIN halls ON halls.id = bookings.hall_id").
		Where("bookings.arena_id = ? AND bookings.status IN ('confirmed', 'completed')", arenaID)
	if normPeriod != "all" {
		bq = bq.Where("bookings.booking_date >= ? AND bookings.booking_date < ?", from, to)
	}
	var bookings []Booking
	if err := bq.Order("bookings.booking_date DESC, bookings.start_time DESC, bookings.id DESC").Find(&bookings).Error; err != nil {
		return nil, err
	}

	eq := s.db.WithContext(ctx).Where("arena_id = ?", arenaID)
	if normPeriod != "all" {
		eq = eq.Where("expense_date >= ? AND expense_date < ?", from, to)
	}
	var expenses []ArenaExpense
	if err := eq.Order("expense_date DESC, id DESC").Find(&expenses).Error; err != nil {
		return nil, err
	}

	iq := s.db.WithContext(ctx).Where("arena_id = ?", arenaID)
	if normPeriod != "all" {
		iq = iq.Where("income_date >= ? AND income_date < ?", from, to)
	}
	var incomes []ArenaIncome
	if err := iq.Order("income_date DESC, id DESC").Find(&incomes).Error; err != nil {
		return nil, err
	}

	customCats, err := s.ListFinanceCategories(ctx, arenaID)
	if err != nil {
		return nil, err
	}

	hallMap := make(map[uint]*HallRevenueItem, len(halls))
	hallRevList := make([]HallRevenueItem, 0, len(halls))
	for _, h := range halls {
		hallRevList = append(hallRevList, HallRevenueItem{
			HallID:    h.ID,
			HallTitle: h.Title,
			SportType: h.SportType,
		})
	}
	for i := range hallRevList {
		hallMap[hallRevList[i].HallID] = &hallRevList[i]
	}

	bookingRevenue := 0
	collectedBookings := 0
	unpaidAmount := 0
	totalMinutes := 0
	recentTx := make([]FinanceTransactionItem, 0, 10)
	for i, b := range bookings {
		bookingRevenue += b.TotalPrice
		collectedBookings += b.PaidAmount
		if b.TotalPrice > b.PaidAmount {
			unpaidAmount += b.TotalPrice - b.PaidAmount
		}
		totalMinutes += b.DurationMinutes
		if hr, ok := hallMap[b.HallID]; ok {
			hr.Revenue += b.TotalPrice
			hr.Collected += b.PaidAmount
			hr.HoursCount += float64(b.DurationMinutes) / 60.0
		}
		if i < 10 {
			recentTx = append(recentTx, FinanceTransactionItem{
				ID:         b.ID,
				ClientName: b.ClientName,
				HallTitle:  b.HallTitle,
				Amount:     b.TotalPrice,
				PaidAmount: b.PaidAmount,
				Date:       b.BookingDate,
				TimeSlot:   b.TimeSlot,
			})
		}
	}
	for i := range hallRevList {
		hallRevList[i].HoursCount = math.Round(hallRevList[i].HoursCount*10) / 10
	}

	expEntries := make([]struct {
		Category string
		Amount   int
	}, len(expenses))
	for i, e := range expenses {
		expEntries[i].Category = e.Category
		expEntries[i].Amount = e.Amount
	}
	totalExpenses, expCatList := aggregateCategories(expEntries)

	incEntries := make([]struct {
		Category string
		Amount   int
	}, len(incomes))
	for i, inc := range incomes {
		incEntries[i].Category = inc.Category
		incEntries[i].Amount = inc.Amount
	}
	manualIncomeTotal, incCatList := aggregateCategories(incEntries)

	totalRevenue := bookingRevenue + manualIncomeTotal
	collectedAmount := collectedBookings + manualIncomeTotal

	hoursPlayed := math.Round((float64(totalMinutes)/60.0)*10) / 10
	var avgCheck *int
	if hoursPlayed > 0 {
		v := int(math.Round(float64(bookingRevenue) / hoursPlayed))
		avgCheck = &v
	}

	availHours := s.availableScheduleHours(ctx, halls, from, days)
	utilRate := 0
	if availHours > 0 {
		utilRate = int(math.Round((float64(totalMinutes) / 60.0 / availHours) * 100))
		if utilRate > 100 {
			utilRate = 100
		}
	}

	var growthPct *float64
	if normPeriod != "all" {
		var prevBookingRev, prevManualRev int64
		_ = s.db.WithContext(ctx).Table("bookings").
			Select("COALESCE(SUM(total_price), 0)").
			Where("arena_id = ? AND status IN ('confirmed', 'completed') AND booking_date >= ? AND booking_date < ?", arenaID, prevFrom, from).
			Scan(&prevBookingRev).Error
		_ = s.db.WithContext(ctx).Table("arena_incomes").
			Select("COALESCE(SUM(amount), 0)").
			Where("arena_id = ? AND income_date >= ? AND income_date < ?", arenaID, prevFrom, from).
			Scan(&prevManualRev).Error
		prevRevenue := prevBookingRev + prevManualRev
		if prevRevenue > 0 {
			pct := math.Round(((float64(totalRevenue)-float64(prevRevenue))/float64(prevRevenue))*1000) / 10
			growthPct = &pct
		}
	}

	return &FinanceReport{
		Period:                 normPeriod,
		TotalRevenue:           totalRevenue,
		BookingRevenue:         bookingRevenue,
		ManualIncomeTotal:      manualIncomeTotal,
		CollectedAmount:        collectedAmount,
		UnpaidAmount:           unpaidAmount,
		TotalExpenses:          totalExpenses,
		NetProfit:              collectedAmount - totalExpenses,
		AccruedProfit:          totalRevenue - totalExpenses,
		ConfirmedBookingsCount: len(bookings),
		HoursPlayed:            hoursPlayed,
		AverageCheckPerHour:    avgCheck,
		UtilizationRate:        utilRate,
		GrowthPercent:          growthPct,
		HallRevenues:           hallRevList,
		ExpenseCategories:      expCatList,
		IncomeCategories:       incCatList,
		RecentTransactions:     recentTx,
		Expenses:               expenses,
		Incomes:                incomes,
		CustomCategories:       customCats,
	}, nil
}

// ============================================================================
// HTTP HANDLERS
// ============================================================================

func (h *Handler) resolveOwnArenaOrError(w http.ResponseWriter, r *http.Request) (uint, uint, bool) {
	userID, ok := auth.GetUserID(r)
	if !ok {
		http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
		return 0, 0, false
	}
	arenaID, err := h.service.OwnArenaID(r.Context(), userID)
	if err != nil {
		if errors.Is(err, ErrNoOwnArena) {
			http.Error(w, `{"error":"no business arena for this account"}`, http.StatusNotFound)
			return 0, 0, false
		}
		http.Error(w, `{"error":"failed to resolve arena"}`, http.StatusInternalServerError)
		return 0, 0, false
	}
	return userID, arenaID, true
}

func (h *Handler) GetOwnFinance(w http.ResponseWriter, r *http.Request) {
	_, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	period := strings.TrimSpace(r.URL.Query().Get("period"))
	report, err := h.service.GetFinanceReport(r.Context(), arenaID, period)
	if err != nil {
		http.Error(w, `{"error":"failed to build finance report"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(report)
}

func (h *Handler) ListOwnFinanceCategories(w http.ResponseWriter, r *http.Request) {
	_, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	cats, err := h.service.ListFinanceCategories(r.Context(), arenaID)
	if err != nil {
		http.Error(w, `{"error":"failed to load categories"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{"categories": cats})
}

func (h *Handler) CreateOwnFinanceCategory(w http.ResponseWriter, r *http.Request) {
	userID, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	var req CreateFinanceCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	cat, err := h.service.CreateFinanceCategory(r.Context(), arenaID, userID, req)
	if err != nil {
		status := http.StatusBadRequest
		if errors.Is(err, ErrCategoryExists) {
			status = http.StatusConflict
		}
		http.Error(w, `{"error":"`+err.Error()+`"}`, status)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(map[string]any{"category": cat})
}

func (h *Handler) DeleteOwnFinanceCategory(w http.ResponseWriter, r *http.Request) {
	_, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	catID, err := strconv.ParseUint(mux.Vars(r)["id"], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid category id"}`, http.StatusBadRequest)
		return
	}
	if err := h.service.DeleteFinanceCategory(r.Context(), arenaID, uint(catID)); err != nil {
		if errors.Is(err, ErrCategoryNotFound) {
			http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusNotFound)
			return
		}
		http.Error(w, `{"error":"failed to delete category"}`, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) CreateOwnExpense(w http.ResponseWriter, r *http.Request) {
	userID, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	var req CreateExpenseRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	exp, err := h.service.CreateExpense(r.Context(), arenaID, userID, req)
	if err != nil {
		http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusBadRequest)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(map[string]any{"expense": exp})
}

func (h *Handler) DeleteOwnExpense(w http.ResponseWriter, r *http.Request) {
	_, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	expID, err := strconv.ParseUint(mux.Vars(r)["id"], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid expense id"}`, http.StatusBadRequest)
		return
	}
	if err := h.service.DeleteExpense(r.Context(), arenaID, uint(expID)); err != nil {
		if errors.Is(err, ErrExpenseNotFound) {
			http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusNotFound)
			return
		}
		http.Error(w, `{"error":"failed to delete expense"}`, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) CreateOwnIncome(w http.ResponseWriter, r *http.Request) {
	userID, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	var req CreateIncomeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}
	inc, err := h.service.CreateIncome(r.Context(), arenaID, userID, req)
	if err != nil {
		http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusBadRequest)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(map[string]any{"income": inc})
}

func (h *Handler) DeleteOwnIncome(w http.ResponseWriter, r *http.Request) {
	_, arenaID, ok := h.resolveOwnArenaOrError(w, r)
	if !ok {
		return
	}
	incID, err := strconv.ParseUint(mux.Vars(r)["id"], 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid income id"}`, http.StatusBadRequest)
		return
	}
	if err := h.service.DeleteIncome(r.Context(), arenaID, uint(incID)); err != nil {
		if errors.Is(err, ErrIncomeNotFound) {
			http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusNotFound)
			return
		}
		http.Error(w, `{"error":"failed to delete income"}`, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
