'use client';
import DailyPuzzleFrame from './pack-frame';
import {ScramblesRound, MissingRound, LadderRound} from './word-pack';

export function ScramblesGame() { return <DailyPuzzleFrame id="scrambles" Round={ScramblesRound} />; }
export function MissingGame() { return <DailyPuzzleFrame id="missing" Round={MissingRound} />; }
export function LadderGame() { return <DailyPuzzleFrame id="ladder" Round={LadderRound} />; }
