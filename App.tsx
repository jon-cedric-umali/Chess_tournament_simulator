
import React, { useState, useMemo, useEffect } from 'react';
import { Player, TournamentStatus, Round, MatchResult, TournamentSystem, TournamentType } from './types';
import { generateRound1Pairings, generateNextRoundPairings, generateRoundRobinPairings, calculateAllTieBreaks, generateTeamBattleRounds } from './services/tournamentLogic';
import PlayerSetup from './components/PlayerSetup';
import TournamentView from './components/TournamentView';
import Header from './components/Header';
import PlayerHistoryModal from './components/PlayerHistoryModal';
import FinalResultsModal from './components/FinalResultsModal';

const App: React.FC = () => {
    const [playerPool, setPlayerPool] = useState<Player[]>([]); // All saved players
    const [players, setPlayers] = useState<Player[]>([]); // Players in the current tournament
    const [rounds, setRounds] = useState<Round[]>([]);
    const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(0);
    const [tournamentStatus, setTournamentStatus] = useState<TournamentStatus>(TournamentStatus.SETUP);
    const [tournamentSystem, setTournamentSystem] = useState<TournamentSystem>(TournamentSystem.SWISS);
    const [tournamentType, setTournamentType] = useState<TournamentType>(TournamentType.UNRATED);
    const [totalRounds, setTotalRounds] = useState<number>(3);

    // New state for tournament details and report
    const [tournamentTitle, setTournamentTitle] = useState<string>('My Chess Tournament');
    const [timeControl, setTimeControl] = useState<string>('5+0 Blitz');
    const [tournamentDate, setTournamentDate] = useState<Date | null>(null);
    const [hasRegistrationFee, setHasRegistrationFee] = useState<boolean>(false);
    const [registrationFee, setRegistrationFee] = useState<number>(10);

    // State for Team Battle
    const [teamAName, setTeamAName] = useState<string>('Team Red');
    const [teamBName, setTeamBName] = useState<string>('Team Blue');
    
    // New state for UI interactions
    const [viewedRoundIndex, setViewedRoundIndex] = useState<number>(0);
    const [selectedPlayerForHistory, setSelectedPlayerForHistory] = useState<Player | null>(null);
    const [isFinalResultsModalOpen, setFinalResultsModalOpen] = useState<boolean>(false);

    // Load player pool from localStorage on initial render
    useEffect(() => {
        try {
            const savedPlayerPool = localStorage.getItem('chessTournamentPlayerPool');
            if (savedPlayerPool) {
                const loadedPool: Player[] = JSON.parse(savedPlayerPool);
                // Ensure the loaded pool is sorted alphabetically and case-insensitively
                loadedPool.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
                setPlayerPool(loadedPool);
            }
        } catch (error) {
            console.error("Failed to load player pool from localStorage", error);
        }
    }, []);

    // Save player pool to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem('chessTournamentPlayerPool', JSON.stringify(playerPool));
        } catch (error) {
            console.error("Failed to save player pool to localStorage", error);
        }
    }, [playerPool]);

    // Clear tournament roster when switching systems to prevent state conflicts
    useEffect(() => {
        setPlayers([]);
    }, [tournamentSystem]);


    useEffect(() => {
        if (tournamentSystem === TournamentSystem.ROUND_ROBIN) {
            const individualPlayers = players.filter(p => !p.teamName);
            const n = individualPlayers.length;
            if (n >= 2) {
                const roundsCount = n % 2 === 0 ? n - 1 : n;
                setTotalRounds(roundsCount);
            } else {
                setTotalRounds(1); 
            }
        }
    }, [players.length, tournamentSystem]);

    const addPlayerToPool = (name: string, elo?: number) => {
        if (name && !playerPool.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            const newPlayer: Player = {
                id: Date.now(),
                name,
                elo,
                // These fields are tournament-specific and will be populated at tournament start
                rating: 0,
                score: 0,
                opponents: [],
                byes: 0,
                colorHistory: [],
                matchHistory: [],
                sonnebornBerger: 0,
                buchholz: 0,
                buchholzCut1: 0,
                wins: 0,
                winsWithBlack: 0,
            };
            // Sort case-insensitively
            setPlayerPool(prevPool => [...prevPool, newPlayer].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })));
        } else if (playerPool.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            alert(`A player named "${name}" already exists in the pool.`);
        }
    };

    const deletePlayerFromPool = (id: number) => {
        // Removed window.confirm to ensure functionality in all environments
        setPlayerPool(prevPool => prevPool.filter(p => p.id !== id));
        // Also remove them from the current tournament if they are in it
        setPlayers(prevRoster => prevRoster.filter(p => p.id !== id));
    };

    const addPlayerToTournament = (player: Player) => {
        if (players.some(p => p.id === player.id)) return; // Already in tournament
        setPlayers(prevRoster => [...prevRoster, player].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })));
    };

    const removePlayerFromTournament = (id: number) => {
        setPlayers(prevRoster => prevRoster.filter(p => p.id !== id));
    };

    const handleDistributeTeams = () => {
        if (players.length % 2 !== 0 || players.length < 2) {
            alert("You need an even number of players (at least 2) to auto-distribute them into teams.");
            return;
        }
        const shuffled = [...players].sort(() => 0.5 - Math.random());
        const midPoint = shuffled.length / 2;
        
        const updatedPlayers = players.map(p => {
            const indexInShuffled = shuffled.findIndex(sp => sp.id === p.id);
            if (indexInShuffled < midPoint) {
                return { ...p, teamName: teamAName };
            } else {
                return { ...p, teamName: teamBName };
            }
        });
    
        setPlayers(updatedPlayers.sort((a, b) => a.name.localeCompare(b.name)));
    };

    const handleSetPlayerTeam = (playerId: number, teamName: string | undefined) => {
        setPlayers(prevPlayers => prevPlayers.map(p =>
            p.id === playerId ? { ...p, teamName } : p
        ));
    };

    const startTournament = () => {
        if (tournamentSystem !== TournamentSystem.TEAM_BATTLE && players.length < 2) {
             alert("You need at least 2 players to start a tournament.");
             return;
        }

        if (tournamentSystem === TournamentSystem.TEAM_BATTLE) {
            const teamAPlayers = players.filter(p => p.teamName === teamAName);
            const teamBPlayers = players.filter(p => p.teamName === teamBName);
            const allAssigned = players.every(p => p.teamName);

            if (!allAssigned) {
                alert("All players must be assigned to a team before starting.");
                return;
            }
            if (teamAPlayers.length === 0 || teamBPlayers.length === 0) {
                alert("Both teams must have at least one player to start a Team Battle.");
                return;
            }
            if (teamAPlayers.length !== teamBPlayers.length) {
                alert("Teams must have the same number of players to start a Team Battle.");
                return;
            }
        }

        let initialPlayers = [...players];
        if (tournamentSystem !== TournamentSystem.TEAM_BATTLE) {
            if (tournamentType === TournamentType.RATED) {
                initialPlayers.sort((a, b) => (b.elo ?? 0) - (a.elo ?? 0));
            } else {
                initialPlayers.sort((a, b) => a.name.localeCompare(b.name));
            }
        }
        
        const seededPlayers = initialPlayers.map((p, index) => ({
            ...p,
            rating: index + 1,
            // Reset tournament-specific stats
            score: 0,
            opponents: [],
            byes: 0,
            colorHistory: [],
            matchHistory: [],
            sonnebornBerger: 0,
            buchholz: 0,
            buchholzCut1: 0,
            wins: 0,
            winsWithBlack: 0,
        }));
        setPlayers(seededPlayers);

        if (tournamentSystem === TournamentSystem.SWISS) {
            const firstRound = { roundNumber: 1, matches: generateRound1Pairings(seededPlayers) };
            setRounds([firstRound]);
        } else if (tournamentSystem === TournamentSystem.ROUND_ROBIN) {
            const firstRound = { roundNumber: 1, matches: generateRoundRobinPairings(seededPlayers, 1) };
            setRounds([firstRound]);
        } else if (tournamentSystem === TournamentSystem.TEAM_BATTLE) {
            const teamRounds = generateTeamBattleRounds(seededPlayers, teamAName, teamBName);
            setRounds(teamRounds);
            setTotalRounds(teamRounds.length);
        }
        
        setCurrentRoundIndex(0);
        setViewedRoundIndex(0);
        setTournamentDate(new Date());
        setTournamentStatus(TournamentStatus.IN_PROGRESS);
    };

    const handleSetResult = (roundIndex: number, matchIndex: number, result: MatchResult) => {
        // Use a more robust, immutable update pattern to ensure React detects changes.
        const newRounds = rounds.map((round, rIndex) => {
            if (rIndex !== roundIndex) {
                return round;
            }
            return {
                ...round,
                matches: round.matches.map((match, mIndex) => {
                    if (mIndex !== matchIndex) {
                        return match;
                    }
                    return { ...match, result };
                }),
            };
        });

        if (JSON.stringify(rounds) === JSON.stringify(newRounds)) return; // No actual change

        setRounds(newRounds);

        // Recalculate all scores and tie-breaks to ensure consistency
        let updatedPlayers = players.map(p => ({ 
            ...p, 
            score: 0, 
            opponents: [], 
            byes: 0, 
            colorHistory: [],
            matchHistory: [],
            sonnebornBerger: 0,
            buchholz: 0,
            buchholzCut1: 0,
            wins: 0,
            winsWithBlack: 0,
        }));
        
        const playerMap = new Map(updatedPlayers.map(p => [p.id, p]));

        for (const round of newRounds) {
            for (const m of round.matches) {
                const player1 = playerMap.get(m.player1.id);
                const player2 = m.player2 ? playerMap.get(m.player2.id) : undefined;
                
                if (m.isBye) {
                     if(player1) {
                         player1.score += 1;
                         player1.byes += 1;
                         player1.matchHistory.push({ opponentId: -1, result: 'win', color: 'none', round: round.roundNumber });
                     }
                     continue;
                }

                if (player1 && player2) {
                    player1.opponents.push(player2.id);
                    player2.opponents.push(player1.id);
                    player1.colorHistory.push('white');
                    player2.colorHistory.push('black');

                    if (m.result === MatchResult.WHITE_WINS) {
                        player1.score += 1;
                        player1.matchHistory.push({ opponentId: player2.id, result: 'win', color: 'white', round: round.roundNumber });
                        player2.matchHistory.push({ opponentId: player1.id, result: 'loss', color: 'black', round: round.roundNumber });
                    } else if (m.result === MatchResult.BLACK_WINS) {
                        player2.score += 1;
                        player1.matchHistory.push({ opponentId: player2.id, result: 'loss', color: 'white', round: round.roundNumber });
                        player2.matchHistory.push({ opponentId: player1.id, result: 'win', color: 'black', round: round.roundNumber });
                    } else if (m.result === MatchResult.DRAW) {
                        player1.score += 0.5;
                        player2.score += 0.5;
                        player1.matchHistory.push({ opponentId: player2.id, result: 'draw', color: 'white', round: round.roundNumber });
                        player2.matchHistory.push({ opponentId: player1.id, result: 'draw', color: 'black', round: round.roundNumber });
                    }
                }
            }
        }
        
        updatedPlayers = Array.from(playerMap.values());
        updatedPlayers = calculateAllTieBreaks(updatedPlayers, newRounds);
        setPlayers(updatedPlayers);
    };

    const teamScores = useMemo(() => {
        if (tournamentSystem !== TournamentSystem.TEAM_BATTLE) return null;
        const scores: { [key: string]: number } = { [teamAName]: 0, [teamBName]: 0 };
        players.forEach(p => {
            if (p.teamName) {
                scores[p.teamName] = (scores[p.teamName] || 0) + p.score;
            }
        });
        return scores;
    }, [players, tournamentSystem, teamAName, teamBName]);
    
    const sortedPlayers = useMemo(() => {
        // Before any results are entered in a rated tournament, the standings should reflect the initial seeding by Elo.
        const isFirstRoundAndPending = 
            tournamentType === TournamentType.RATED &&
            currentRoundIndex === 0 &&
            (rounds[0]?.matches.every(m => m.result === MatchResult.PENDING) ?? true);

        if (isFirstRoundAndPending) {
             return [...players].sort((a, b) => (b.elo ?? 0) - (a.elo ?? 0));
        }
        
        return [...players].sort((a, b) => {
            // 1. Score
            if (b.score !== a.score) return b.score - a.score;
            
            // 2. Direct Encounter
            const matchA = a.matchHistory.find(m => m.opponentId === b.id);
            if (matchA) {
                if (matchA.result === 'win') return -1;
                if (matchA.result === 'loss') return 1;
            }
            
            // 3. Number of Victories
            if (b.wins !== a.wins) return b.wins - a.wins;

            // 4. Buchholz
            if (b.buchholz !== a.buchholz) return b.buchholz - a.buchholz;

            // 5. Buchholz Cut 1
            if (b.buchholzCut1 !== a.buchholzCut1) return b.buchholzCut1 - a.buchholzCut1;

            // 6. Sonneborn-Berger
            if (b.sonnebornBerger !== a.sonnebornBerger) return b.sonnebornBerger - a.sonnebornBerger;
            
            // 7. Wins with Black
            if (b.winsWithBlack !== a.winsWithBlack) return b.winsWithBlack - a.winsWithBlack;
            
            // 8. Fallback for rated: Elo
            if (tournamentType === TournamentType.RATED) {
                if ((b.elo ?? 0) !== (a.elo ?? 0)) return (b.elo ?? 0) - (a.elo ?? 0);
            }

            // 9. Final fallback: name
            return a.name.localeCompare(b.name);
        });
    }, [players, rounds, currentRoundIndex, tournamentType]);

    const currentRound = useMemo(() => {
        return rounds[currentRoundIndex];
    }, [rounds, currentRoundIndex]);
    
    const isCurrentRoundComplete = useMemo(() => {
        if (!currentRound) return false;
        return currentRound.matches.every(match => match.result !== MatchResult.PENDING || match.isBye);
    }, [currentRound]);

    const advanceToNextRound = () => {
        if (!isCurrentRoundComplete || !currentRound) return;

        const isLastRound = currentRoundIndex >= totalRounds - 1;

        if (isLastRound) {
            setTournamentStatus(TournamentStatus.COMPLETED);
            return;
        }

        // This block handles systems that generate rounds one-by-one
        if (tournamentSystem === TournamentSystem.SWISS || tournamentSystem === TournamentSystem.ROUND_ROBIN) {
            const nextRoundNumber = rounds.length + 1;
            const nextRoundPairings = tournamentSystem === TournamentSystem.SWISS
                ? generateNextRoundPairings(players, rounds)
                : generateRoundRobinPairings(players, nextRoundNumber);
            setRounds(prevRounds => [...prevRounds, { roundNumber: nextRoundNumber, matches: nextRoundPairings }]);
        }
    
        // For ALL systems, we advance the active round index
        const nextRoundIdx = currentRoundIndex + 1;
        setCurrentRoundIndex(nextRoundIdx);
        setViewedRoundIndex(nextRoundIdx);
    };
    
    const resetTournament = () => {
      setPlayers([]); // Clear the tournament roster, but not the player pool
      setRounds([]);
      setCurrentRoundIndex(0);
      setViewedRoundIndex(0);
      setTournamentStatus(TournamentStatus.SETUP);
      setTournamentTitle('My Chess Tournament');
      setTimeControl('5+0 Blitz');
      setTournamentDate(null);
      setTeamAName('Team Red');
      setTeamBName('Team Blue');
      setTotalRounds(3);
      setHasRegistrationFee(false);
      setRegistrationFee(10);
    }
    
    return (
        <div className="min-h-screen bg-lichess-bg text-lichess-text-primary font-sans">
            <Header />
            <main className="container mx-auto p-4 md:p-8 max-w-7xl">
                {tournamentStatus === TournamentStatus.SETUP && (
                    <PlayerSetup
                        players={players}
                        playerPool={playerPool}
                        onAddPlayerToPool={addPlayerToPool}
                        onDeletePlayerFromPool={deletePlayerFromPool}
                        onAddPlayerToTournament={addPlayerToTournament}
                        onRemovePlayerFromTournament={removePlayerFromTournament}
                        onStartTournament={startTournament}
                        totalRounds={totalRounds}
                        setTotalRounds={setTotalRounds}
                        tournamentSystem={tournamentSystem}
                        setTournamentSystem={setTournamentSystem}
                        tournamentType={tournamentType}
                        setTournamentType={setTournamentType}
                        tournamentTitle={tournamentTitle}
                        setTournamentTitle={setTournamentTitle}
                        timeControl={timeControl}
                        setTimeControl={setTimeControl}
                        teamAName={teamAName}
                        setTeamAName={setTeamAName}
                        teamBName={teamBName}
                        setTeamBName={setTeamBName}
                        hasRegistrationFee={hasRegistrationFee}
                        setHasRegistrationFee={setHasRegistrationFee}
                        registrationFee={registrationFee}
                        setRegistrationFee={setRegistrationFee}
                        onDistributeTeams={handleDistributeTeams}
                        onSetPlayerTeam={handleSetPlayerTeam}
                    />
                )}
                {(tournamentStatus === TournamentStatus.IN_PROGRESS || tournamentStatus === TournamentStatus.COMPLETED) && (
                    <TournamentView
                        players={sortedPlayers}
                        rounds={rounds}
                        currentRoundIndex={currentRoundIndex}
                        onSetResult={handleSetResult}
                        onNextRound={advanceToNextRound}
                        isCurrentRoundComplete={isCurrentRoundComplete}
                        tournamentStatus={tournamentStatus}
                        tournamentSystem={tournamentSystem}
                        tournamentType={tournamentType}
                        onStartNew={resetTournament}
                        totalRounds={totalRounds}
                        teamScores={teamScores}
                        teamAName={teamAName}
                        teamBName={teamBName}
                        viewedRoundIndex={viewedRoundIndex}
                        setViewedRoundIndex={setViewedRoundIndex}
                        onShowPlayerHistory={setSelectedPlayerForHistory}
                        onShowFinalResults={() => setFinalResultsModalOpen(true)}
                    />
                )}
            </main>
            {selectedPlayerForHistory && (
                <PlayerHistoryModal 
                    player={selectedPlayerForHistory}
                    allPlayers={players}
                    onClose={() => setSelectedPlayerForHistory(null)}
                />
            )}
            {isFinalResultsModalOpen && (
                 <FinalResultsModal
                    isOpen={isFinalResultsModalOpen}
                    onClose={() => setFinalResultsModalOpen(false)}
                    tournamentTitle={tournamentTitle}
                    tournamentSystem={tournamentSystem}
                    tournamentDate={tournamentDate}
                    timeControl={timeControl}
                    players={sortedPlayers}
                    rounds={rounds}
                    teamScores={teamScores}
                    teamAName={teamAName}
                    teamBName={teamBName}
                    hasRegistrationFee={hasRegistrationFee}
                    registrationFee={registrationFee}
                />
            )}
        </div>
    );
};

export default App;