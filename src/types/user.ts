// Layer: Shared Types — User Entity

export interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    createdAt?: Date | string;
}

export interface UserProgress {
    points: number;
    level: number;
    pointsInLevel: number;
    pointsToNextLevel: number;
    currentLevelMinPoints: number;
    nextLevelPoints: number;
    completedTasks: number;
}
