import React, { useRef } from 'react';
import { Player, TournamentSystem, Round } from '../types';
import Standings from './Standings';
import { XMarkIcon, TrophyIcon, ArrowDownTrayIcon } from './icons/ActionIcons';
import html2canvas from 'html2canvas';

interface FinalResultsModalProps {
    isOpen: boolean;
    onClose: () => void;
    tournamentTitle: string;
    tournamentSystem: TournamentSystem;
    tournamentDate: Date | null;
    timeControl: string;
    players: Player[];
    rounds: Round[];
    teamScores: { [key: string]: number } | null;
    teamAName: string;
    teamBName: string;
    hasRegistrationFee: boolean;
    registrationFee: number;
}

const FinalResultsModal: React.FC<FinalResultsModalProps> = ({
    isOpen,
    onClose,
    tournamentTitle,
    tournamentSystem,
    tournamentDate,
    timeControl,
    players,
    rounds,
    teamScores,
    teamAName,
    teamBName,
    hasRegistrationFee,
    registrationFee,
}) => {
    if (!isOpen) return null;
    
    const resultsContentRef = useRef<HTMLDivElement>(null);

    const formattedDate = tournamentDate 
        ? tournamentDate.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
          })
        : 'N/A';
    
    const handleDownloadPng = async () => {
        const element = resultsContentRef.current;
        if (!element) {
            alert("Could not find the results content to capture.");
            return;
        }

        try {
            const canvas = await html2canvas(element, {
                backgroundColor: '#1E1E1E', 
                useCORS: true,
                scale: 2, 
            });
            const dataUrl = canvas.toDataURL('image/png');
            
            const a = document.createElement('a');
            a.href = dataUrl;
            const sanitizedTitle = tournamentTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            a.download = `${sanitizedTitle || 'tournament'}_results.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (error) {
            console.error("Error generating image:", error);
            alert("Sorry, there was an error generating the image.");
        }
    };
    
    const isTeamBattle = tournamentSystem === TournamentSystem.TEAM_BATTLE && teamScores;
    let winningTeamName: string | null = null;
    let mvp: Player | null = null;
    let tie = false;

    if (isTeamBattle) {
        const scoreA = teamScores[teamAName] ?? 0;
        const scoreB = teamScores[teamBName] ?? 0;
        
        if (scoreA > scoreB) {
            winningTeamName = teamAName;
        } else if (scoreB > scoreA) {
            winningTeamName = teamBName;
        } else {
            tie = true;
        }

        if (winningTeamName) {
            mvp = players
                .filter(p => p.teamName === winningTeamName)
                .sort((a, b) => b.score - a.score)[0] || null;
        }
    }

    const totalPrizePool = players.length * registrationFee;
    const prizeDistribution: { [rank: number]: number } = {};
    
    let prizeSummary;

    if (hasRegistrationFee && registrationFee > 0 && players.length > 0) {
        if (isTeamBattle && winningTeamName) {
            const winningTeamPlayers = players.filter(p => p.teamName === winningTeamName);
            const N = winningTeamPlayers.length;
            const prizeDistributionByPlayerId: { [playerId: number]: number } = {};
            const prizeSplits = [0.35, 0.25, 0.20];

            for (let i = 0; i < Math.min(N, 3); i++) {
                const player = winningTeamPlayers[i];
                const prize = Math.round(totalPrizePool * prizeSplits[i]);
                prizeDistributionByPlayerId[player.id] = prize;
            }

            const remainingWinnersCount = N > 3 ? N - 3 : 0;
            if (remainingWinnersCount > 0) {
                const remainingPool = Math.floor(totalPrizePool * 0.20);
                const prizePerRemainingWinner = Math.floor(remainingPool / remainingWinnersCount);
                for (let i = 3; i < N; i++) {
                    const player = winningTeamPlayers[i];
                    prizeDistributionByPlayerId[player.id] = prizePerRemainingWinner;
                }
            }
            
            players.forEach((player, index) => {
                const rank = index + 1;
                if (prizeDistributionByPlayerId[player.id]) {
                    prizeDistribution[rank] = prizeDistributionByPlayerId[player.id];
                }
            });

            const firstPrize = N >= 1 ? Math.round(totalPrizePool * 0.35) : 0;
            const secondPrize = N >= 2 ? Math.round(totalPrizePool * 0.25) : 0;
            const thirdPrize = N >= 3 ? Math.round(totalPrizePool * 0.20) : 0;
            const remainingPrizeEach = remainingWinnersCount > 0 ? Math.floor((totalPrizePool * 0.20) / remainingWinnersCount) : 0;
            prizeSummary = { firstPrize, secondPrize, thirdPrize, remainingPrizeEach, remainingCount: remainingWinnersCount, isTeamBattle: true };

        } else if (!isTeamBattle) {
            const effectivePrizePool = Math.floor(totalPrizePool / 10) * 10;
            let firstPrize = Math.floor((effectivePrizePool * 0.5) / 10) * 10;
            let secondPrize = Math.floor((effectivePrizePool * 0.3) / 10) * 10;
            let thirdPrize = effectivePrizePool - firstPrize - secondPrize;

            if (players.length >= 3 && secondPrize > 0 && secondPrize === thirdPrize) {
                secondPrize += 10;
                thirdPrize -= 10;
            }
            
            if (players.length >= 1) prizeDistribution[1] = firstPrize;
            if (players.length >= 2) prizeDistribution[2] = secondPrize;
            if (players.length >= 3) prizeDistribution[3] = thirdPrize;
            
            prizeSummary = { firstPrize, secondPrize, thirdPrize, remainingPrizeEach: 0, remainingCount: 0, isTeamBattle: false };
        }
    }


    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="final-results-title"
        >
            <div
                className="bg-lichess-surface rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-slide-up"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-zinc-700 flex-shrink-0">
                    <h2 id="final-results-title" className="text-2xl font-bold text-lichess-accent flex items-center">
                        <TrophyIcon className="w-7 h-7 mr-3" />
                        Final Tournament Results
                    </h2>
                     <div className="flex items-center gap-4">
                        <button
                            onClick={handleDownloadPng}
                            className="flex items-center gap-2 bg-lichess-button hover:bg-zinc-600 text-white font-bold py-2 px-4 rounded-md transition duration-200"
                            aria-label="Download PNG"
                        >
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            <span>PNG</span>
                        </button>
                        <button
                            onClick={onClose}
                            className="text-lichess-text-secondary hover:text-white transition"
                            aria-label="Close"
                        >
                            <XMarkIcon className="w-7 h-7" />
                        </button>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto">
                    <div ref={resultsContentRef} className="p-8 bg-lichess-bg text-lichess-text-primary">
                        <div className="text-center mb-6">
                            <h3 className="text-4xl font-bold">{tournamentTitle}</h3>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-center max-w-3xl mx-auto border-b border-zinc-700/50 pb-6 mb-8">
                            <div>
                                <p className="text-sm uppercase text-lichess-text-secondary tracking-wider">System</p>
                                <p className="font-semibold text-2xl mt-1">{tournamentSystem}</p>
                            </div>
                            <div>
                                <p className="text-sm uppercase text-lichess-text-secondary tracking-wider">Time Control</p>
                                <p className="font-semibold text-2xl mt-1">{timeControl}</p>
                            </div>
                            <div>
                                <p className="text-sm uppercase text-lichess-text-secondary tracking-wider">Date</p>
                                <p className="font-semibold text-2xl mt-1">{formattedDate}</p>
                            </div>
                        </div>
                        
                        {!isTeamBattle && players.length > 0 && (
                            <div className="bg-lichess-surface p-6 rounded-lg mb-8 border border-zinc-700/50">
                                <h4 className="text-2xl font-bold text-lichess-accent mb-4 text-center">Podium Finishers</h4>
                                <div className="flex justify-center items-end gap-4 md:gap-8 py-4">
                                    {/* 2nd Place */}
                                    {players[1] && (
                                        <div className="text-center p-4 bg-lichess-surface-darker rounded-lg w-1/4">
                                            <p className="text-4xl">🥈</p>
                                            <p className="font-bold text-lg mt-2 truncate" title={players[1].name}>{players[1].name}</p>
                                            <p className="text-sm text-lichess-text-secondary">{players[1].score} pts</p>
                                        </div>
                                    )}
                                    {/* 1st Place */}
                                    {players[0] && (
                                        <div className="text-center p-6 bg-lichess-surface-darker rounded-lg w-1/3 border-2 border-lichess-accent shadow-lg">
                                            <p className="text-6xl">🥇</p>
                                            <p className="font-bold text-2xl mt-2 truncate text-lichess-accent" title={players[0].name}>{players[0].name}</p>
                                            <p className="text-md text-lichess-text-secondary">{players[0].score} pts</p>
                                        </div>
                                    )}
                                    {/* 3rd Place */}
                                    {players[2] && (
                                        <div className="text-center p-4 bg-lichess-surface-darker rounded-lg w-1/4">
                                            <p className="text-4xl">🥉</p>
                                            <p className="font-bold text-lg mt-2 truncate" title={players[2].name}>{players[2].name}</p>
                                            <p className="text-sm text-lichess-text-secondary">{players[2].score} pts</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {isTeamBattle && (
                            <div className="bg-lichess-surface p-6 rounded-lg mb-8 text-center border border-zinc-700/50">
                                <h4 className="text-2xl font-bold text-lichess-accent mb-4">Team Battle Results</h4>
                                <div className="flex justify-around items-center text-center mb-4">
                                    <div className="flex-1">
                                        <p className="text-lg font-semibold">{teamAName}</p>
                                        <p className="text-4xl font-bold">{teamScores[teamAName]}</p>
                                    </div>
                                    <div className="text-4xl font-light text-zinc-500 mx-4">vs</div>
                                    <div className="flex-1">
                                        <p className="text-lg font-semibold">{teamBName}</p>
                                        <p className="text-4xl font-bold">{teamScores[teamBName]}</p>
                                    </div>
                                </div>
                                
                                {winningTeamName && (
                                    <div>
                                        <p className="text-xl">
                                            <span className="font-bold text-green-400">{winningTeamName}</span> wins the battle!
                                        </p>
                                        {mvp && (
                                            <p className="text-lg mt-2 text-lichess-text-secondary">
                                                MVP: <span className="font-bold text-lichess-accent">{mvp.name}</span> with {mvp.score} points
                                            </p>
                                        )}
                                    </div>
                                )}
                                {tie && (
                                    <p className="text-xl font-bold text-yellow-400">The battle ends in a draw!</p>
                                )}
                            </div>
                        )}

                        {hasRegistrationFee && registrationFee > 0 && players.length > 0 && prizeSummary && (
                             <div className="bg-lichess-surface p-6 rounded-lg mb-8 text-center border border-zinc-700/50">
                                <h4 className="text-2xl font-bold text-lichess-accent mb-4">
                                     {prizeSummary.isTeamBattle ? "Winning Team Prize Split" : "Prize Distribution"}
                                </h4>
                                <p className="text-lg text-lichess-text-secondary mb-4">
                                    Total Prize Pool: <span className="font-bold text-green-400">₱{Math.round(totalPrizePool)}</span> 
                                    <span className="text-sm"> ({players.length} players @ ₱{registrationFee}/player)</span>
                                </p>
                                <div className={`grid ${prizeSummary.remainingCount > 0 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-4 max-w-4xl mx-auto`}>
                                    <div>
                                        <p className="text-sm uppercase text-yellow-400 font-semibold">
                                            {prizeSummary.isTeamBattle ? "Team MVP (35%)" : "1st Place (50%)"}
                                        </p>
                                        <p className="text-3xl font-bold">₱{prizeSummary.firstPrize}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase text-gray-300 font-semibold">
                                            {prizeSummary.isTeamBattle ? "Top 2 (25%)" : "2nd Place (30%)"}
                                        </p>
                                        <p className="text-3xl font-bold">₱{prizeSummary.secondPrize}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase text-orange-400 font-semibold">
                                            {prizeSummary.isTeamBattle ? "Top 3 (20%)" : "3rd Place (20%)"}
                                        </p>
                                        <p className="text-3xl font-bold">₱{prizeSummary.thirdPrize}</p>
                                    </div>
                                    {prizeSummary.remainingCount > 0 && (
                                        <div>
                                            <p className="text-sm uppercase text-blue-400 font-semibold">
                                                Remaining ({prizeSummary.remainingCount} players)
                                            </p>
                                            <p className="text-3xl font-bold">₱{prizeSummary.remainingPrizeEach}</p>
                                            <p className="text-xs text-lichess-text-secondary">each (20% total)</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <Standings 
                            players={players} 
                            tournamentSystem={tournamentSystem}
                            onShowHistory={() => {}}
                            isInteractive={false}
                            isEmbedded={true}
                            prizeDistribution={hasRegistrationFee && registrationFee > 0 ? prizeDistribution : undefined}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinalResultsModal;