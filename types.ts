
export enum TournamentType {
    RATED = 'Rated',
    UNRATED = 'Unrated',
}

export interface Player {
    id: number;
    name: string;
    elo?: number; // Elo rating for rated tournaments
    rating: number; // Seeding rank for pairings
    score: number;
    opponents: number[];
    byes: number;
    colorHistory: ('white' | 'black')[];
    matchHistory: { 
        opponentId: number; // -1 for a bye
        result: 'win' | 'loss' | 'draw';
        color: 'white' | 'black' | 'none';
        round: number;
    }[];
    teamName?: string; // For Team Battle mode

    // Tiebreak scores
    sonnebornBerger: number;
    buchholz: number;
    buchholzCut1: number;
    wins: number;
    winsWithBlack: number;
}

export interface Match {
    id: string; // Unique ID for each match
    player1: Player;
    player2?: Player;
    result: MatchResult;
    isBye: boolean;
    boardNumber?: number;
}

export interface Round {
    roundNumber: number;
    matches: Match[];
}

export enum MatchResult {
    PENDING = 'PENDING',
    WHITE_WINS = 'WHITE_WINS',
    BLACK_WINS = 'BLACK_WINS',
    DRAW = 'DRAW',
}

export enum TournamentStatus {
    SETUP = 'SETUP',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
}

export enum TournamentSystem {
    SWISS = 'Swiss',
    ROUND_ROBIN = 'Round Robin',
    TEAM_BATTLE = 'Team Battle',
}