import React from 'react';

// Keep original wording while isolating English examples inside RTL guidance.
// The run's own spaces stay outside the box: an inline-block trims its leading
// and trailing space, which used to glue the Arabic straight onto the Latin.
export function ScenarioTipText({text}:{text:string}) {
 if(!/[\u0600-\u06ff]/.test(text)) return <span data-scenario-tip-text>{text}</span>;
 return <span data-scenario-tip-text>{text.split(/("[^"]+"|[A-Za-z][A-Za-z0-9\s.,!?'’():-]*)/g).map((part,index)=>{
   if(!/[A-Za-z]/.test(part)) return <React.Fragment key={index}>{part}</React.Fragment>;
   const run = part.trim();
   if(!run) return <React.Fragment key={index}>{part}</React.Fragment>;
   const lead = part.slice(0, part.length - part.trimStart().length);
   const trail = part.slice(part.trimEnd().length);
   return <React.Fragment key={index}>{lead}<bdi key={index} lang="en" dir="ltr" className="mx-1 inline-block max-w-full rounded border border-amber-200/20 bg-amber-200/5 px-1 align-top text-left [overflow-wrap:anywhere]">{run}</bdi>{trail}</React.Fragment>;
 })}</span>;
}
