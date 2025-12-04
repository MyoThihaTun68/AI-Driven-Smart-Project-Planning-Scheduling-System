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
const noAfter8PM = userRules.some(rule => rule.includes('8pm') && rule.includes('no task'));
const noAfter8PMHour = 20; // 8 PM in 24-hour format

// --- Configuration ---
const START_HOUR = 9;  // 9 AM
const END_HOUR = noAfter8PM ? noAfter8PMHour : 17;   // 8 PM if rule exists, otherwise 5 PM
const BREAK_MINUTES = 15;
const DEFAULT_DURATION = 45;
const TIMEZONE_OFFSET = 6.5 * 60; // Myanmar is UTC+6:30 (in minutes)
// ---------------------

console.log('Scheduling Config:', { START_HOUR, END_HOUR, noSunday, noAfter8PM, TIMEZONE_OFFSET });

// Helper function to check if a date is a weekend
function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday = 0, Saturday = 6
}

// Helper function to check if a date is Sunday
function isSunday(date) {
    return date.getDay() === 0;
}

// Helper function to skip to next working day
function skipToNextWorkingDay(date) {
    while (isWeekend(date)) {
        date.setDate(date.getDate() + 1);
    }
    return date;
}

// Helper function to skip Sunday if user has that rule
function skipSundayIfNeeded(date) {
    if (noSunday) {
        while (isSunday(date)) {
            console.log('Skipping Sunday:', date.toISOString());
            date.setDate(date.getDate() + 1);
        }
    }
    return date;
}

// Helper function to format date for Myanmar timezone (UTC+6:30)
function toMyanmarTime(date) {
    // Create a new date object to avoid mutation
    const myanmarDate = new Date(date);
    // Add 6.5 hours to convert from UTC to Myanmar time
    myanmarDate.setMinutes(myanmarDate.getMinutes() + TIMEZONE_OFFSET);
    return myanmarDate;
}

// Initialize start time in Myanmar timezone
let currentStartTime = new Date();
if (projectStartDate) {
    currentStartTime = new Date(projectStartDate);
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

// Skip to next working day if starting on weekend
currentStartTime = skipToNextWorkingDay(currentStartTime);
currentStartTime = skipSundayIfNeeded(currentStartTime);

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

        currentStartTime = skipToNextWorkingDay(currentStartTime);
        currentStartTime = skipSundayIfNeeded(currentStartTime);

        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Double-check: If we're on Sunday, skip to Monday
    if (noSunday && isSunday(currentStartTime)) {
        console.log('Found Sunday during scheduling, skipping to Monday');
        currentStartTime.setDate(currentStartTime.getDate() + 1);
        currentStartTime.setHours(START_HOUR, 0, 0, 0);
        endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
    }

    // Convert to Myanmar timezone for display
    const myanmarStart = toMyanmarTime(currentStartTime);
    const myanmarEnd = toMyanmarTime(endTime);

    console.log(`Task ${i + 1}: ${task.title} scheduled for ${myanmarStart.toISOString()} - ${myanmarEnd.toISOString()} (Myanmar Time: ${myanmarStart.toLocaleTimeString()} - ${myanmarEnd.toLocaleTimeString()})`);

    // Add to results - keep in LOCAL Myanmar time, not UTC
    // This way Google Calendar will display the correct time
    returnItems.push({
        json: {
            ...task,
            scheduled_start: currentStartTime.toISOString(),
            scheduled_end: endTime.toISOString()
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
        currentStartTime = skipToNextWorkingDay(currentStartTime);
        currentStartTime = skipSundayIfNeeded(currentStartTime);
    }
}

console.log(`Scheduled ${returnItems.length} tasks in Myanmar timezone (UTC+6:30)`);
return returnItems;
