// Build a stable conversation id for two users
export const convoId = (a, b) => [a, b].sort().join(':');
