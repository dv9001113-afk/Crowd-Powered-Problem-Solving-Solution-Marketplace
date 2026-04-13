# Fix: Problems Disappear on Navigation (Home ↔ Dashboard/Leaderboard)

## Analysis
- ✅ DB populated via seeds.js (10 sample problems)
- ❌ React stale closure in Home.jsx useCallback + missing race guard
- Symptoms: Works 1st load, fails after 2-3 navigations

## Implementation Steps
- [✅] 1. Create this TODO.md 
- [✅] 2. Fix Home.jsx: Add fetchId guard, error handling, deps fix
- [ ] 3. Test navigation x10: Home→Dashboard→Home→Leaderboard→Home
- [✅] 4. Add console.log verification
- [✅] 5. Update empty state with seeds.js instruction
- [ ] 6. attempt_completion

**Home.jsx Changes**:
- ✅ Added `fetchId` race condition guard
- ✅ Fixed `useCallback` deps `[..., lastFetchId]`
- ✅ Error state + detailed empty state with seeds.js instructions
- ✅ Console logs: Track fetch success/failure + problem count

**Manual Prerequisite** (run once):
```
cd server && node seeds.js
```

**Expected**: Problems persist across unlimited navigations.

