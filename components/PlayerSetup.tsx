
import React, { useState, useMemo, useEffect } from 'react';
import { Player, TournamentSystem, TournamentType } from '../types';
import { UserPlusIcon, TrashIcon, PlayIcon, UsersIcon, PencilSquareIcon, MagnifyingGlassIcon, ArrowRightIcon, ArrowLeftIcon, XMarkIcon } from './icons/ActionIcons';

interface PlayerSetupProps {
    players: Player[]; // Players in current tournament roster
    playerPool: Player[]; // All players saved
    onAddPlayerToPool: (name: string, elo: number | undefined) => void;
    onDeletePlayerFromPool: (id: number) => void;
    onAddPlayerToTournament: (player: Player) => void;
    onRemovePlayerFromTournament: (id: number) => void;
    onStartTournament: () => void;
    totalRounds: number;
    setTotalRounds: (rounds: number) => void;
    tournamentSystem: TournamentSystem;
    setTournamentSystem: (system: TournamentSystem) => void;
    tournamentType: TournamentType;
    setTournamentType: (type: TournamentType) => void;
    tournamentTitle: string;
    setTournamentTitle: (title: string) => void;
    timeControl: string;
    setTimeControl: (control: string) => void;
    teamAName: string;
    setTeamAName: (name: string) => void;
    teamBName: string;
    setTeamBName: (name: string) => void;
    hasRegistrationFee: boolean;
    setHasRegistrationFee: (hasFee: boolean) => void;
    registrationFee: number;
    setRegistrationFee: (fee: number) => void;
    onDistributeTeams: () => void;
    onSetPlayerTeam: (playerId: number, teamName: string | undefined) => void;
}

const PlayerInputForm: React.FC<{
    onAdd: (name: string, elo?: number) => void;
    isRated: boolean;
}> = ({ onAdd, isRated }) => {
    const [playerName, setPlayerName] = useState('');
    const [elo, setElo] = useState('');

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!playerName.trim()) {
            alert("Please enter a player name.");
            return;
        }

        let eloValue: number | undefined = undefined;
        if (isRated) {
            eloValue = parseInt(elo, 10);
            if (elo && !isNaN(eloValue) && eloValue > 0) {
                // valid elo
            } else {
                alert("Please enter a valid Elo rating.");
                return;
            }
        }
        
        onAdd(playerName.trim(), eloValue);
        setPlayerName('');
        setElo('');
    };

    return (
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
            <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter new player name"
                className="flex-grow bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-lichess-accent"
                style={{ minWidth: '120px' }}
            />
            {isRated && (
                <input
                    type="number"
                    value={elo}
                    onChange={(e) => setElo(e.target.value)}
                    placeholder="Elo"
                    className="w-24 bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-lichess-accent"
                />
            )}
            <button type="submit" className="bg-lichess-button hover:bg-zinc-600 text-lichess-accent font-bold py-2 px-3 rounded-md flex items-center gap-2 transition duration-200">
                <UserPlusIcon className="w-5 h-5" /> Add to Pool
            </button>
        </form>
    );
};

const TimeControlSelector: React.FC<{ selected: string; onSelect: (control: string) => void }> = ({ selected, onSelect }) => {
    const timeControls = [
        { time: "3+2", type: "Blitz" }, { time: "5+0", type: "Blitz" }, { time: "5+3", type: "Blitz" },
        { time: "10+0", type: "Rapid" }, { time: "15+0", type: "Rapid" }, { time: "15+5", type: "Rapid" }
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {timeControls.map(control => {
                const controlId = `${control.time} ${control.type}`;
                const isSelected = selected === controlId;
                return (
                    <button
                        key={controlId}
                        onClick={() => onSelect(controlId)}
                        className={`p-4 rounded-md text-center transition-all duration-200 bg-lichess-surface-darker ring-2 ${isSelected ? 'ring-lichess-accent shadow-lg' : 'ring-transparent hover:ring-zinc-600'}`}
                    >
                        <p className="font-bold text-2xl text-lichess-text-primary">{control.time}</p>
                        <p className="text-sm text-lichess-text-secondary">{control.type}</p>
                    </button>
                );
            })}
        </div>
    );
};

const TournamentDetailsStep: React.FC<PlayerSetupProps> = ({
    tournamentTitle, setTournamentTitle, timeControl, setTimeControl, hasRegistrationFee, setHasRegistrationFee, registrationFee, setRegistrationFee, tournamentSystem, setTournamentSystem, tournamentType, setTournamentType
}) => {
    const [feeInputValue, setFeeInputValue] = useState(registrationFee.toString());

    useEffect(() => {
        setFeeInputValue(registrationFee.toString());
    }, [registrationFee]);

    const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) {
            setFeeInputValue(value);
            setRegistrationFee(Number(value));
        }
    };
    
    const handleFeeBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        if (e.target.value === '') {
            setFeeInputValue('0');
        }
    };

    const systemDescriptions: { [key in TournamentSystem]: string } = {
        [TournamentSystem.SWISS]: 'Players are paired against opponents with similar scores. Best for large tournaments.',
        [TournamentSystem.ROUND_ROBIN]: 'Everyone plays everyone else once. Ideal for small groups to determine a definitive winner.',
        [TournamentSystem.TEAM_BATTLE]: 'Two teams face off. Individual match results contribute to a total team score.',
    };

    const typeDescriptions: { [key in TournamentType]: string } = {
        [TournamentType.RATED]: 'Requires players to have an Elo rating, which is used for pairings. Results can affect official ratings.',
        [TournamentType.UNRATED]: 'For casual play without ratings. Initial pairings are by name, then by score. No Elo required.',
    };
    
    return (
        <div className="space-y-8 animate-fade-in">
             <div className="bg-lichess-surface p-6 rounded-lg shadow-xl">
                <h2 className="text-2xl font-semibold mb-4 text-lichess-accent">Tournament Details</h2>
                <div className="space-y-6">
                     <div>
                        <label className="block text-sm font-medium mb-1" htmlFor="tournament-title">Tournament Title</label>
                        <input
                            id="tournament-title"
                            type="text"
                            value={tournamentTitle}
                            onChange={(e) => setTournamentTitle(e.target.value)}
                            className="w-full bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-lichess-accent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Time Control</label>
                        <TimeControlSelector selected={timeControl} onSelect={setTimeControl} />
                    </div>
                    <div className="pt-4 border-t border-zinc-700/50">
                        <label className="flex items-center space-x-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={hasRegistrationFee}
                                onChange={(e) => setHasRegistrationFee(e.target.checked)}
                                className="h-5 w-5 rounded bg-lichess-surface-darker border-zinc-600 text-lichess-accent focus:ring-2 focus:ring-offset-2 focus:ring-offset-lichess-surface focus:ring-lichess-accent"
                            />
                            <span className="font-medium">Enable Registration & Prizes</span>
                        </label>

                        {hasRegistrationFee && (
                            <div className="mt-4 pl-8">
                                <label className="block text-sm font-medium mb-1" htmlFor="registration-fee">
                                    Registration Fee (PHP)
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-lichess-text-secondary">₱</span>
                                    <input
                                        id="registration-fee"
                                        type="text"
                                        inputMode="numeric"
                                        value={feeInputValue}
                                        onChange={handleFeeChange}
                                        onBlur={handleFeeBlur}
                                        className="w-full bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 pl-7 focus:outline-none focus:ring-2 focus:ring-lichess-accent"
                                    />
                                </div>
                                <p className="text-xs text-lichess-text-secondary mt-2">
                                    Used to calculate the prize pool. Set to 0 for free entry.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-lichess-surface p-6 rounded-lg shadow-xl flex flex-col">
                    <h2 className="text-2xl font-semibold mb-4 text-lichess-accent">Tournament System</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-grow">
                        {Object.values(TournamentSystem).map(system => (
                            <button 
                                key={system} 
                                onClick={() => setTournamentSystem(system)} 
                                className={`p-4 rounded-lg text-left transition h-full flex flex-col ring-2 ${
                                    tournamentSystem === system 
                                        ? 'bg-lichess-surface-darker ring-lichess-accent shadow-lg' 
                                        : 'bg-lichess-button hover:bg-zinc-600 ring-transparent'
                                }`}
                            >
                                <span className="font-semibold text-lg text-lichess-text-primary">{system}</span>
                                <span className="text-xs text-lichess-text-secondary mt-2 font-normal">
                                    {systemDescriptions[system]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="bg-lichess-surface p-6 rounded-lg shadow-xl flex flex-col">
                     <h2 className="text-2xl font-semibold mb-4 text-lichess-accent">Tournament Type</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-grow">
                        {Object.values(TournamentType).map(type => (
                            <button 
                                key={type} 
                                onClick={() => setTournamentType(type)} 
                                className={`p-4 rounded-lg text-left transition h-full flex flex-col ring-2 ${
                                    tournamentType === type 
                                        ? 'bg-lichess-surface-darker ring-lichess-accent shadow-lg' 
                                        : 'bg-lichess-button hover:bg-zinc-600 ring-transparent'
                                }`}
                            >
                                <span className="font-semibold text-lg text-lichess-text-primary">{type}</span>
                                <span className="text-xs text-lichess-text-secondary mt-2 font-normal">
                                    {typeDescriptions[type]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const PlayerManagementStep: React.FC<PlayerSetupProps> = ({
    players, playerPool, onAddPlayerToPool, onDeletePlayerFromPool, onAddPlayerToTournament, onRemovePlayerFromTournament,
    tournamentSystem, tournamentType, totalRounds, setTotalRounds, teamAName, setTeamAName, teamBName, setTeamBName,
    onDistributeTeams, onSetPlayerTeam
}) => {
    const isRated = tournamentType === TournamentType.RATED;
    const [searchTerm, setSearchTerm] = useState('');
    const [rosterSearchTerm, setRosterSearchTerm] = useState('');

    const tournamentPlayerIds = useMemo(() => new Set(players.map(p => p.id)), [players]);
    
    const teamAPlayers = useMemo(() => players.filter(p => p.teamName === teamAName), [players, teamAName]);
    const teamBPlayers = useMemo(() => players.filter(p => p.teamName === teamBName), [players, teamBName]);

    const filteredPlayerPool = useMemo(() => {
        if (!searchTerm) return playerPool;
        return playerPool.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [playerPool, searchTerm]);

    const filteredRoster = useMemo(() => {
        if (!rosterSearchTerm) return players;
        return players.filter(p => p.name.toLowerCase().includes(rosterSearchTerm.toLowerCase()));
    }, [players, rosterSearchTerm]);

    const handleAddAllFilteredToTournament = () => {
        filteredPlayerPool.forEach(player => {
            if (!tournamentPlayerIds.has(player.id)) onAddPlayerToTournament(player);
        });
    };
    
    const canDistribute = players.length >= 2 && players.length % 2 === 0;

    return (
         <div className="animate-fade-in">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-lichess-surface p-6 rounded-lg shadow-xl">
                        <h2 className="text-xl font-semibold mb-4 text-lichess-accent flex items-center"><UsersIcon className="w-6 h-6 mr-2" /> Player Pool ({playerPool.length})</h2>
                        <PlayerInputForm onAdd={onAddPlayerToPool} isRated={isRated} />

                        <div className="mt-4 pt-4 border-t border-zinc-700/50">
                            <div className="relative mb-2">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><MagnifyingGlassIcon className="w-5 h-5 text-lichess-text-secondary" /></span>
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search player pool..."
                                       className="w-full bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 pl-10 focus:outline-none focus:ring-2 focus:ring-lichess-accent" />
                            </div>
                            <button onClick={handleAddAllFilteredToTournament} className="w-full text-sm px-3 py-2 rounded bg-lichess-button hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed">Add All Filtered to Roster →</button>
                        </div>
                        
                        <ul className="mt-4 space-y-2 max-h-80 overflow-y-auto pr-2">
                            {filteredPlayerPool.map((player) => (
                                <li key={player.id} className="flex justify-between items-center bg-lichess-surface-darker p-2 rounded-md">
                                    <div>
                                       <span className="font-medium">{player.name} {isRated && player.elo && `(${player.elo})`}</span>
                                        <button onClick={() => onDeletePlayerFromPool(player.id)} className="ml-3 text-red-500/50 hover:text-red-500 transition" title="Delete permanently"><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                    <button onClick={() => onAddPlayerToTournament(player)} disabled={tournamentPlayerIds.has(player.id)} className="text-sm px-3 py-1 rounded bg-lichess-button hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed">Add →</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-lichess-surface p-6 rounded-lg shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-lichess-accent flex items-center">Tournament Roster ({players.length})</h2>
                        </div>
                        
                        {tournamentSystem === TournamentSystem.TEAM_BATTLE && (
                            <div className="mb-4 p-4 bg-lichess-surface-darker rounded-md border border-zinc-700/50 space-y-4">
                                <div className="flex justify-between items-center text-lg">
                                    <div className="flex items-center gap-2">
                                        <PencilSquareIcon className="w-5 h-5 text-red-400/80" />
                                        <input
                                            type="text"
                                            value={teamAName}
                                            onChange={(e) => setTeamAName(e.target.value)}
                                            className="font-semibold bg-transparent border-b border-zinc-700 focus:border-red-400 outline-none w-full text-red-400"
                                        />
                                    </div>
                                    <span className={`font-bold ${teamAPlayers.length === teamBPlayers.length ? 'text-green-400' : 'text-yellow-400'}`}>{teamAPlayers.length}</span>
                                </div>
                                <div className="flex justify-between items-center text-lg">
                                    <div className="flex items-center gap-2">
                                        <PencilSquareIcon className="w-5 h-5 text-blue-400/80" />
                                        <input
                                            type="text"
                                            value={teamBName}
                                            onChange={(e) => setTeamBName(e.target.value)}
                                            className="font-semibold bg-transparent border-b border-zinc-700 focus:border-blue-400 outline-none w-full text-blue-400"
                                        />
                                    </div>
                                    <span className={`font-bold ${teamAPlayers.length === teamBPlayers.length ? 'text-green-400' : 'text-yellow-400'}`}>{teamBPlayers.length}</span>
                                </div>
                                <button
                                    onClick={onDistributeTeams}
                                    disabled={!canDistribute}
                                    className="w-full text-sm px-3 py-2 rounded bg-lichess-button hover:bg-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={!canDistribute ? "Requires an even number of players (min 2)" : "Randomly assign all players to teams"}
                                >
                                    Auto-Distribute Teams
                                </button>
                            </div>
                        )}

                        <div className="relative mb-2">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3"><MagnifyingGlassIcon className="w-5 h-5 text-lichess-text-secondary" /></span>
                            <input type="text" value={rosterSearchTerm} onChange={(e) => setRosterSearchTerm(e.target.value)} placeholder="Search roster..."
                                   className="w-full bg-lichess-surface-darker border border-zinc-700 rounded-md py-2 px-3 pl-10 focus:outline-none focus:ring-2 focus:ring-lichess-accent" disabled={players.length === 0} />
                        </div>
                         <ul className="mt-4 space-y-2 max-h-[24rem] overflow-y-auto pr-2">
                             {filteredRoster.map((player) => (
                                 <li key={player.id} className="flex justify-between items-center bg-lichess-surface-darker p-2 rounded-md">
                                     <div className="flex items-center gap-3 flex-wrap">
                                        <span className="font-medium">{player.name} {isRated && player.elo && `(${player.elo})`}</span>
                                        {tournamentSystem === TournamentSystem.TEAM_BATTLE && (
                                            player.teamName === teamAName ? <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-full">{teamAName}</span> :
                                            player.teamName === teamBName ? <span className="text-xs font-bold text-white bg-blue-600 px-2 py-0.5 rounded-full">{teamBName}</span> :
                                            <span className="text-xs font-bold text-lichess-text-secondary bg-zinc-600 px-2 py-0.5 rounded-full">Unassigned</span>
                                        )}
                                    </div>
                                     <div className="flex items-center gap-2 flex-shrink-0">
                                        {tournamentSystem === TournamentSystem.TEAM_BATTLE && (
                                            <>
                                                <button title={`Assign to ${teamAName}`} onClick={() => onSetPlayerTeam(player.id, teamAName)} className="text-xs font-bold px-2 py-1 rounded bg-red-800/70 hover:bg-red-700">A</button>
                                                <button title={`Assign to ${teamBName}`} onClick={() => onSetPlayerTeam(player.id, teamBName)} className="text-xs font-bold px-2 py-1 rounded bg-blue-800/70 hover:bg-blue-700">B</button>
                                                {player.teamName && <button title="Unassign" onClick={() => onSetPlayerTeam(player.id, undefined)} className="text-red-400 hover:text-red-300"><XMarkIcon className="w-4 h-4" /></button>}
                                                <div className="w-px h-5 bg-zinc-600 mx-1"></div>
                                            </>
                                        )}
                                         <button onClick={() => onRemovePlayerFromTournament(player.id)} className="text-red-400 hover:text-red-300 text-sm">← Remove</button>
                                     </div>
                                 </li>
                             ))}
                             {players.length > 0 && filteredRoster.length === 0 && <p className="text-lichess-text-secondary text-center italic py-4">No players match your search.</p>}
                             {players.length === 0 && <p className="text-lichess-text-secondary text-center italic py-4">Add players from the pool to the roster</p>}
                         </ul>
                         {tournamentSystem === TournamentSystem.SWISS && (
                            <div className="mt-4 pt-4 border-t border-zinc-700/50">
                                <label htmlFor="rounds" className="font-medium">Number of Rounds:</label>
                                <input type="number" id="rounds" value={totalRounds} min="1" max="20"
                                       onChange={(e) => setTotalRounds(parseInt(e.target.value, 10))}
                                       className="ml-2 w-20 bg-lichess-surface-darker border border-zinc-700 rounded-md py-1 px-2 focus:outline-none focus:ring-1 focus:ring-lichess-accent" />
                            </div>
                        )}
                        {tournamentSystem === TournamentSystem.ROUND_ROBIN && (
                             <div className="mt-4 p-3 bg-lichess-surface-darker rounded-md border border-zinc-700">
                                <p className="font-medium text-lichess-text-primary">Calculated Rounds: <span className="font-bold text-lg text-lichess-accent">{totalRounds}</span></p>
                            </div>
                        )}
                    </div>
                </div>
        </div>
    );
};


const ReviewStep: React.FC<PlayerSetupProps> = ({
    tournamentTitle, timeControl, tournamentSystem, tournamentType, players, totalRounds, teamAName, teamBName
}) => {
    const isTeamBattle = tournamentSystem === TournamentSystem.TEAM_BATTLE;
    const teamAPlayers = players.filter(p => p.teamName === teamAName);
    const teamBPlayers = players.filter(p => p.teamName === teamBName);

    return (
        <div className="bg-lichess-surface p-8 rounded-lg shadow-xl max-w-2xl mx-auto animate-fade-in">
            <h2 className="text-3xl font-bold text-center mb-6 text-lichess-accent">Ready to Start?</h2>
            <p className="text-center text-lichess-text-secondary mb-8">Review the tournament details below before starting.</p>

            <div className="space-y-4 text-lg">
                <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                    <span className="font-semibold text-lichess-text-secondary">Title:</span>
                    <span className="font-bold text-lichess-text-primary">{tournamentTitle}</span>
                </div>
                 <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                    <span className="font-semibold text-lichess-text-secondary">System:</span>
                    <span className="font-bold text-lichess-text-primary">{tournamentSystem}</span>
                </div>
                 <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                    <span className="font-semibold text-lichess-text-secondary">Time Control:</span>
                    <span className="font-bold text-lichess-text-primary">{timeControl}</span>
                </div>
                
                {isTeamBattle ? (
                     <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                        <span className="font-semibold text-lichess-text-secondary">Teams:</span>
                        <span className="font-bold text-lichess-text-primary">{teamAPlayers.length} vs {teamBPlayers.length} players</span>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                            <span className="font-semibold text-lichess-text-secondary">Players:</span>
                            <span className="font-bold text-lichess-text-primary">{players.length}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-lichess-surface-darker rounded-md">
                            <span className="font-semibold text-lichess-text-secondary">Rounds:</span>
                            <span className="font-bold text-lichess-text-primary">{totalRounds}</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};


const PlayerSetup: React.FC<PlayerSetupProps> = (props) => {
    const [step, setStep] = useState(1);

    const canProceedToStep2 = useMemo(() => {
        return props.tournamentTitle.trim() !== '';
    }, [props.tournamentTitle]);

    const canProceedToStep3 = useMemo(() => {
        if (props.tournamentSystem === TournamentSystem.TEAM_BATTLE) {
            const teamAPlayers = props.players.filter(p => p.teamName === props.teamAName);
            const teamBPlayers = props.players.filter(p => p.teamName === props.teamBName);
            const allAssigned = props.players.every(p => p.teamName);
            return allAssigned && props.players.length > 0 && teamAPlayers.length === teamBPlayers.length;
        }
        return props.players.length >= 2;
    }, [props.players, props.tournamentSystem, props.teamAName, props.teamBName]);

    const renderStepContent = () => {
        switch (step) {
            case 1: return <TournamentDetailsStep {...props} />;
            case 2: return <PlayerManagementStep {...props} />;
            case 3: return <ReviewStep {...props} />;
            default: return <TournamentDetailsStep {...props} />;
        }
    };
    
    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-center space-x-2 md:space-x-4">
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-colors ${step >= 1 ? 'bg-lichess-accent text-black' : 'bg-lichess-button text-lichess-text-secondary'}`}>1</div>
                    <span className={`font-semibold transition-colors ${step >= 1 ? 'text-lichess-text-primary' : 'text-lichess-text-secondary'}`}>Details</span>
                </div>
                <div className={`h-px flex-grow transition-colors ${step > 1 ? 'bg-lichess-accent' : 'bg-lichess-button'}`} style={{ maxWidth: '100px' }}></div>
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-colors ${step >= 2 ? 'bg-lichess-accent text-black' : 'bg-lichess-button text-lichess-text-secondary'}`}>2</div>
                    <span className={`font-semibold transition-colors ${step >= 2 ? 'text-lichess-text-primary' : 'text-lichess-text-secondary'}`}>Roster</span>
                </div>
                 <div className={`h-px flex-grow transition-colors ${step > 2 ? 'bg-lichess-accent' : 'bg-lichess-button'}`} style={{ maxWidth: '100px' }}></div>
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-colors ${step >= 3 ? 'bg-lichess-accent text-black' : 'bg-lichess-button text-lichess-text-secondary'}`}>3</div>
                    <span className={`font-semibold transition-colors ${step >= 3 ? 'text-lichess-text-primary' : 'text-lichess-text-secondary'}`}>Start</span>
                </div>
            </div>

            <div className="mt-8">
                {renderStepContent()}
            </div>

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-zinc-700/50">
                <button
                    onClick={() => setStep(s => s - 1)}
                    disabled={step === 1}
                    className="bg-lichess-button text-lichess-text-primary font-bold py-2 px-4 rounded-md transition duration-300 transform hover:bg-lichess-surface disabled:bg-lichess-surface-darker disabled:text-lichess-text-secondary disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                    Back
                </button>
                
                {step < 3 && (
                    <button
                        onClick={() => setStep(s => s + 1)}
                        disabled={(step === 1 && !canProceedToStep2) || (step === 2 && !canProceedToStep3)}
                        className="bg-lichess-accent text-black font-bold py-2 px-4 rounded-md transition duration-300 transform hover:scale-105 hover:bg-yellow-500 disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
                    >
                        Next
                        <ArrowRightIcon className="w-5 h-5" />
                    </button>
                )}
                
                {step === 3 && (
                    <button
                        onClick={props.onStartTournament}
                        className="bg-green-600 text-white font-bold py-3 px-6 rounded-lg text-lg transition duration-300 transform hover:scale-105 hover:bg-green-500 flex items-center justify-center gap-2"
                    >
                        <PlayIcon className="w-6 h-6" />
                        Start Tournament
                    </button>
                )}
            </div>
        </div>
    );
};

export default PlayerSetup;
