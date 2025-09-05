

import React from 'react';
import { Player, Round, MatchResult, TournamentStatus, TournamentSystem, TournamentType } from '../types';
import Standings from './Standings';
import Pairings from './Pairings';
import { ArrowPathIcon, PlayIcon, UsersIcon, TrophyIcon } from './icons/ActionIcons';

interface TeamScoresProps {
    teamAName: string;
    teamBName: string;
    scores: { [key: string]: number } | null;
}

const TeamScores: React.FC<TeamScoresProps> = ({ teamAName, teamBName, scores }) => {
    if (!scores) return null;

    const scoreA = scores[teamAName] ?? 0;
    const scoreB = scores[teamBName] ?? 0;

    return (
        <div className="bg-lichess-surface p-4 rounded-lg mb-8 shadow-lg border border-zinc-700/50">
            <h2 className="text-xl font-bold text-center text-lichess-accent mb-4 flex items-center justify-center">
                <UsersIcon className="w-6 h-6 mr-2" /> Team Battle Score
            </h2>
            <div className="flex justify-around items-center text-center">
                <div className="flex-1">
                    <p className="text-lg font-semibold text-red-400">{teamAName}</p>
                    <p className={`text-4xl font-bold transition-colors ${scoreA >= scoreB ? 'text-green-400' : 'text-lichess-text-secondary'}`}>{scoreA}</p>
                </div>
                <div className="text-4xl font-light text-zinc-600 mx-4">vs</div>
                <div className="flex-1">
                    <p className="text-lg font-semibold text-blue-400">{teamBName}</p>
                    <p className={`text-4xl font-bold transition-colors ${scoreB >= scoreA ? 'text-green-400' : 'text-lichess-text-secondary'}`}>{scoreB}</p>
                </div>
            </div>
        </div>
    );
};


interface TournamentViewProps {
    players: Player[];
    rounds: Round[];
    currentRoundIndex: number;
    onSetResult: (roundIndex: number, matchIndex: number, result: MatchResult) => void;
    onNextRound: () => void;
    isCurrentRoundComplete: boolean;
    tournamentStatus: TournamentStatus;
    tournamentSystem: TournamentSystem;
    tournamentType: TournamentType;
    onStartNew: () => void;
    totalRounds: number;
    teamScores: { [key: string]: number } | null;
    teamAName: string;
    teamBName: string;
    viewedRoundIndex: number;
    setViewedRoundIndex: (index: number) => void;
    onShowPlayerHistory: (player: Player) => void;
    onShowFinalResults: () => void;
}

const TournamentView: React.FC<TournamentViewProps> = ({
    players,
    rounds,
    currentRoundIndex,
    onSetResult,
    onNextRound,
    isCurrentRoundComplete,
    tournamentStatus,
    tournamentSystem,
    tournamentType,
    onStartNew,
    totalRounds,
    teamScores,
    teamAName,
    teamBName,
    viewedRoundIndex,
    setViewedRoundIndex,
    onShowPlayerHistory,
    onShowFinalResults,
}) => {

    if (rounds.length === 0) {
        return <div className="text-center text-xl">Loading tournament...</div>;
    }
    
    const activeRound = rounds[currentRoundIndex];
    const viewedRound = rounds[viewedRoundIndex];
    const isLastRound = activeRound && activeRound.roundNumber === totalRounds;

    return (
        <div className="animate-fade-in">
             {tournamentSystem === TournamentSystem.TEAM_BATTLE && (
                <TeamScores teamAName={teamAName} teamBName={teamBName} scores={teamScores} />
             )}

             {tournamentStatus === TournamentStatus.COMPLETED && (
                <div className="bg-green-800/50 border border-green-500 text-center p-4 rounded-lg mb-8 shadow-lg animate-fade-in">
                    <h2 className="text-3xl font-bold text-white">Tournament Completed!</h2>
                    <p className="text-green-200 mt-1">Final standings are shown below. Congratulations to the winner!</p>
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    <Standings players={players} tournamentSystem={tournamentSystem} onShowHistory={onShowPlayerHistory} />
                     <div className="bg-lichess-surface p-6 rounded-lg shadow-xl">
                         <h3 className="text-xl font-semibold mb-4 text-lichess-accent">Control Panel</h3>
                        {tournamentStatus === TournamentStatus.IN_PROGRESS && (
                            <div>
                                <button
                                    onClick={onNextRound}
                                    disabled={!isCurrentRoundComplete}
                                    className={`w-full font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center text-lg ${
                                        isCurrentRoundComplete
                                            ? 'bg-lichess-accent text-black transform hover:scale-105 shadow-lg'
                                            : 'bg-zinc-800 text-lichess-text-secondary cursor-not-allowed'
                                    }`}
                                >
                                    <PlayIcon className="w-6 h-6 mr-2" />
                                    {isLastRound ? 'Finish Tournament' : `Proceed to Next Round`}
                                </button>
                                <p className="text-xs text-center mt-2 text-lichess-text-secondary">
                                    {isCurrentRoundComplete ? 'Ready for the next round!' : 'Enter all match results to continue.'}
                                </p>
                            </div>
                        )}
                        {tournamentStatus === TournamentStatus.COMPLETED && (
                            <div className="space-y-4">
                                <button
                                    onClick={onShowFinalResults}
                                    className="w-full bg-lichess-button hover:bg-zinc-600 text-lichess-accent font-bold py-3 px-4 rounded-md transition duration-200 flex items-center justify-center text-lg"
                                >
                                    <TrophyIcon className="w-6 h-6 mr-2"/>
                                    Show Final Results
                                </button>
                                <button
                                    onClick={onStartNew}
                                    className="w-full bg-lichess-button hover:bg-zinc-600 text-lichess-text-primary font-bold py-3 px-4 rounded-md transition duration-200 flex items-center justify-center text-lg"
                                >
                                    <ArrowPathIcon className="w-6 h-6 mr-2"/>
                                    Start New Tournament
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {viewedRound && (
                        <Pairings 
                            round={viewedRound} 
                            onSetResult={(matchIndex, result) => onSetResult(viewedRoundIndex, matchIndex, result)}
                            tournamentSystem={tournamentSystem}
                            tournamentType={tournamentType}
                            isEditable={viewedRoundIndex === currentRoundIndex && tournamentStatus === TournamentStatus.IN_PROGRESS}
                            viewedRoundIndex={viewedRoundIndex}
                            setViewedRoundIndex={setViewedRoundIndex}
                            totalRoundsPlayed={rounds.length}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default TournamentView;