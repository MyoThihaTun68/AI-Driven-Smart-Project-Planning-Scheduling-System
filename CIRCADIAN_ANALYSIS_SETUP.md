# Circadian Analysis Feature - Complete Setup Guide

## 🧠 Overview

The Circadian Analysis feature tracks your energy levels and productivity patterns throughout the day, providing AI-powered insights to help you schedule tasks during your peak performance windows.

## ✨ Features

### 1. **24-Hour Energy Visualization**
- Real-time bar chart showing energy levels for each hour
- Color-coded bars (green=high, blue=medium, orange=low)
- Current hour highlighted in purple

### 2. **Peak & Low Energy Detection**
- Automatically identifies your top 3 peak energy hours
- Detects your 3 lowest energy periods
- Recommends optimal times for focused work and breaks

### 3. **AI Pattern Recognition**
- Analyzes 7 days of activity data
- Generates confidence scores based on data volume
- Provides personalized insights and recommendations

### 4. **Quick Energy Logging**
- 5-level energy check-in (💤 to 🔥)
- One-tap logging for real-time tracking
- Builds your circadian profile over time

### 5. **Automatic Activity Tracking**
- Logs task completions automatically
- Tracks productivity scores
- Records session durations

## 🚀 Setup Instructions

### Step 1: Create Database Tables

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Copy and paste the contents of **`circadian_schema.sql`**
3. Click **Run**

This creates:
- `activity_logs` table (stores all user activities)
- `circadian_patterns` table (AI-analyzed patterns)
- Indexes for performance
- RLS policies for security
- Auto-trigger for time fields

### Step 2: Set Up n8n Workflow (Optional but Recommended)

1. Open **n8n**
2. Click **Import from File**
3. Select **`n8n_circadian_analysis.json`**
4. Update the Supabase credentials in both nodes
5. **Activate** the workflow

**What it does:**
- Runs every 6 hours automatically
- Analyzes last 7 days of activity data
- Detects peak and low energy patterns
- Saves insights to `circadian_patterns` table

### Step 3: Integrate Activity Logging in App

The `circadianService.ts` is already created. To auto-log activities, add this to your `App.tsx`:

```typescript
import { circadianService } from './services/circadianService';

// In handleActionComplete function, add:
await circadianService.logActivity(session?.user?.id || '', {
  activity_type: 'task_completed',
  energy_level: undefined, // User can manually log this
  productivity_score: stats.momentumScore,
  duration_minutes: currentAction.suggestedDuration,
  metadata: {
    task_title: currentAction.title,
    was_micro_step: currentAction.isMicroStep
  }
});

// In handleActionSkip function, add:
await circadianService.logActivity(session?.user?.id || '', {
  activity_type: 'task_skipped',
  productivity_score: stats.momentumScore,
  metadata: {
    task_title: currentAction.title
  }
});
```

### Step 4: Test the Feature

1. **Refresh your app**
2. **Complete a few tasks** to generate activity data
3. **Log your energy** using the 5-emoji buttons
4. **Wait 6 hours** (or manually run the n8n workflow)
5. **Check the Energy Agent** widget for insights

## 📊 How It Works

### Data Collection
```
User Activity → activity_logs table
  ↓
Every 6 hours
  ↓
n8n Workflow Analyzes Patterns
  ↓
circadian_patterns table
  ↓
Energy Agent displays insights
```

### Pattern Detection Algorithm

The n8n workflow:
1. **Aggregates** activity data by hour of day
2. **Calculates** average energy and productivity per hour
3. **Identifies** 3-hour windows with highest/lowest energy
4. **Computes** confidence scores based on data volume
5. **Generates** personalized insights
6. **Upserts** patterns to database

### Confidence Scoring
- **0.0-0.3**: Low confidence (< 15 activities)
- **0.3-0.7**: Medium confidence (15-35 activities)
- **0.7-1.0**: High confidence (35+ activities)

## 🎨 UI Components

### Energy Agent Widget
Located in the dashboard, displays:
- Current energy percentage
- 24-hour energy chart
- Peak energy times (green)
- Low energy times (orange)
- AI insights (blue)
- Quick energy logger

### Color Coding
- **Emerald**: High energy (70-100%)
- **Blue**: Medium energy (40-69%)
- **Orange**: Low energy (1-39%)
- **Gray**: No data
- **Purple**: Current hour

## 📈 Database Schema

### activity_logs
```sql
- id: uuid (primary key)
- user_id: uuid (foreign key)
- activity_type: text
- energy_level: integer (1-5)
- productivity_score: integer (0-100)
- duration_minutes: integer
- timestamp: timestamptz
- hour_of_day: integer (0-23) [auto-populated]
- day_of_week: integer (0-6) [auto-populated]
- metadata: jsonb
```

### circadian_patterns
```sql
- id: uuid (primary key)
- user_id: uuid (foreign key)
- pattern_type: text ('peak_energy', 'low_energy', etc.)
- hour_start: integer (0-23)
- hour_end: integer (0-23)
- confidence_score: decimal (0.00-1.00)
- days_of_week: integer[]
- insights: text
- created_at: timestamptz
- updated_at: timestamptz
```

## 🔧 Customization

### Adjust Analysis Frequency
In `n8n_circadian_analysis.json`, change the schedule:
```json
"hoursInterval": 6  // Change to 3, 12, or 24
```

### Modify Confidence Threshold
In the n8n Code node:
```javascript
const confidence = Math.min(totalActivities / 50, 1);
// Change 50 to require more/less data for high confidence
```

### Add Custom Pattern Types
Extend the analysis to detect:
- `focus_window`: Best times for deep work
- `break_time`: Optimal break periods
- `creative_peak`: Best for creative tasks

## 💡 Usage Tips

1. **Log energy consistently** for 3-7 days to build accurate patterns
2. **Complete tasks** to automatically track productivity
3. **Check insights daily** to optimize your schedule
4. **Schedule important work** during peak energy windows
5. **Take breaks** during low energy periods

## 🐛 Troubleshooting

### No patterns showing?
- Ensure you have at least 15+ activity logs
- Run the n8n workflow manually
- Check Supabase logs for errors

### Energy chart is empty?
- Log some activities first
- Wait for data to accumulate (3+ days recommended)
- Check if RLS policies are correctly set

### n8n workflow failing?
- Verify Supabase credentials
- Check SQL query syntax
- Ensure tables exist and have data

## 🎯 Next Steps

After setup:
1. Use the app normally for 3-7 days
2. Let the AI analyze your patterns
3. Review insights in the Energy Agent
4. Adjust your schedule based on recommendations
5. Track improvements in productivity

Enjoy your personalized circadian rhythm insights! 🌅🌙
