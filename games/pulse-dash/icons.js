const glyphs={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 sound:'M2 9h4l6-5v16l-6-5H2zM16 8q4 4 0 8M19 5q7 7 0 14',
 muted:'M2 9h4l6-5v16l-6-5H2zM16 9l6 6m0-6-6 6',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 gear:'M10 2h4l.7 3 2.4 1.2L20 5l2 4-2.3 2v2L22 15l-2 4-3-1.1-2.3 1.2L14 22h-4l-.8-3-2.4-1.1L4 19l-2-4 2.4-2v-2L2 9l2-4 3 1.1L9.2 5ZM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 pause:'M8 5v14M16 5v14',
 camera:'M2 7q0-2 2-2h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM16 10l6-4v12l-6-4',
 pad:'M8 6h8q4 0 5 5l1 6q0 5-6 0H8q-6 5-6 0l1-6q1-5 5-5ZM6 12h4m-2-2v4m7-1h.2m2.8-2h.2',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 trophy:'M6 3h12v5q0 8-6 8T6 8ZM5 6H2q0 7 5 7m12-7h3q0 7-5 7M12 16v5m-5 0h10',
 close:'M5 5l14 14M5 19L19 5',next:'M8 5l7 7-7 7',
 coin:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M14 6l-6 7h5l-3 5',
 left:'M20 12H4l7-7m-7 7 7 7',right:'M4 12h16l-7-7m7 7-7 7',center:'M2 12h6l-4-4m4 4-4 4m18-4h-6l4-4m-4 4 4 4M12 4v16',
 slash:'M21 2Q19 18 2 21Q15 15 21 2ZM3 10h5M5 5l3 2M13 2v3',
 shield:'M12 2q4 3 9 3 0 13-9 17Q3 18 3 5q5 0 9-3ZM8 12l3 3 5-6',
 blast:'M16 2l-6 8h8L7 22l3-8H3L14 2ZM2 6h4m11 12h5'
};
const poses={
 run:[15,4,'M14 8l-4 6 5 2-1 5M10 14l-4 4-4-2M6 10l4-3 5 1 3 4 4-2'],
 jump:[12,4,'M4 2l3 6h10l3-6M12 8v6l-6 2 4 5M12 14l6 2-3 5'],
 duck:[13,9,'M2 3h20M13 13l-6 3 9 1-5 5h6M12 13l4 1 4-3'],
 punchL:[14,5,'M14 9l-3 6 5 6M11 15l-4 6M2 8l11 1 6 4 1-5M2 6v4'],
 punchR:[10,5,'M10 9l3 6-5 6M13 15l4 6M22 8l-11 1-6 4-1-5M22 6v4'],
 kick:[7,4,'M8 8l3 6-4 7M11 14l5-2 6-6M2 12l5-4 7 1 1-4'],
 charge:[12,6,'M4 2l3 9h10l3-9M12 10v5l-4 7M12 15l4 7'],
};
export function icon(name){
  const pose=poses[name];
  const body=name==='heart'?'<path d="M12 21L3 12C-2 4 7-1 12 6C17-1 26 4 21 12Z" fill="currentColor" stroke="#fff0ee" stroke-width="1.5"/>':
    (pose?'<circle cx="'+pose[0]+'" cy="'+pose[1]+'" r="2.5" stroke="none" fill="currentColor"/>':'')+
    '<path d="'+(pose?pose[2]:glyphs[name])+'"/>';
  return '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(pose?2.6:name==='pause'?5:2.2)+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg></i>';
}
