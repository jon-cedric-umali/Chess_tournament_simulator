

import React from 'react';
import { Round, MatchResult, TournamentSystem, TournamentType } from '../types';
import { SwordsIcon, ChevronLeftIcon, ChevronRightIcon } from './icons/ActionIcons';
import { WhitePawnIcon, BlackPawnIcon } from './icons/ChessIcon';

interface PairingsProps {
    round: Round;
    onSetResult: (matchIndex: number, result: MatchResult) => void;
    tournamentSystem: TournamentSystem;
    tournamentType: TournamentType;
    isEditable: boolean;
    viewedRoundIndex: number;
    setViewedRoundIndex: (index: number) => void;
    totalRoundsPlayed: number;
}

const getButtonClass = (isActive: boolean, isEditable: boolean) => {
    const baseClass = 'px-3 py-2 rounded-md transition duration-200 font-bold text-base min-w-[4rem] text-center';
    if (!isEditable) {
        return `${baseClass} ${
            isActive 
            ? 'bg-transparent text-lichess-accent' 
            : 'bg-transparent text-lichess-text-secondary/30'
        }`;
    }
    return `${baseClass} ${
        isActive
            ? 'bg-lichess-accent text-black shadow-lg transform scale-105'
            : 'bg-lichess-button hover:bg-zinc-600 text-lichess-text-primary shadow-sm'
    }`;
};


const Pairings: React.FC<PairingsProps> = ({ round, onSetResult, tournamentSystem, tournamentType, isEditable, viewedRoundIndex, setViewedRoundIndex, totalRoundsPlayed }) => {
    if (!round) return null;

    const sortedMatches = React.useMemo(() => {
        if (!round?.matches) return [];
        return round.matches
            .map((match, index) => ({ ...match, originalIndex: index }))
            .sort((a, b) => {
                if (a.isBye && !b.isBye) return 1;
                if (!a.isBye && b.isBye) return -1;
                return (a.boardNumber ?? 999) - (b.boardNumber ?? 999);
            });
    }, [round]);

    const canGoBack = viewedRoundIndex > 0;
    const canGoForward = viewedRoundIndex < totalRoundsPlayed - 1;

    return (
        <div className="bg-lichess-surface p-6 rounded-lg shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-lichess-accent flex items-center">
                    <SwordsIcon className="w-6 h-6 mr-2"/> Round {round.roundNumber} Pairings
                </h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setViewedRoundIndex(viewedRoundIndex - 1)} 
                            disabled={!canGoBack}
                            className="p-1 rounded-full bg-lichess-surface-darker disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 transition"
                            aria-label="Previous Round"
                        >
                           <ChevronLeftIcon className="w-5 h-5"/>
                        </button>
                         <span className="text-sm font-medium text-lichess-text-primary">
                           {viewedRoundIndex + 1} / {totalRoundsPlayed}
                        </span>
                        <button 
                            onClick={() => setViewedRoundIndex(viewedRoundIndex + 1)} 
                            disabled={!canGoForward}
                            className="p-1 rounded-full bg-lichess-surface-darker disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 transition"
                            aria-label="Next Round"
                        >
                            <ChevronRightIcon className="w-5 h-5"/>
                        </button>
                    </div>
                     <span className="text-sm font-medium text-lichess-text-primary bg-lichess-surface-darker px-3 py-1 rounded-full">{tournamentSystem}</span>
                </div>
            </div>
            <div className="space-y-3">
                {sortedMatches.map((match) => {
                    if (match.isBye) {
                        return (
                             <div key={match.id} className="bg-lichess-surface-darker p-4 rounded-lg shadow-md flex items-center justify-between">
                                <span className="text-base font-bold">{match.player1.name}</span>
                                <span className="text-sm font-medium text-lichess-text-primary bg-zinc-700 px-3 py-1 rounded-full">BYE</span>
                            </div>
                        );
                    }
                    return (
                        <div key={match.id} className="bg-lichess-surface-darker p-3 rounded-lg shadow-md flex items-center gap-4">
                            <div className="text-center font-bold text-lichess-text-secondary w-16 flex-shrink-0 border-r border-zinc-700/50 pr-4 flex flex-col justify-center">
                                {match.boardNumber && (
                                    <>
                                        <div className="text-xs uppercase tracking-wider">Board</div>
                                        <div className="text-3xl text-lichess-text-primary">{match.boardNumber}</div>
                                    </>
                                )}
                            </div>
                            
                            <div className="flex-grow flex items-center justify-between flex-wrap gap-y-2">
                                <div className="flex-1 min-w-[150px]">
                                    <div className="flex items-center gap-2">
                                        <WhitePawnIcon className="w-5 h-5 flex-shrink-0" />
                                        <span className="font-semibold text-base truncate">{match.player1.name}</span>
                                    </div>
                                    {tournamentType === TournamentType.RATED && <span className="text-xs text-lichess-text-secondary ml-7">{match.player1.elo}</span>}
                                </div>
                                
                                <div className="flex justify-center items-center gap-2 mx-auto px-4">
                                    <button 
                                        onClick={() => isEditable && onSetResult(match.originalIndex, MatchResult.WHITE_WINS)} 
                                        className={getButtonClass(match.result === MatchResult.WHITE_WINS, isEditable)}
                                        disabled={!isEditable}
                                        aria-label={`Set result as white wins for ${match.player1.name} vs ${match.player2?.name}`}
                                    >
                                        1-0
                                    </button>
                                    <button 
                                        onClick={() => isEditable && onSetResult(match.originalIndex, MatchResult.DRAW)} 
                                        className={getButtonClass(match.result === MatchResult.DRAW, isEditable)}
                                        disabled={!isEditable}
                                        aria-label={`Set result as draw for ${match.player1.name} vs ${match.player2?.name}`}
                                    >
                                        ½-½
                                    </button>
                                    <button 
                                        onClick={() => isEditable && onSetResult(match.originalIndex, MatchResult.BLACK_WINS)} 
                                        className={getButtonClass(match.result === MatchResult.BLACK_WINS, isEditable)}
                                        disabled={!isEditable}
                                        aria-label={`Set result as black wins for ${match.player1.name} vs ${match.player2?.name}`}
                                    >
                                        0-1
                                    </button>
                                </div>

                                <div className="flex-1 text-right min-w-[150px]">
                                     <div className="flex items-center justify-end gap-2">
                                         <span className="font-semibold text-base truncate">{match.player2?.name}</span>
                                         <BlackPawnIcon className="w-5 h-5 flex-shrink-0" />
                                     </div>
                                     {match.player2 && tournamentType === TournamentType.RATED && <span className="text-xs text-lichess-text-secondary mr-7">{match.player2.elo}</span>}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default Pairings;