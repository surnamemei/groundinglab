export function art(i:number){
const drawing=[
'<rect x="16" y="17" width="77" height="54" rx="6" fill="#fff"/><path d="M16 30H93M24 23h1m5 0h1m5 0h1M29 41l8 6-8 6m13 0h11"/><circle cx="82" cy="56" r="21" fill="#ffd7bf"/><path d="M82 43v14l9 5M76 31h12m-6 0v4M101 28l5-6m0 15 7-2"/>',
'<path d="M31 24h62q9 0 9 9v24q0 9-9 9H80l-2 11-15-11H31z" fill="#fdccaf"/><path d="M25 12h53q10 0 10 10v21q0 10-10 10H49L32 65V53h-7q-10 0-10-10V22q0-10 10-10z" fill="white"/><path d="M28 26h37M28 36h23"/><circle cx="78" cy="45" r="15" fill="#ff9464"/><path d="M71 45l5 5 9-11M98 14l4-6m1 14 8-2"/>',
'<rect x="24" y="12" width="55" height="63" rx="4" fill="#b7e4d8" transform="rotate(-9 51 43)"/><rect x="30" y="10" width="55" height="62" rx="4" fill="white"/><path d="M40 24h30M40 34h20M40 44h12M40 54h9"/><path d="M81 26q10 8 22 9 0 33-22 43-22-10-22-43 12-1 22-9z" fill="#8dd8c3"/><path d="M71 50l7 7 14-16M96 20l5-7m2 13 7-2"/>'
][i]
return '<svg aria-hidden="true" viewBox="0 0 120 88" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><ellipse cx="60" cy="77" rx="45" ry="4" fill="#192f4712" stroke="none"/>'+drawing+'</svg>'
}
