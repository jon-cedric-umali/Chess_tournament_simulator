import { Player, Match, Round, MatchResult } from '../types';

// Helper to shuffle an array (kept for potential future use, but not for R1 pairings)
const shuffle = <T,>(array: T[]): T[] => {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
};

export const generateRound1Pairings = (players: Player[]): Match[] => {
    // Players are now pre-sorted based on rating (Elo) or name (unrated)
    // and assigned a 'rating' property which is their seed number (1 = best).
    const sortedPlayers = [...players].sort((a, b) => a.rating - b.rating);
    const matches: Match[] = [];
    const mid = Math.ceil(sortedPlayers.length / 2);
    const topHalf = sortedPlayers.slice(0, mid);
    const bottomHalf = sortedPlayers.slice(mid);

    for (let i = 0; i < bottomHalf.length; i++) {
        matches.push({
            id: `m_${Math.random().toString(16).slice(2)}`,
            player1: topHalf[i],
            player2: bottomHalf[i],
            result: MatchResult.PENDING,
            isBye: false,
            boardNumber: i + 1,
        });
    }

    if (topHalf.length > bottomHalf.length) {
        const byePlayer = topHalf[topHalf.length - 1];
        matches.push({
            id: `m_${Math.random().toString(16).slice(2)}`,
            player1: byePlayer,
            result: MatchResult.WHITE_WINS, // Bye is an automatic win
            isBye: true,
        });
    }

    return matches;
};

export const generateNextRoundPairings = (players: Player[], previousRounds: Round[]): Match[] => {
    // Sort by score (desc), then rating (asc) as a tie-breaker for pairing order
    const sortedPlayers = [...players].sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.rating - b.rating;
    });

    const pairedPlayerIds = new Set<number>();
    const nonByeMatches: Match[] = [];
    const byeMatches: Match[] = [];

    // Handle bye for odd number of players
    if (sortedPlayers.length % 2 !== 0) {
        let byePlayer: Player | null = null;
        // Iterate from the bottom (lowest score) to find a player who hasn't had a bye
        for (let i = sortedPlayers.length - 1; i >= 0; i--) {
            const player = sortedPlayers[i];
            if (player.byes === 0) {
                byePlayer = player;
                break;
            }
        }
        // If all eligible players have had a bye, give it to the lowest-ranked player overall.
        if (!byePlayer && sortedPlayers.length > 0) {
            byePlayer = sortedPlayers[sortedPlayers.length - 1];
        }

        if (byePlayer) {
            byeMatches.push({
                id: `m_${Math.random().toString(16).slice(2)}`,
                player1: byePlayer,
                result: MatchResult.WHITE_WINS,
                isBye: true,
            });
            pairedPlayerIds.add(byePlayer.id);
        }
    }

    const unpairedPlayers = sortedPlayers.filter(p => !pairedPlayerIds.has(p.id));
    const stillUnpaired = [...unpairedPlayers];

    let boardCounter = 1;
    while (stillUnpaired.length > 1) {
        const pA = stillUnpaired.shift()!;
        let pB: Player | null = null;
        let opponentIndex = -1;

        // Find the best opponent: the highest-ranked player they haven't played before
        for (let i = 0; i < stillUnpaired.length; i++) {
            const potentialOpponent = stillUnpaired[i];
            if (!pA.opponents.includes(potentialOpponent.id)) {
                pB = potentialOpponent;
                opponentIndex = i;
                break;
            }
        }

        // If no valid opponent found (i.e., all remaining are rematches), we must force a pairing
        // to ensure everyone plays. We'll take the highest-ranked available opponent.
        if (!pB && stillUnpaired.length > 0) {
            pB = stillUnpaired[0];
            opponentIndex = 0;
        }

        if (pB) {
            stillUnpaired.splice(opponentIndex, 1);
            
            // --- Swiss Color Assignment Logic ---
            // Simple weighted score to determine color preference. Higher score = higher preference for WHITE.
            const getColorPreferenceScore = (player: Player): number => {
                let score = 0;
                const history = player.colorHistory;
                const len = history.length;

                if (len < 1) return 0;

                // Priority 1: Avoid 3 in a row of the same color (very strong weight)
                if (len >= 2) {
                    if (history[len - 1] === 'white' && history[len - 2] === 'white') {
                        score -= 50; // Strongly needs black
                    }
                    if (history[len - 1] === 'black' && history[len - 2] === 'black') {
                        score += 50; // Strongly needs white
                    }
                }
                
                // Priority 2: Balance overall colors (strong weight)
                const whiteCount = history.filter(c => c === 'white').length;
                const blackCount = len - whiteCount;
                score += (blackCount - whiteCount) * 10;

                // Priority 3: Alternate from last game (minor weight)
                if (history[len - 1] === 'white') {
                    score -= 1;
                } else {
                    score += 1;
                }

                return score;
            };
            
            const pA_preference = getColorPreferenceScore(pA);
            const pB_preference = getColorPreferenceScore(pB);

            let whitePlayer: Player, blackPlayer: Player;

            if (pA_preference > pB_preference) {
                whitePlayer = pA;
                blackPlayer = pB;
            } else if (pB_preference > pA_preference) {
                whitePlayer = pB;
                blackPlayer = pA;
            } else {
                // Priority 4: Tie-break with seeding (rating)
                if (pA.rating < pB.rating) { // Lower rating is better seed
                    whitePlayer = pA;
                    blackPlayer = pB;
                } else {
                    whitePlayer = pB;
                    blackPlayer = pA;
                }
            }
            
            nonByeMatches.push({
                id: `m_${Math.random().toString(16).slice(2)}`,
                player1: whitePlayer, // player1 is always white
                player2: blackPlayer, // player2 is always black
                result: MatchResult.PENDING,
                isBye: false,
                boardNumber: boardCounter++,
            });
        }
    }

    return [...nonByeMatches, ...byeMatches];
};

export const generateRoundRobinPairings = (players: Player[], roundNumber: number): Match[] => {
    const sortedByRating = [...players].sort((a, b) => a.rating - b.rating);
    let effectivePlayers = sortedByRating;
    let hasBye = false;

    if (effectivePlayers.length % 2 !== 0) {
        const byeDummy: Player = { 
            id: -1, name: "BYE", score: 0, opponents: [], byes: 0, colorHistory: [], 
            matchHistory: [], sonnebornBerger: 0, buchholz: 0, buchholzCut1: 0, 
            wins: 0, winsWithBlack: 0, rating: 9999, elo: 0,
        };
        effectivePlayers.push(byeDummy);
        hasBye = true;
    }

    const playerCount = effectivePlayers.length;
    
    const fixedPlayer = effectivePlayers[0];
    let rotatingPlayers = effectivePlayers.slice(1);

    // Rotate for the current round
    for (let i = 0; i < roundNumber - 1; i++) {
        const lastPlayer = rotatingPlayers.pop();
        if (lastPlayer) {
            rotatingPlayers.unshift(lastPlayer);
        }
    }

    const pairingsThisRound = [fixedPlayer, ...rotatingPlayers];
    const matches: Match[] = [];
    let boardCounter = 1;

    for (let i = 0; i < playerCount / 2; i++) {
        const player1 = pairingsThisRound[i];
        const player2 = pairingsThisRound[playerCount - 1 - i];

        if (hasBye && (player1.id === -1 || player2.id === -1)) {
            const realPlayer = player1.id === -1 ? player2 : player1;
            if (realPlayer.id !== -1) {
                matches.push({
                    id: `m_${Math.random().toString(16).slice(2)}`,
                    player1: realPlayer,
                    result: MatchResult.WHITE_WINS,
                    isBye: true,
                });
            }
        } else {
            // In round robin, player1 (from the first half of the list) can be white
            // A more complex algorithm would alternate colors perfectly.
            matches.push({
                id: `m_${Math.random().toString(16).slice(2)}`,
                player1,
                player2,
                result: MatchResult.PENDING,
                isBye: false,
                boardNumber: boardCounter++,
            });
        }
    }

    return matches;
};


export const generateTeamBattleRounds = (allPlayers: Player[], teamAName: string, teamBName: string): Round[] => {
    const teamA = allPlayers.filter(p => p.teamName === teamAName);
    const teamB = allPlayers.filter(p => p.teamName === teamBName);

    if (teamA.length === 0 || teamB.length === 0) return [];

    const maxSize = Math.max(teamA.length, teamB.length);
    
    const dummyPlayer: Player = { 
        id: -1, name: "DUMMY_BYE", score: 0, opponents: [], byes: 0, colorHistory: [], 
        matchHistory: [], sonnebornBerger: 0, buchholz: 0, buchholzCut1: 0, 
        wins: 0, winsWithBlack: 0, rating: 9999, elo: 0,
    };

    let paddedA = [...teamA];
    let paddedB = [...teamB];

    // Pad the smaller team with dummy players to make them equal size
    while (paddedA.length < maxSize) {
        paddedA.push(dummyPlayer);
    }
    while (paddedB.length < maxSize) {
        paddedB.push(dummyPlayer);
    }

    const rounds: Round[] = [];
    for (let r = 0; r < maxSize; r++) {
        const roundMatches: Match[] = [];
        let boardCounter = 1;
        for (let i = 0; i < maxSize; i++) {
            const playerA = paddedA[i];
            const playerB = paddedB[(i + r) % maxSize];

            // Only create matches between real players
            if (playerA.id !== -1 && playerB.id !== -1) {
                // Alternate white/black based on round and position to balance colors
                const isPlayerAWhite = (i % 2) === (r % 2);

                roundMatches.push({
                    id: `m_${Math.random().toString(16).slice(2)}`,
                    player1: isPlayerAWhite ? playerA : playerB,
                    player2: isPlayerAWhite ? playerB : playerA,
                    result: MatchResult.PENDING,
                    isBye: false,
                    boardNumber: boardCounter++,
                });
            }
        }
        
        // Only add rounds that actually have pairings
        if(roundMatches.length > 0) {
            rounds.push({ roundNumber: r + 1, matches: roundMatches });
        }
    }

    // Renumber rounds sequentially at the end
    return rounds.map((round, index) => ({
        ...round,
        roundNumber: index + 1,
    }));
};


export const calculateAllTieBreaks = (players: Player[], rounds: Round[]): Player[] => {
    const playersMap = new Map(players.map(p => [p.id, p]));

    return players.map(player => {
        // Sonneborn-Berger
        let sonnebornBerger = 0;
        player.matchHistory.forEach(match => {
            const opponent = playersMap.get(match.opponentId);
            if (!opponent) return;
            if (match.result === 'win') sonnebornBerger += opponent.score;
            if (match.result === 'draw') sonnebornBerger += opponent.score / 2;
        });

        // Buchholz
        const opponentScores = player.opponents.map(oppId => playersMap.get(oppId)?.score ?? 0);
        const buchholz = opponentScores.reduce((sum, score) => sum + score, 0);

        // Buchholz Cut 1
        let buchholzCut1 = 0;
        if (opponentScores.length >= 2) {
            const sortedScores = [...opponentScores].sort((a, b) => a - b);
            sortedScores.shift(); // remove lowest
            buchholzCut1 = sortedScores.reduce((sum, score) => sum + score, 0);
        } else {
            buchholzCut1 = buchholz; // No cut for 1 or fewer opponents
        }

        // Wins & Wins with Black
        const wins = player.matchHistory.filter(m => m.result === 'win').length;
        const winsWithBlack = player.matchHistory.filter(m => m.result === 'win' && m.color === 'black').length;

        return { 
            ...player, 
            sonnebornBerger, 
            buchholz, 
            buchholzCut1, 
            wins, 
            winsWithBlack 
        };
    });
};