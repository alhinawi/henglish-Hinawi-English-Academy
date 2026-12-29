import React from 'react';

// Keep original wording while isolating English examples inside RTL guidance.
// Explicit spaces around each isolated run: an inline-block trims its own
// leading/trailing space, so margins alone leave the Arabic glued to the Latin.
export function ScenarioTipText({text}:{text:string}) {
 if(!/[\u0600-\u06ff]/.test(text)) return <span data-scenario-tip-text>{text}</span>;
 return <span data-scenario-tip-text>{text.split(/("[^"]+"|[A-Za-z][A-Za-z0-9\s.,!?'’():-]*)/g).map((part,index)=>{
   if(!/[A-Za-z]/.test(part)) return <React.Fragment key={index}>{part}</React.Fragment>;
   const run = part.trim();
   if(!run) return <React.Fragment key={index}>{' '}</React.Fragment>;
   return <React.Fragment key={index}>{' '}<bdi lang="en" dir="ltr" className="mx-1 inline-block max-w-full rounded border border-amber-200/20 bg-amber-200/5 px-1 align-top text-left [overflow-wrap:anywhere]">{run}</bdi>{' '}</React.Fragment>;
 })}</span>;
}
