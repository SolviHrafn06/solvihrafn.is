import DailyHome from '../../daily-home';
const languages = {en: '/', is: '/is/', 'x-default': '/'};
export const metadata = {title: 'Daglegir leikir', description: 'Nýjar þrautir á íslensku á hverjum degi.', alternates: {canonical: '/is/', languages}};
export default function Page(){return <DailyHome locale="is"/>;}
