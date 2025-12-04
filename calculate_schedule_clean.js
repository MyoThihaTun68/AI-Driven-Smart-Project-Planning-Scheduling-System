// Get all tasks at once
const items = $input.all();
const returnItems = [];

// Get webhook data for project dates
const webhookData = $('Webhook - Project Submission1').first().json;
const projectStartDate = webhookData.body?.start_date || webhookData.start_date;
const projectEndDate = webhookData.body?.end_date || webhookData.end_date;

// Get user rules
const userRules = $('Supabase - Get User Rules1').all().map(item => item.json.description);
console.log('📋 User Rules:', userRules);

// Parse rules for scheduling constraints (case-insensitive)
const rulesText = userRules.join(' ').toLowerCase();
const noSunday = rulesText.includes('sunday') && (rulesText.includes('no task') || rulesText.includes("don't") || rulesText.includes('not'));
const noSaturday = rulesText.includes('saturday') && (rulesText.includes('no task') || rulesText.includes("don't") || rulesText.includes('not'));
const noAfter8PM = rulesText.includes('8pm') && (rulesText.includes('no task') || rulesText.includes("don't") || rulesText.includes('not'));
const noAfter8PMHour = 20; // 8 PM in 24-hour format

// --- Configuration ---
const START_HOUR = 9;  // 9 AM
const END_HOUR = noAfter8PM ? noAfter8PMHour : 18;
const BREAK_MINUTES = 15;
const DEFAULT_DURATION = 45;
const TIMEZONE_OFFSET_HOURS = 6.5; // Myanmar is UTC+6:30
// ---------------------

console.log('⚙️ Scheduling Config:', {
    START_HOUR,
    END_HOUR,
    noSunday,
    noSaturday,
    noAfter8PM,
    totalTasks: items.length
});

// Helper function to check if a date is Sunday (0 = Sunday)
function isSunday(date) {
    const day = date.getDay();
    console.log(`   Checking if Sunday: ${date.toDateString()} (day=${day})`);
    return day === 0;
}

// Helper function to check if a date is Saturday (6 = Saturday)
function isSaturday(date) {
    const day = date.getDay();
    console.log(`   Checking if Saturday: ${date.toDateString()} (day=${day})`);
    return day === 6;
}

// Helper function to skip restricted days based on user rules
function skipRestrictedDays(date) {
    let skipped = true;
    let iterations = 0;
    const maxIterations = 14; // Prevent infinite loop

    while (skipped && iterations < maxIterations) {
        skipped = false;
        iterations++;

        // Check Sunday rule
        if (noSunday && isSunday(date)) {
            console.log('🚫 SKIPPING SUNDAY (Rule Applied):', date.toDateString());
            date.setDate(date.getDate() + 1);
            date.setHours(START_HOUR, 0, 0, 0);
            skipped = true;
        }
        // Check Saturday rule
        else if (noSaturday && isSaturday(date)) {
            console.log('🚫 SKIPPING SATURDAY (Rule Applied):', date.toDateString());
            date.setDate(date.getDate() + 1);
            date.setHours(START_HOUR, 0, 0, 0);
            skipped = true;
        }
    }

    if (iterations >= maxIterations) {
        console.error('⚠️ WARNING: Max iterations reached in skipRestrictedDays');
    }

    return date;
}

// Helper to convert "Local" time (stored as UTC) to actual UTC timestamp
function toRealUTC(date) {
    const realDate = new Date(date);
    realDate.setMinutes(realDate.getMinutes() - (TIMEZONE_OFFSET_HOURS * 60));
    return realDate.toISOString();
}

// Initialize start time
let currentStartTime = new Date();

if (projectStartDate) {
    // Parse the start date (handle both formats)
    currentStartTime = new Date(projectStartDate);

    // If time is midnight or not set, set to START_HOUR
    if (currentStartTime.getHours() === 0 && currentStartTime.getMinutes() === 0) {
        currentStartTime.setHours(START_HOUR, 0, 0, 0);
    }

    // Enforce working hours
    if (currentStartTime.getHours() < START_HOUR) {
        currentStartTime.setHours(START_HOUR, 0, 0, 0);
    } else if (currentStartTime.getHours() >= END_HOUR) {
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);
    }
} else {
    // Default to tomorrow at START_HOUR
    currentStartTime.setDate(currentStartTime.getDate() + 1);
    currentStartTime.setHours(START_HOUR, 0, 0, 0);
}

console.log('📅 Initial Start Time (before rule check):', currentStartTime.toISOString(), `(${currentStartTime.toDateString()})`);

// CRITICAL: Skip restricted days BEFORE scheduling any tasks
currentStartTime = skipRestrictedDays(currentStartTime);

console.log('✅ Adjusted Start Time (after rule check):', currentStartTime.toISOString(), `(${currentStartTime.toDateString()})`);

// Schedule tasks
for (let i = 0; i < items.length; i++) {
    const task = items[i].json;
    const durationMinutes = parseInt(task.estimated_duration) || DEFAULT_DURATION;

    console.log(`\n📌 Task ${i + 1}/${items.length}: "${task.title}" (${durationMinutes}m)`);
    console.log(`   Current Start: ${currentStartTime.toISOString()} (${currentStartTime.toDateString()})`);

    // CRITICAL: Check if current date is restricted BEFORE scheduling
    if ((noSunday && isSunday(currentStartTime)) || (noSaturday && isSaturday(currentStartTime))) {
        console.log('🚫 Current day is restricted! Skipping to next valid day...');
        currentStartTime = skipRestrictedDays(currentStartTime);
        console.log(`   New Start: ${currentStartTime.toISOString()} (${currentStartTime.toDateString()})`);
    }

    // Calculate End Time
    let endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));

    // Check if task START or END goes past END_HOUR
    const dayEnd = new Date(currentStartTime);
    dayEnd.setHours(END_HOUR, 0, 0, 0);

    // If task STARTS at or after END_HOUR, or ENDS after END_HOUR, move to next day
    if (currentStartTime.getHours() >= END_HOUR || endTime > dayEnd) {
        console.log(`   ⏰ Task would end at ${endTime.toLocaleTimeString()}, moving to next day`);
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);

        // CRITICAL: Check if new day is restricted
        currentStartTime = skipRestrictedDays(currentStartTime);
        console.log(`   New Start: ${currentStartTime.toISOString()} (${currentStartTime.toDateString()})`);

        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Final safety check: Ensure we're not on a restricted day
    if ((noSunday && isSunday(currentStartTime)) || (noSaturday && isSaturday(currentStartTime))) {
        console.log('🚫 FINAL CHECK: Still on restricted day! Skipping...');
        currentStartTime = skipRestrictedDays(currentStartTime);
        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Add to results - Convert "Local" time to Real UTC for DB/Calendar
    const scheduledStart = toRealUTC(currentStartTime);
    const scheduledEnd = toRealUTC(endTime);

    console.log(`   ✅ SCHEDULED: ${currentStartTime.toDateString()} ${currentStartTime.toLocaleTimeString()} - ${endTime.toLocaleTimeString()}`);
    console.log(`   UTC: ${scheduledStart} to ${scheduledEnd}`);

    returnItems.push({
        json: {
            ...task,
            scheduled_start: scheduledStart,
            scheduled_end: scheduledEnd,
            scheduled_day: currentStartTime.toDateString() // For debugging
        }
    });

    // Set start time for the NEXT task (End Time + Break)
    currentStartTime = new Date(endTime.getTime() + (BREAK_MINUTES * 60 * 1000));

    // If break pushes us to or past END_HOUR, move to next day
    const nextDayCheck = new Date(currentStartTime);
    nextDayCheck.setHours(END_HOUR, 0, 0, 0);

    if (currentStartTime >= nextDayCheck) {
        console.log(`   ⏰ Next task would start at ${currentStartTime.toLocaleTimeString()}, moving to next day`);
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);

        // CRITICAL: Check if new day is restricted
        currentStartTime = skipRestrictedDays(currentStartTime);
        console.log(`   Next Start: ${currentStartTime.toISOString()} (${currentStartTime.toDateString()})`);
    }
}

console.log(`\n✅ SCHEDULING COMPLETE: ${returnItems.length} tasks scheduled`);
console.log(`📊 Date Range: ${returnItems[0]?.json.scheduled_day} to ${returnItems[returnItems.length - 1]?.json.scheduled_day}`);

return returnItems;
