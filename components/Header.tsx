import React from 'react';
import { ChessIcon } from './icons/ChessIcon';

const Header: React.FC = () => {
    return (
        <header className="bg-lichess-surface-darker shadow-lg border-b border-zinc-700/50 sticky top-0 z-40">
            <div className="container mx-auto px-4 md:px-8 py-3 flex items-center justify-center max-w-7xl">
                 <div className="flex items-center">
                    <ChessIcon className="h-9 w-9 text-lichess-accent mr-3" />
                    <h1 className="text-xl md:text-2xl font-bold tracking-wider text-lichess-text-primary">
                        Chess Tournament Simulator
                    </h1>
                 </div>
            </div>
        </header>
    );
};

export default Header;