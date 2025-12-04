# Next Task Card Feature

## ✅ New Feature Added

### Created "Next Up" Card Component
A new card that displays the upcoming task below the current action in a locked/preview state with a grayscale theme.

---

## 🎨 Design Concept

**Theme**: Locked/Preview State
- **Colors**: Grayscale only (no vibrant colors)
- **Opacity**: 75% to indicate it's not active
- **Lock Icon**: Visual indicator that task is locked
- **Message**: "Complete current task to unlock"

---

## 📊 Visual Comparison

### Current Action Card:
```
┌─────────────────────────────────────────┐
│ ✨ YOUR NEXT BEST ACTION      ~45 min  │ ← Purple gradient
│ Planning: Assignment Structure          │ ← Black text
│ Outline the structure...                │ ← Dark gray
│ 📅 Today  🕐 9:00 AM  🚩 high          │ ← Colored badges
│ [✓ Done]                          [✕]  │ ← Purple button
└─────────────────────────────────────────┘
```

### Next Up Card (NEW):
```
┌─────────────────────────────────────────┐
│ 🔒 NEXT UP                     ~60 min │ ← Gray gradient
│ Research: Network Hardware              │ ← Gray text
│ Investigate routers, switches...        │ ← Light gray
│ 📅 Today  🕐 10:45 AM  🚩 high         │ ← Gray badges
│ 🔒 Complete current task to unlock      │ ← Lock message
└─────────────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### 1. **New Component: NextTaskCard.tsx**

**Features:**
- ✅ Grayscale color scheme
- ✅ Lock icon in header
- ✅ 75% opacity
- ✅ Same metadata as ActionCard (date, time, priority, project)
- ✅ All priority badges are gray
- ✅ Lock message at bottom
- ✅ No action buttons (locked state)

**Color Mapping:**
```typescript
// All priorities use same gray color
const getPriorityColor = (priority?: string) => {
  return 'bg-gray-200 text-gray-600 border-gray-300';
};
```

### 2. **Integration in App.tsx**

**Logic:**
```typescript
{/* Show NextTaskCard only if there are 2+ tasks */}
{nextBestActions.length > 1 && (
  <NextTaskCard 
    task={{
      ...nextBestActions[1],  // Second task
      reasoning: nextBestActions[1].description,
      status: 'pending',
      suggestedDuration: nextBestActions[1].estimated_duration,
      isMicroStep: false
    }} 
  />
)}
```

**Layout:**
```tsx
<div className="flex-grow xl:w-2/3 space-y-4">
  <ActionCard {...} />        {/* Current task */}
  <NextTaskCard {...} />      {/* Next task - NEW! */}
</div>
```

---

## 🎯 Features

### Visual Elements:
1. **Header**
   - Lock icon (🔒)
   - "NEXT UP" label (gray)
   - Duration badge (gray)

2. **Content**
   - Title (gray-700)
   - Description (gray-500, 2-line clamp)

3. **Metadata Row**
   - Date (gray)
   - Time (gray)
   - Priority badge (gray, regardless of actual priority)
   - Project name (gray)

4. **Footer**
   - Lock icon + message
   - "Complete current task to unlock"

### Styling:
```tsx
// Background & Border
bg-gray-50 border-gray-200

// Opacity
opacity-75

// Gradient
bg-gradient-to-r from-gray-300 to-gray-400

// Text Colors
text-gray-700 (title)
text-gray-500 (description)
text-gray-400 (metadata)
```

---

## 📐 Layout Structure

### Before (Single Card):
```
┌─────────────────────────┐
│ Action Card             │
│ (Current Task)          │
└─────────────────────────┘
```

### After (Stacked Cards):
```
┌─────────────────────────┐
│ Action Card             │ ← Active (colored)
│ (Current Task)          │
├─────────────────────────┤
│ Next Task Card          │ ← Locked (grayscale)
│ (Upcoming Task)         │
└─────────────────────────┘
```

**Spacing**: `space-y-4` (16px gap between cards)

---

## 🚀 Benefits

1. **Context Awareness**: Users see what's coming next
2. **Motivation**: Clear progression path
3. **Planning**: Can mentally prepare for next task
4. **Visual Hierarchy**: Grayscale clearly indicates "not active"
5. **Gamification**: Lock/unlock mechanic encourages completion

---

## 💡 User Experience

### Workflow:
1. User sees **current task** (colored, active)
2. User sees **next task** (gray, locked)
3. User completes current task
4. Next task becomes current (unlocks, gains color)
5. Third task appears as "Next Up" (locked)

### Visual Feedback:
- **Current**: Vibrant colors, actionable buttons
- **Next**: Grayscale, locked, preview only
- **Clear Distinction**: Easy to tell which task to focus on

---

## 📱 Responsive Behavior

### Desktop:
```
┌─────────────────────────────────────┐
│ [Action Card]  │ [Clock + Stats]   │
│ [Next Card]    │                    │
└─────────────────────────────────────┘
```

### Mobile:
```
┌─────────────────┐
│ Action Card     │
├─────────────────┤
│ Next Card       │
├─────────────────┤
│ Clock + Stats   │
└─────────────────┘
```

All changes are production-ready! 🎉
