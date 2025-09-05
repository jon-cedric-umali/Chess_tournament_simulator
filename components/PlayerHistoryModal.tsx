

import React from 'react';
import { Player } from '../types';
import { WhitePawnIcon, BlackPawnIcon } from './icons/ChessIcon';
import { XMarkIcon } from './icons/ActionIcons';

interface PlayerHistoryModalProps {
    player: Player;
    allPlayers: Player[];
    onClose: () => void;
}

const PlayerHistoryModal: React.FC<PlayerHistoryModalProps> = ({ player, allPlayers, onClose }) => {
    const playerMap = new Map(allPlayers.map(p => [p.id, p]));

    const getResultLabel = (result: 'win' | 'loss' | 'draw') => {
        if (result === 'win') return <span className="font-bold text-green-400">Win</span>;
        if (result === 'loss') return <span className="font-bold text-red-400">Loss</span>;
        return <span className="font-bold text-gray-400">Draw</span>;
    };
    
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="player-history-title"
        >
            <div 
                className="bg-lichess-surface rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside the modal
            >
                <div className="flex justify-between items-center p-4 border-b border-zinc-700">
                    <h2 id="player-history-title" className="text-2xl font-bold text-lichess-accent">
                        {player.name}'s Match History
                    </h2>
                    <button 
                        onClick={onClose} 
                        className="text-lichess-text-secondary hover:text-white transition"
                        aria-label="Close"
                    >
                        <XMarkIcon className="w-7 h-7" />
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto">
                    <ul className="space-y-3">
                        {player.matchHistory.length === 0 && (
                            <p className="text-center text-lichess-text-secondary italic py-8">No matches played yet.</p>
                        )}
                        {player.matchHistory
                            .sort((a, b) => a.round - b.round)
                            .map((match, index) => {
                                const opponent = match.opponentId !== -1 ? playerMap.get(match.opponentId) : null;
                                return (
                                    <li key={index} className="bg-lichess-surface-darker p-3 rounded-md flex items-center justify-between gap-4">
                                        <div className="font-bold text-lichess-text-secondary">R{match.round}</div>
                                        {opponent ? (
                                            <>
                                                <div className="flex items-center gap-2">
                                                    {match.color === 'white' 
                                                        ? <WhitePawnIcon className="w-6 h-6 text-gray-200" title="White" />
                                                        : <BlackPawnIcon className="w-6 h-6 text-gray-200" title="Black" />
                                                    }
                                                    <span className="text-lichess-text-secondary">vs</span>
                                                    <span className="font-semibold">{opponent.name}</span>
                                                </div>
                                                <div className="text-lg">
                                                    {getResultLabel(match.result)}
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex-grow text-center font-semibold text-lg">
                                                    -- BYE --
                                                </div>
                                                <div className="text-lg">
                                                    {getResultLabel(match.result)}
                                                </div>
                                            </>
                                        )}
                                    </li>
                                );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default PlayerHistoryModal;