'use client';
import DailyPuzzleFrame from './pack-frame';
import {TotalsRound, BalanceRound, BinaryRound} from './number-pack';

export function TotalsGame() { return <DailyPuzzleFrame id="totals" Round={TotalsRound} />; }
export function BalanceGame() { return <DailyPuzzleFrame id="balance" Round={BalanceRound} />; }
export function BinaryGame() { return <DailyPuzzleFrame id="binary" Round={BinaryRound} />; }
