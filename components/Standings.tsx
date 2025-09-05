import React from 'react';
import { Player, TournamentSystem } from '../types';
import { TrophyIcon } from './icons/ActionIcons';

interface StandingsProps {
    players: Player[];
    tournamentSystem: TournamentSystem;
    onShowHistory: (player: Player) => void;
    isInteractive?: boolean;
    isEmbedded?: boolean;
    prizeDistribution?: { [rank: number]: number };
}

const Standings: React.FC<StandingsProps> = ({ players, tournamentSystem, onShowHistory, isInteractive = true, isEmbedded = false, prizeDistribution }) => {
    const isTeamBattle = tournamentSystem === TournamentSystem.TEAM_BATTLE;

    const containerClasses = isEmbedded
        ? ''
        : 'bg-lichess-surface p-6 rounded-lg shadow-xl';

    return (
        <div className={containerClasses}>
            <h2 className="text-2xl font-semibold mb-4 text-lichess-accent flex items-center">
               <TrophyIcon className="w-6 h-6 mr-2" /> Standings
            </h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-zinc-700 text-lichess-text-secondary">
                        <tr>
                            <th className="p-2 font-semibold text-center">Rank</th>
                            <th className="p-2 font-semibold">Name</th>
                            {isTeamBattle && <th className="p-2 font-semibold">Team</th>}
                            <th className="p-2 text-right font-semibold">Rating</th>
                            <th className="p-2 text-right font-semibold">Score</th>
                            <th className="p-2 text-right font-semibold">
                                <span className="cursor-help" title="Number of wins.">
                                    Wins
                                </span>
                            </th>
                            <th className="p-2 text-right font-semibold">
                                <span className="cursor-help" title="Buchholz: Sum of all opponents' scores.">
                                    BH
                                </span>
                            </th>
                            <th className="p-2 text-right font-semibold">
                                <span className="cursor-help" title="Buchholz Cut 1: Buchholz score, but removing the lowest scoring opponent.">
                                    BH-1
                                </span>
                            </th>
                            <th className="p-2 text-right font-semibold">
                                <span className="cursor-help" title="Sonneborn-Berger: Sum of beaten opponents' scores + half of drawn opponents' scores.">
                                    SB
                                </span>
                            </th>
                            <th className="p-2 text-right font-semibold">
                                <span className="cursor-help" title="Number of victories with the black pieces.">
                                    B Wins
                                </span>
                            </th>
                            {prizeDistribution && <th className="p-2 text-right font-semibold">Prize</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {players.map((player, index) => {
                            const rank = index + 1;
                            const prize = prizeDistribution ? prizeDistribution[rank] : undefined;
                             const rankDisplay = () => {
                                if (rank === 1) return '🥇';
                                if (rank === 2) return '🥈';
                                if (rank === 3) return '🥉';
                                return rank;
                            };
                            return (
                                <tr key={player.id} className="border-b border-zinc-700/50 hover:bg-lichess-surface-darker transition-colors">
                                    <td className="p-2 text-center font-bold text-xl">
                                        {rankDisplay()}
                                    </td>
                                    <td className="p-2 font-semibold">
                                         {isInteractive ? (
                                            <button 
                                                onClick={() => onShowHistory(player)}
                                                className="text-left hover:text-lichess-accent hover:underline focus:outline-none focus:text-lichess-accent transition"
                                            >
                                                {player.name}
                                            </button>
                                         ) : (
                                            <span>{player.name}</span>
                                         )}
                                    </td>
                                    {isTeamBattle && <td className="p-2 text-lichess-text-secondary">{player.teamName}</td>}
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.elo ?? '-'}</td>
                                    <td className="p-2 text-right font-bold text-lg text-lichess-text-primary">{player.score}</td>
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.wins}</td>
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.buchholz.toFixed(1)}</td>
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.buchholzCut1.toFixed(1)}</td>
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.sonnebornBerger.toFixed(2)}</td>
                                    <td className="p-2 text-right text-lichess-text-secondary">{player.winsWithBlack}</td>
                                    {prizeDistribution && (
                                        <td className="p-2 text-right font-bold text-green-400">
                                            {prize !== undefined && prize > 0 ? `₱${Math.round(prize)}` : ''}
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Standings;