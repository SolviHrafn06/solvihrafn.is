import { SiteHeader, SiteFooter } from '../experience';
import NumbersGame from './game';
import './numbers.css';

export const metadata = {
  title: 'Náðu tölunni',
  description: 'Notaðu sex tölur til að búa til tölu dagsins eða komast sem næst henni.',
  alternates: { canonical: '/nadu-tolunni/' },
};

export default function Page() {
  return <><SiteHeader /><main id="main" className="numbers-main wrap"><NumbersGame /></main><SiteFooter /></>;
}
