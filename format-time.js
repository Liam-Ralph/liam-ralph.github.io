export function formatTime(startTime, endTime) {
    return (endTime - startTime).toString().padStart(5) + "ms ";
}
