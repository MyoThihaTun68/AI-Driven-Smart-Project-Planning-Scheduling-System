// Group activity data by user and hour
const items = $input.all();
const userHourMap = new Map();

// Aggregate data by user and hour
items.forEach(item => {
    const userId = item.json.user_id;
    const hour = item.json.hour_of_day;
    const key = `${userId}_${hour}`;

    if (!userHourMap.has(key)) {
        userHourMap.set(key, {
            user_id: userId,
            hour_of_day: hour,
            energy_levels: [],
            activity_count: 0
        });
    }

    const entry = userHourMap.get(key);
    if (item.json.energy_level !== null && item.json.energy_level !== undefined) {
        entry.energy_levels.push(item.json.energy_level);
    }
    entry.activity_count++;
});

// Calculate averages and group by user
const userMap = new Map();

for (const [key, data] of userHourMap) {
    const userId = data.user_id;
    const avgEnergy = data.energy_levels.length > 0
        ? data.energy_levels.reduce((sum, val) => sum + val, 0) / data.energy_levels.length
        : 0;

    if (!userMap.has(userId)) {
        userMap.set(userId, []);
    }

    userMap.get(userId).push({
        hour_of_day: data.hour_of_day,
        avg_energy: avgEnergy,
        activity_count: data.activity_count
    });
}

// Analyze patterns for each user
const results = [];

for (const [userId, activities] of userMap) {
    // Sort by hour
    activities.sort((a, b) => a.hour_of_day - b.hour_of_day);

    // Calculate total activities
    const totalActivities = activities.reduce((sum, a) => sum + a.activity_count, 0);
    const confidence = Math.min(totalActivities / 50, 1);

    // Handle small datasets (less than 3 hours of data)
    if (activities.length < 3) {
        // Find the single highest and lowest energy hours
        const sortedByEnergy = [...activities].sort((a, b) => b.avg_energy - a.avg_energy);

        if (sortedByEnergy.length > 0 && sortedByEnergy[0].avg_energy > 0) {
            const peak = sortedByEnergy[0];
            results.push({
                json: {
                    user_id: userId,
                    pattern_type: 'peak_energy',
                    hour_start: peak.hour_of_day,
                    hour_end: peak.hour_of_day,
                    confidence_score: (confidence * 0.5).toFixed(2), // Lower confidence for limited data
                    insights: `Early data suggests peak energy around ${peak.hour_of_day}:00. Keep logging to refine this pattern.`
                }
            });
        }

        if (sortedByEnergy.length > 1 && sortedByEnergy[sortedByEnergy.length - 1].avg_energy > 0) {
            const low = sortedByEnergy[sortedByEnergy.length - 1];
            results.push({
                json: {
                    user_id: userId,
                    pattern_type: 'low_energy',
                    hour_start: low.hour_of_day,
                    hour_end: low.hour_of_day,
                    confidence_score: (confidence * 0.5).toFixed(2),
                    insights: `Early data suggests lower energy around ${low.hour_of_day}:00. Keep logging to refine this pattern.`
                }
            });
        }

        continue;
    }

    // Find peak energy hours (top 3 consecutive hours with highest avg energy)
    let peakStart = -1;
    let peakEnd = -1;
    let maxAvgEnergy = 0;

    for (let i = 0; i < activities.length - 2; i++) {
        const threeHourAvg = (activities[i].avg_energy + activities[i + 1].avg_energy + activities[i + 2].avg_energy) / 3;
        if (threeHourAvg > maxAvgEnergy) {
            maxAvgEnergy = threeHourAvg;
            peakStart = activities[i].hour_of_day;
            peakEnd = activities[i + 2].hour_of_day;
        }
    }

    // Find low energy hours
    let lowStart = -1;
    let lowEnd = -1;
    let minAvgEnergy = 999;

    for (let i = 0; i < activities.length - 2; i++) {
        const threeHourAvg = (activities[i].avg_energy + activities[i + 1].avg_energy + activities[i + 2].avg_energy) / 3;
        if (threeHourAvg < minAvgEnergy && threeHourAvg > 0) {
            minAvgEnergy = threeHourAvg;
            lowStart = activities[i].hour_of_day;
            lowEnd = activities[i + 2].hour_of_day;
        }
    }

    // Generate insights
    const peakInsight = peakStart >= 0
        ? `Your peak energy is ${peakStart}:00-${peakEnd}:00. Schedule important tasks during this window.`
        : null;
    const lowInsight = lowStart >= 0
        ? `Energy dips ${lowStart}:00-${lowEnd}:00. Perfect time for breaks or light tasks.`
        : null;

    if (peakStart >= 0) {
        results.push({
            json: {
                user_id: userId,
                pattern_type: 'peak_energy',
                hour_start: peakStart,
                hour_end: peakEnd,
                confidence_score: confidence.toFixed(2),
                insights: peakInsight
            }
        });
    }

    if (lowStart >= 0) {
        results.push({
            json: {
                user_id: userId,
                pattern_type: 'low_energy',
                hour_start: lowStart,
                hour_end: lowEnd,
                confidence_score: confidence.toFixed(2),
                insights: lowInsight
            }
        });
    }
}

// If no results, return a message
if (results.length === 0) {
    return [{
        json: {
            message: 'Not enough data to detect patterns. Keep logging activities!'
        }
    }];
}

return results;
