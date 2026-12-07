'use client';

import {useMemo,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useDailyRound} from '../daily-fifty/shared';
import {MAX_INPUT,passwordChecks,passwordPuzzle} from './password-engine.mjs';
import './password.css';

function rulesFor(p,t,is){
  return [
    t('Notaðu að minnsta kosti sex stafi.','Use at least six characters.'),
    t('Notaðu bara A–Z, a–z, tölustafi eða táknin ! ? + =. Engin bil.','Use only A–Z, a–z, digits, or ! ? + =. No spaces.'),
    t('Settu inn stóran staf og lítinn staf.','Include an uppercase letter and a lowercase letter.'),
    <>{t('Byrjaðu á stöfunum','Start with the stamp')} <code>{p.stamp}</code>.</>,
    <>{t('Settu lausnarorðið í lykilorðið, með lágstöfum.','Add the answer to this clue in lowercase:')} <span className="password-clue">{p.clue[is?'is':'en']}</span></>,
    <>{t('Notaðu nákvæmlega tvo tölustafi sem samtals eru','Use exactly two digits that add up to')} <code>{p.total}</code>.</>,
    t('Settu annan tölustafinn beint fyrir framan lausnarorðið og hinn beint fyrir aftan það.','Put one digit immediately before the clue word and the other immediately after it.'),
    <>{t('Notaðu aðeins tvö tákn, bæði','Use only two symbols, both')} <code>{p.symbol}</code>.</>,
    <>{t('Láttu síðustu þrjá stafina vera lítinn, stóran og sama litla stafinn aftur, eins og','End with a lowercase letter, an uppercase letter, and the same lowercase letter again, like')} <code>aBa</code>.</>,
    <>{t('Nú þarf lykilorðið að vera nákvæmlega','The entire password must now be exactly')} <code>{p.length}</code> {t('stafir.','characters long.')}</>
  ];
}

export default function PasswordRound({id,day}){
  const t=useCopy(), is=useLocale()==='is';
  const p=useMemo(()=>passwordPuzzle(day),[day]);
  const round=useDailyRound(id,day,{unlocked:1});
  const [draft,setDraft]=useState('');
  const [reveal,setReveal]=useState(false);
  if(!round.ready)return <p role="status">{t('Sæki þrautina…','Loading puzzle…')}</p>;
  const done=['solved','ended'].includes(round.status);
  const rules=rulesFor(p,t,is), checks=passwordChecks(draft,p), all=checks.every(Boolean);
  const first=checks.findIndex(pass=>!pass);
  const unlocked=Math.min(rules.length,Math.max(1,Number(round.value?.unlocked)||1,all?rules.length:first+1));
  const passed=checks.filter(Boolean).length;
  const current=first<0?null:first;

  function change(e){
    if(done)return;
    const v=e.target.value.slice(0,MAX_INPUT);
    setDraft(v);
    const i=passwordChecks(v,p).findIndex(ok=>!ok);
    const seen=i<0?rules.length:i+1;
    if(round.status==='new'||seen>unlocked)round.save({unlocked:Math.max(seen,unlocked)},'started');
  }
  function submit(e){
    e.preventDefault();
    if(done||!all)return;
    setDraft('');
    round.save({unlocked:rules.length},'solved');
  }

  return <section className="password-round" aria-label={t('Lykilorðaþraut','Password puzzle')}>
    {round.status==='solved'?<div className="password-finished" role="status"><span aria-hidden="true">✓</span><h2>{t('Þrautin er leyst!','All rules passed!')}</h2><p>{t('Búið í dag. Ný þraut kemur á morgun.','That’s today’s puzzle. There’s a new one tomorrow.')}</p></div>:
    round.status==='ended'?<SolutionReveal focus={reveal}><p>{t('Þetta er eitt lykilorð sem stenst allar reglurnar:','One made-up password that passes every rule:')}</p><p><code className="password-example">{p.example}</code></p><details><summary>{t('Sjá allar reglurnar','See every rule')}</summary><ol>{rules.map((r,i)=><li key={i}>{r}</li>)}</ol></details></SolutionReveal>:
    <>
      <form className="password-desk" onSubmit={submit} autoComplete="off" noValidate>
        <div className="password-desk-top"><label htmlFor="daily-password-entry">{t('Lykilorðið þitt','Your puzzle password')}</label><span className="password-count">{draft.length} {t('stafir','characters')}</span></div>
        <p id="daily-password-notice">{t('Búðu til lykilorð fyrir þrautina. Ekki slá inn lykilorð sem þú notar annars staðar. Leikurinn vistar ekki það sem þú slærð inn.','Make one up for this puzzle. Don’t enter a password you use anywhere else. The game doesn’t save what you type.')}</p>
        <input id="daily-password-entry" type="text" value={draft} onChange={change} maxLength={MAX_INPUT} aria-describedby="daily-password-notice" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} data-1p-ignore data-lpignore="true" />
        <div className="password-desk-bottom"><span role="status">{passed}/{rules.length} {t('reglur standast','rules passed')}</span><button className="fifty-btn" type="submit" data-primary="true" disabled={!all}>{t('Staðfesta','Lock it in')}</button></div>
      </form>
      <div className="password-rule-list">
        <h2>{t('Reglurnar','The rules')} <small>{unlocked}/{rules.length} {t('sýnilegar','revealed')}</small></h2>
        <ol reversed start={unlocked}>{rules.slice(0,unlocked).map((r,i)=>[r,i]).reverse().map(([r,i])=>
          <li key={i} value={i+1} data-state={checks[i]?'passed':i===current?'active':'waiting'}><span className="password-index" aria-hidden="true">{checks[i]?'✓':String(i+1).padStart(2,'0')}</span><span>{r}</span></li>)}</ol>
      </div>
      <div className="password-tools"><GiveUp onConfirm={()=>{setDraft('');setReveal(true);round.save({unlocked:rules.length},'ended');}}/></div>
    </>}
  </section>;
}
