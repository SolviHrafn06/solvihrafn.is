import { adsenseVerification } from '../adsense-verification.mjs';
import DailyHome from '../daily-home';
const languages = {en: '/', is: '/is/', 'x-default': '/'};
export const metadata = {
  title: 'Free Daily Games Online',
  description: 'Play free daily games online: Sudoku, mini golf, chess puzzles, a Wikipedia race and more. New puzzles every day.',
  alternates: { canonical: '/', languages },
  other: adsenseVerification(process.env.ADSENSE_PUBLISHER_ID ?? "ca-pub-3389528889270365"),
};
export default function Page(){return <DailyHome locale="en"/>;}
