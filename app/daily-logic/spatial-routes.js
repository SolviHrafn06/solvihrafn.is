'use client';
import DailyPuzzleFrame from './pack-frame';
import {MinesRound, QueensRound, BridgesRound} from './spatial-pack';

export function MinesGame() { return <DailyPuzzleFrame id="mines" Round={MinesRound} />; }
export function QueensGame() { return <DailyPuzzleFrame id="queens" Round={QueensRound} />; }
export function BridgesGame() { return <DailyPuzzleFrame id="bridges" Round={BridgesRound} />; }
