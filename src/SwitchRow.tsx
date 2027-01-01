import React from 'react';
/** Przełącznik z opisem, wspólny dla ustawień i meczu. */
export function SwitchRow({on,set,title,text}:{on:boolean;set:(on:boolean)=>void;title:string;text:string}){return <label className="switch"><input type="checkbox" checked={on} onChange={e=>set(e.target.checked)}/><span><b>{title}</b><small>{text}</small></span></label>}
