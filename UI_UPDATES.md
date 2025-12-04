# Dashboard UI Updates
## Changes Made

### 1. Simplified "Your Next Best Action" Card
- **Removed Buttons**: "Break Down" and "Snooze" buttons are gone.
- **Removed Features**: Confidence Guard slider is removed.
- **Simplified Layout**: Only "Done" and "Skip" buttons remain for cleaner focus.

### 2. Replaced "Update Context" with "Add Custom Task"
- **Removed**: The complex "Update Context" card (Time, Energy, Focus input).
- **Added**: A simple **"Add Custom Task"** widget.
- **Features**:
  - Enter a task title manually.
  - Select duration (15m, 30m, 45m, 60m, 90m).
  - Click "Add Task" to immediately set it as your current focus.

### 3. Code Cleanup
- Removed unused code related to snoozing and breaking down tasks from the main dashboard logic.
- Streamlined the `App.tsx` to support the new manual task flow.

## How to Use
1. **View Action**: Your current task is displayed simply with "Done" and "Skip".
2. **Add Task**: Use the new card on the right to quickly type a task and add it. It will appear as your main action immediately.
