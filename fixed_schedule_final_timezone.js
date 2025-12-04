// Get all tasks at once
const items = $input.all();
const returnItems = [];

// Get webhook data for project dates
const webhookData = $('Webhook - Project Submission').first().json;
const projectStartDate = webhookData.body?.start_date || webhookData.start_date;
const projectEndDate = webhookData.body?.end_date || webhookData.end_date;

// Get user rules
const userRules = $('Supabase - Get User Rules').all().map(item => item.json.description.toLowerCase());
console.log('User Rules:', userRules);

// Parse rules for scheduling constraints
const noSunday = userRules.some(rule => rule.includes('sunday') && rule.includes('no task'));
const noSaturday = userRules.some(rule => rule.includes('saturday') && rule.includes('no task'));
const noAfter8PM = userRules.some(rule => rule.includes('8pm') && rule.includes('no task'));
const noAfter8PMHour = 20; // 8 PM in 24-hour format

// --- Configuration ---
const START_HOUR = 9;  // 9 AM
// Default to 6 PM (18) to fit more tasks
const END_HOUR = noAfter8PM ? noAfter8PMHour : 18;
const BREAK_MINUTES = 15;
const DEFAULT_DURATION = 45;
const TIMEZONE_OFFSET_HOURS = 6.5; // Myanmar is UTC+6:30
// ---------------------

console.log('Scheduling Config:', { START_HOUR, END_HOUR, noSunday, noSaturday, noAfter8PM });

// Helper function to check if a date is Sunday
function isSunday(date) {
    return date.getDay() === 0;
}

// Helper function to check if a date is Saturday
function isSaturday(date) {
    return date.getDay() === 6;
}

// Helper function to skip restricted days based on user rules
function skipRestrictedDays(date) {
    let skipped = true;
    while (skipped) {
        skipped = false;
        // Check Sunday rule
        if (noSunday && isSunday(date)) {
            console.log('Skipping Sunday (Rule Applied):', date.toISOString());
            date.setDate(date.getDate() + 1);
            skipped = true;
        }
        // Check Saturday rule
        else if (noSaturday && isSaturday(date)) {
            console.log('Skipping Saturday (Rule Applied):', date.toISOString());
            date.setDate(date.getDate() + 1);
            skipped = true;
        }
    }
    return date;
}

// Helper to convert "Local" time (stored as UTC) to actual UTC timestamp
function toRealUTC(date) {
    const realDate = new Date(date);
    realDate.setMinutes(realDate.getMinutes() - (TIMEZONE_OFFSET_HOURS * 60));
    return realDate.toISOString();
}

// Initialize start time (Treating this Date object as "Local Time Container")
let currentStartTime = new Date();
if (projectStartDate) {
    currentStartTime = new Date(projectStartDate);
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
    currentStartTime.setDate(currentStartTime.getDate() + 1);
    currentStartTime.setHours(START_HOUR, 0, 0, 0);
}

// Skip restricted days initially
currentStartTime = skipRestrictedDays(currentStartTime);

// Schedule tasks
for (let i = 0; i < items.length; i++) {
    const task = items[i].json;
    const durationMinutes = parseInt(task.estimated_duration) || DEFAULT_DURATION;

    // Calculate End Time
    let endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));

    // Check if task START or END goes past END_HOUR
    const dayEnd = new Date(currentStartTime);
    dayEnd.setHours(END_HOUR, 0, 0, 0);

    // If task STARTS at or after END_HOUR, or ENDS after END_HOUR, move to next day
    if (currentStartTime.getHours() >= END_HOUR || endTime > dayEnd) {
        console.log(`Task would end at ${endTime.toLocaleTimeString()}, moving to next day`);
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);

        currentStartTime = skipRestrictedDays(currentStartTime);

        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Double-check: If we landed on a restricted day (e.g. via date math), skip it
    // This handles cases where we might have incremented into a restricted day
    if ((noSunday && isSunday(currentStartTime)) || (noSaturday && isSaturday(currentStartTime))) {
        currentStartTime = skipRestrictedDays(currentStartTime);
        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Add to results - Convert "Local" time to Real UTC for DB/Calendar
    returnItems.push({
        json: {
            ...task,
            scheduled_start: toRealUTC(currentStartTime),
            scheduled_end: toRealUTC(endTime)
        }
    });

    // Set start time for the NEXT task (End Time + Break)
    currentStartTime = new Date(endTime.getTime() + (BREAK_MINUTES * 60 * 1000));

    // If break pushes us to or past END_HOUR, move to next day
    const nextDayCheck = new Date(currentStartTime);
    nextDayCheck.setHours(END_HOUR, 0, 0, 0);

    if (currentStartTime >= nextDayCheck) {
        console.log(`Next task would start at ${currentStartTime.toLocaleTimeString()}, moving to next day`);
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);
        currentStartTime = skipRestrictedDays(currentStartTime);
    }
}

return returnItems;
