// Format date in a beautiful, human-readable way
// Example: "Wed., November 19, afternoon"
export function formatPrettyDate(dateString: string): string {
    const date = new Date(dateString);

    // Get day of week (abbreviated with period)
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });

    // Get month and day
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const day = date.getDate();

    // Get time of day based on hour
    const hour = date.getHours();
    let timeOfDay: string;

    if (hour >= 4 && hour < 7) {
        timeOfDay = 'early morning';
    } else if (hour >= 7 && hour < 11) {
        timeOfDay = 'morning';
    } else if (hour >= 11 && hour < 13) {
        timeOfDay = 'around noon';
    } else if (hour >= 13 && hour < 17) {
        timeOfDay = 'afternoon';
    } else if (hour >= 17 && hour < 19) {
        timeOfDay = 'late afternoon';
    } else if (hour >= 19 && hour < 22) {
        timeOfDay = 'evening';
    } else if (hour >= 22 || hour < 1) {
        timeOfDay = 'night';
    } else {
        timeOfDay = 'late night';
    }

    return `${dayOfWeek}, ${month} ${day}... ${timeOfDay}`;
}
