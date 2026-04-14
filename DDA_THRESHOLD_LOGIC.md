# DDA Static Threshold Calculator v2 — Logic Document

> Phase 1 — Hot Pot Go · 4 Escalating Trigger Points
> Mục tiêu: Tính 4 mốc retry tăng dần (T1 < T2 < T3 < T4) mà hệ thống DDA sẽ trigger giảm độ khó theo từng bậc.

---

## Trigger Escalation Flow

```
User retry level X:
  │
  ├─ Retry = T1 (thấp nhất) → 🔔 Giảm curve lần 1 (nhẹ)
  │
  ├─ Retry = T2             → 🔔 Giảm curve lần 2 (vừa)
  │
  ├─ Retry = T3             → 🔔 Giảm curve lần 3 (mạnh)
  │
  └─ Retry = T4 (cao nhất)  → 🔔 Giảm curve lần 4 (mạnh nhất, cứu user)
```

```
  Floor    T1(Aggressive)    T2(Balanced)    T3(Safe)    Ceiling    T4(IAP Struggler)
    │           │                │              │           │              │
────┼───────────┼────────────────┼──────────────┼───────────┼──────────────┼──▶ retry
    │           │                │              │           │              │
IAP zone│  Giảm lần 1  │   Giảm lần 2   │ Giảm lần 3 │Churn zone│  Giảm lần 4  │
```

**Ràng buộc:** T1 < T2 < T3 < T4 luôn luôn. Mỗi mốc cách nhau ít nhất 1 retry. Nếu không đủ chỗ → mốc đó = null (—).

---

## Input Data

| Bảng | Nguồn | Cột chính |
|------|-------|-----------|
| **Bảng 1** — IAP Struggler | User IAP đã struggle nhiều | `level`, `iap_struggler_count`, `iap_struggler_avg_play`, `iap_struggler_median_play` |
| **Bảng 2** — IAP Users | Toàn bộ user IAP | `level`, `total_iap_users`, `iap_avg_play`, `iap_median_play` |
| **Bảng 3** — Struggler Drop | User struggle rồi churn | `level`, `total_user`, `avg_play_total_user`, `struggler_drop_count`, `struggler_drop_avg_play`, `struggler_drop_median_play` |

---

## BƯỚC 1 — Tính IAP Floor (sàn bảo vệ doanh thu)

**Mục đích:** Mọi trigger DDA đều phải > mốc này. Đây là vùng user IAP thường retry trước khi quyết định mua — giảm khó trước mốc này = mất cơ hội bán hàng.

**Công thức:**

```
iap_floor = MAX(iap_median_play, ⌈iap_avg_play⌉)
```

**Lý do dùng MAX:** Lấy giá trị nào cao hơn giữa median và avg (avg làm tròn lên).

- Nếu `avg > median` → có nhóm user IAP retry nhiều hơn bình thường → cần nới sàn lên để bảo vệ luôn nhóm đó.
- Nếu `median > avg` → phần đông user IAP retry đến median mới mua → lấy median.

**Ví dụ:** Level 8 có `iap_avg_play = 3.03`, `iap_median_play = 1`
→ Floor = MAX(1, ⌈3.03⌉) = MAX(1, 4) = **4**
→ DDA không được trigger trước lần retry thứ 4 ở level 8.

---

## BƯỚC 2 — Tính Churn Ceiling (trần chống churn)

**Mục đích:** T1/T2/T3 phải nằm dưới hoặc bằng mốc này. Đây là ngưỡng user struggler chịu đựng tối đa trước khi bỏ game.

**Công thức:**

```
churn_ceiling = ⌊struggler_drop_median × 0.6 + struggler_drop_avg × 0.4⌋ − 1
```

**Tại sao blend 60% median + 40% avg?**

- **Median** = "điểm giữa" — 50% user churn trước, 50% sau.
- **Avg** phản ánh phân bố đuôi dài:
  - `avg >> median` → có nhóm user chịu retry lâu → nới ceiling lên chút.
  - `avg ≈ median` → phân bố gọn → sát median.

**Tại sao trừ 1?** Phải trigger DDA **trước** khi user chạm ngưỡng churn.

**Fallback:** Chỉ có median → dùng `median − 1`. Clamp tối thiểu = 1.

**Ví dụ:** Level 2: `drop_median = 2`, `drop_avg = 3.3`
→ Blended = 2×0.6 + 3.3×0.4 = 2.52 → ⌊2.52⌋ = 2 → Ceiling = 2 − 1 = **1**

---

## BƯỚC 3 — Conflict Detection

```
Nếu iap_floor ≥ churn_ceiling → CONFLICT
```

Vùng IAP nằm trên hoặc bằng vùng churn → không có khoảng trống để đặt trigger. Level này cần **review manual**, không dùng rule tự động.

Khi conflict: chỉ đặt T1 = ceiling (fallback tối thiểu), T2/T3 = null.

---

## BƯỚC 4 — Tính 3 Trigger trong vùng [Floor+1 ... Ceiling]

**Vùng trigger:** `low = iap_floor + 1`, `high = churn_ceiling`, `range = high - low`

### Trường hợp range >= 2: Đủ chỗ cho 3 trigger

Chia đều vùng thành 3 phần:

```
step = range / 3
T1 = round(low)              ← Aggressive, trigger sớm nhất
T2 = round(low + step)       ← Balanced, giữa
T3 = round(low + step × 2)  ← Safe, sát ceiling
```

Sau đó enforce strictly increasing: nếu T2 ≤ T1 → T2 = T1+1, nếu T3 ≤ T2 → T3 = T2+1. Nếu T3 vượt ceiling → cap lại. Nếu vẫn không strictly increasing → null mốc thừa.

### Trường hợp range = 1: Chỉ đủ 2 trigger

```
T1 = low, T3 = high, T2 = null
```

### Trường hợp range = 0: Chỉ đủ 1 trigger

```
T1 = low, T2 = null, T3 = null
```

---

## BƯỚC 5 — T4: IAP Struggler (Trigger giảm curve lần 4)

**Công thức:**

```
iap_str_anchor = ⌈iap_struggler_median × 0.6 + iap_struggler_avg × 0.4⌉
```

**T4 phải > T3 > T2 > T1.** Logic đặt T4:

- Nếu `iap_str_anchor` > mốc cao nhất trong T1/T2/T3 → T4 = iap_str_anchor
- Nếu `iap_str_anchor` ≤ mốc cao nhất → T4 = mốc cao nhất + 1 (đảm bảo strictly increasing)
- Nếu không có T1/T2/T3 → T4 = iap_str_anchor (clamp min 1)

**Fallback:** Chỉ có median → dùng trực tiếp median.

**Ý nghĩa:** Đây là trigger **bổ sung** sau T1/T2/T3. Sau khi DDA đã giảm khó 3 lần mà user vẫn struggle → khi retry chạm T4, giảm curve lần cuối (mạnh nhất).

**Tại sao dựa trên IAP struggler?** Nhóm này struggle đủ nhiều đến mức phải trả tiền. User non-IAP retry tới mốc tương đương mà không mua → khả năng cao churn → cần cứu.

---

## BƯỚC 6 — Final Validation

Quét lại T1 → T2 → T3 → T4 theo thứ tự. Nếu mốc sau ≤ mốc trước → set null. Đảm bảo output luôn strictly increasing hoặc null.

---

## Tổng quan

| Trigger | Vai trò | Vị trí | Khi nào trigger |
|---------|---------|--------|-----------------|
| **T1** Aggressive | Giảm curve lần 1 (nhẹ) | Ngay sau IAP floor | User bắt đầu struggle quá vùng IAP |
| **T2** Balanced | Giảm curve lần 2 (vừa) | Giữa vùng | User tiếp tục struggle sau lần giảm 1 |
| **T3** Safe | Giảm curve lần 3 (mạnh) | Sát churn ceiling | User gần ngưỡng churn, cần can thiệp mạnh |
| **T4** IAP Struggler | Giảm curve lần 4 (mạnh nhất) | Trên ceiling | User vẫn không qua, cứu cuối cùng |
| **CONFLICT** | Manual review | — | Floor ≥ Ceiling, không có khoảng an toàn |
| **— (null)** | Không đủ chỗ | — | Vùng trigger quá hẹp, bỏ qua mốc này |

**Lưu ý:** % giảm curve tại mỗi mốc do team GD config riêng. Tool chỉ output mốc retry.
