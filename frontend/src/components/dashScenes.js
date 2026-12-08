// Illustrated scenes for the dashboard banner loop.
// All six share one drawing set (gradients, glow filter, tiles) defined once here.
// The drawings use warm colours; banner.css turns them blue with a CSS filter.
// This is a fixed string written by us (no user data), so it is safe to insert as markup.

const tile = (x, y, icon) =>
  `<use href="#tl" x="${x}" y="${y}"/><use href="#${icon}" x="${x + 12}" y="${y + 12}"/>`;

const icon = (id, inner) =>
  `<g id="${id}" fill="none" stroke="#ffb38a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;

export const SCENES = [
  { id: "s1", label: "Robot coding" },
  { id: "s2", label: "Code editor" },
  { id: "s3", label: "Desktop computer" },
  { id: "s4", label: "Hackathon timer" },
  { id: "s5", label: "Gaming controller" },
  { id: "s6", label: "Cybersecurity shield" },
];

export const SPRITE = `<defs>
<radialGradient id="eg" cx="50%" cy="48%" r="50%"><stop offset="0" stop-color="#ff7a59" stop-opacity=".6"/><stop offset=".6" stop-color="#ff7a59" stop-opacity=".12"/><stop offset="1" stop-color="#ff7a59" stop-opacity="0"/></radialGradient>
<linearGradient id="em" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8f2"/><stop offset=".55" stop-color="#dccbbd"/><stop offset="1" stop-color="#a39284"/></linearGradient>
<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1713"/><stop offset="1" stop-color="#100908"/></linearGradient>
<linearGradient id="gl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>
<radialGradient id="gd"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<filter id="gw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<g id="bd"><circle cx="220" cy="195" r="200" fill="url(#eg)"/><circle cx="220" cy="195" r="172" fill="none" stroke="#ff9a76" stroke-opacity=".28"/><circle cx="220" cy="195" r="132" fill="none" stroke="#ff9a76" stroke-opacity=".2" stroke-dasharray="3 7"/><g fill="#ffb38a"><circle cx="70" cy="70" r="2.5" opacity=".7"/><circle cx="392" cy="150" r="2" opacity=".6"/><circle cx="48" cy="250" r="3" opacity=".5"/><circle cx="400" cy="330" r="2.5" opacity=".6"/><circle cx="120" cy="368" r="2" opacity=".5"/><circle cx="330" cy="30" r="2" opacity=".7"/></g></g>
<ellipse id="sh" cx="220" cy="376" rx="140" ry="13" fill="url(#gd)"/>
<g id="tl"><rect width="54" height="54" rx="15" fill="url(#gl2)" stroke="#ff9a76" stroke-opacity=".5"/><rect x="1" y="1" width="52" height="26" rx="14" fill="#fff" fill-opacity=".05"/></g>
${icon("i-tr", '<path d="M4 0h16v8a8 8 0 0 1-16 0z"/><path d="M12 16v6M7 26h10"/>')}
${icon("i-gp", '<rect y="3" width="30" height="20" rx="10"/><path d="M9 9v8M5 13h8M21 11h.01M24 15h.01"/>')}
${icon("i-cd", '<path d="M8 4L2 10l6 6M16 4l6 6-6 6M14 2l-4 16"/>')}
${icon("i-bz", '<path d="M14 0L4 14h8l-2 12 12-16h-8z"/>')}
${icon("i-mn", '<rect y="2" width="28" height="18" rx="3"/><path d="M9 26h10M14 20v6"/>')}
${icon("i-ch", '<rect x="5" y="5" width="16" height="16" rx="3"/><path d="M9 1v4M17 1v4M9 21v4M17 21v4M1 9h4M1 17h4M21 9h4M21 17h4"/>')}

<symbol id="s1" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<path d="M165 200L118 285M275 200L322 285" stroke="#cdbcae" stroke-width="20" stroke-linecap="round"/><rect x="213" y="132" width="14" height="44" rx="6" fill="#8d7c70"/>
<rect x="155" y="170" width="130" height="110" rx="32" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><path d="M172 190q48-14 96 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="198" y="196" width="44" height="44" rx="12" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".5"/>
<g filter="url(#gw)"><path d="M212 208l-9 10 9 10M228 208l9 10-9 10" stroke="#ff8a65" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><line x1="220" y1="48" x2="220" y2="28" stroke="#c9b8ab" stroke-width="3"/><circle cx="220" cy="24" r="6" fill="#ff7a59"/></g>
<rect x="156" y="82" width="14" height="26" rx="6" fill="#2a1d19"/><rect x="270" y="82" width="14" height="26" rx="6" fill="#2a1d19"/>
<rect x="170" y="48" width="100" height="92" rx="28" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><path d="M186 58q34-8 68 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="184" y="64" width="72" height="54" rx="16" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".4"/>
<g filter="url(#gw)"><circle cx="205" cy="90" r="6" fill="#ff8a65"/><circle cx="235" cy="90" r="6" fill="#ff8a65"/><path d="M214 104q6 5 12 0" stroke="#ff8a65" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
<rect x="112" y="262" width="216" height="96" rx="10" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".7"/>
<g filter="url(#gw)"><rect x="128" y="278" width="60" height="6" rx="3" fill="#ff8a65"/><rect x="128" y="292" width="110" height="6" rx="3" fill="#ffd2bd"/><rect x="144" y="306" width="80" height="6" rx="3" fill="#ffb38a"/><rect x="128" y="334" width="50" height="6" rx="3" fill="#ff8a65"/></g>
<path d="M92 358h256l-14 16H106z" fill="url(#em)"/><circle cx="118" cy="285" r="12" fill="#efe3d9"/><circle cx="322" cy="285" r="12" fill="#efe3d9"/>
${tile(352, 56, "i-tr")}${tile(30, 120, "i-gp")}${tile(352, 228, "i-cd")}</symbol>

<symbol id="s2" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<rect x="70" y="78" width="300" height="240" rx="18" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".7"/><path d="M70 108h300" stroke="#ff9a76" stroke-opacity=".3"/><rect x="71" y="79" width="298" height="28" rx="17" fill="#fff" fill-opacity=".05"/>
<circle cx="92" cy="93" r="5" fill="#ff7a59"/><circle cx="110" cy="93" r="5" fill="#ffb38a"/><circle cx="128" cy="93" r="5" fill="#ffd2bd"/>
<g filter="url(#gw)"><path d="M96 138l12 9-12 9" stroke="#ff8a65" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="120" y="143" width="96" height="8" rx="4" fill="#ffd2bd"/><rect x="96" y="168" width="70" height="8" rx="4" fill="#ff8a65"/><rect x="174" y="168" width="110" height="8" rx="4" fill="#ffd2bd" opacity=".8"/><rect x="112" y="188" width="90" height="8" rx="4" fill="#ffb38a"/><rect x="210" y="188" width="60" height="8" rx="4" fill="#ff8a65"/><rect x="112" y="208" width="140" height="8" rx="4" fill="#ffd2bd" opacity=".6"/><rect x="96" y="228" width="50" height="8" rx="4" fill="#ff8a65"/><rect x="154" y="228" width="120" height="8" rx="4" fill="#ffb38a"/><rect x="96" y="268" width="34" height="8" rx="4" fill="#ff8a65"/><rect x="96" y="288" width="10" height="18" rx="2" fill="#ff7a59"/></g>
${tile(356, 12, "i-bz")}${tile(12, 150, "i-ch")}${tile(360, 332, "i-tr")}</symbol>

<symbol id="s3" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<rect x="40" y="176" width="52" height="128" rx="12" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><g filter="url(#gw)"><circle cx="66" cy="200" r="7" fill="#ff7a59"/></g><path d="M52 232h28M52 244h28M52 256h28" stroke="#8d7c70" stroke-width="3" stroke-linecap="round"/>
<rect x="112" y="70" width="256" height="170" rx="14" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><rect x="124" y="82" width="232" height="146" rx="8" fill="url(#sg)"/>
<g filter="url(#gw)"><rect x="138" y="98" width="70" height="8" rx="4" fill="#ff8a65"/><rect x="144" y="198" width="14" height="20" rx="3" fill="#ffb38a"/><rect x="176" y="184" width="14" height="34" rx="3" fill="#ff8a65"/><rect x="208" y="172" width="14" height="46" rx="3" fill="#ffb38a"/><rect x="240" y="190" width="14" height="28" rx="3" fill="#ff8a65"/><rect x="272" y="164" width="14" height="54" rx="3" fill="#ffb38a"/><rect x="304" y="178" width="14" height="40" rx="3" fill="#ff8a65"/></g>
<rect x="138" y="116" width="100" height="40" rx="8" fill="#ff7a59" fill-opacity=".25" stroke="#ff9a76" stroke-opacity=".5"/><rect x="248" y="116" width="94" height="40" rx="8" fill="#ffd2bd" fill-opacity=".12" stroke="#ff9a76" stroke-opacity=".3"/>
<path d="M214 240h52l8 34h-68z" fill="#b9a89b"/><rect x="190" y="274" width="100" height="10" rx="5" fill="url(#em)"/>
<rect x="130" y="310" width="210" height="40" rx="10" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".5"/><path d="M146 324h178M146 337h178" stroke="#ffd2bd" stroke-opacity=".6" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 7"/><rect x="362" y="312" width="26" height="38" rx="13" fill="url(#em)"/>
${tile(22, 60, "i-ch")}${tile(366, 8, "i-cd")}${tile(360, 236, "i-gp")}</symbol>

<symbol id="s4" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<circle cx="220" cy="185" r="100" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".3" stroke-width="10"/><g filter="url(#gw)"><circle cx="220" cy="185" r="100" fill="none" stroke="#ff7a59" stroke-width="10" stroke-linecap="round" stroke-dasharray="440 628" transform="rotate(-90 220 185)"/></g>
<text x="220" y="203" text-anchor="middle" font-family="Outfit,sans-serif" font-size="62" font-weight="600" fill="#fdf1ea">48h</text><text x="220" y="232" text-anchor="middle" font-family="Inter,sans-serif" font-size="15" fill="#c9b8ab">to build it</text>
<rect x="52" y="276" width="96" height="58" rx="6" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".7"/><path d="M44 334h112l-8 12H52z" fill="url(#em)"/><g filter="url(#gw)"><rect x="64" y="290" width="40" height="5" rx="2.5" fill="#ff8a65"/><rect x="64" y="302" width="64" height="5" rx="2.5" fill="#ffd2bd"/></g>
<rect x="292" y="276" width="96" height="58" rx="6" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".7"/><path d="M284 334h112l-8 12h-96z" fill="url(#em)"/><g filter="url(#gw)"><rect x="304" y="290" width="40" height="5" rx="2.5" fill="#ff8a65"/><rect x="304" y="302" width="64" height="5" rx="2.5" fill="#ffd2bd"/></g>
${tile(352, 40, "i-bz")}${tile(30, 70, "i-tr")}${tile(360, 190, "i-cd")}</symbol>

<symbol id="s5" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<path d="M118 150a102 102 0 0 1 204 0" stroke="url(#em)" stroke-width="14" fill="none" stroke-linecap="round"/><rect x="100" y="132" width="32" height="64" rx="12" fill="#2a1d19" stroke="#ff9a76" stroke-opacity=".7" stroke-width="2"/><rect x="308" y="132" width="32" height="64" rx="12" fill="#2a1d19" stroke="#ff9a76" stroke-opacity=".7" stroke-width="2"/>
<rect x="80" y="210" width="280" height="130" rx="64" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><path d="M110 236q110-26 220 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M150 252v50M125 277h50" stroke="#1a1110" stroke-width="15" stroke-linecap="round"/>
<g filter="url(#gw)"><circle cx="290" cy="257" r="12" fill="#ff7a59"/><circle cx="314" cy="277" r="12" fill="#ffb38a"/><circle cx="290" cy="297" r="12" fill="#ff7a59"/><circle cx="266" cy="277" r="12" fill="#ffd2bd"/><circle cx="220" cy="250" r="8" fill="#ff7a59"/></g>
<circle cx="200" cy="306" r="15" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".5"/><circle cx="240" cy="306" r="15" fill="url(#sg)" stroke="#ff9a76" stroke-opacity=".5"/>
${tile(352, 40, "i-tr")}${tile(30, 60, "i-mn")}${tile(366, 236, "i-bz")}${tile(14, 290, "i-ch")}</symbol>

<symbol id="s6" viewBox="0 0 440 400"><use href="#bd"/><use href="#sh"/>
<path d="M220 60L330 100v90c0 80-50 130-110 160-60-30-110-80-110-160v-90z" fill="url(#em)" stroke="#fff" stroke-opacity=".4"/><path d="M220 90L304 120v70c0 62-38 102-84 126-46-24-84-64-84-126v-70z" fill="url(#sg)"/>
<g filter="url(#gw)" stroke="#ff9a76" stroke-opacity=".7" fill="none" stroke-width="2"><path d="M150 140h26l10 10M290 140h-26l-10 10M150 250h22l12-12M290 250h-22l-12-12"/></g>
<g filter="url(#gw)"><path d="M198 190v-18a22 22 0 0 1 44 0v18" stroke="#ffd2bd" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="184" y="190" width="72" height="62" rx="12" fill="#ff7a59"/></g><circle cx="220" cy="216" r="7" fill="#2a0f08"/><rect x="216" y="220" width="8" height="18" rx="3" fill="#2a0f08"/>
${tile(350, 60, "i-ch")}${tile(30, 100, "i-bz")}${tile(356, 260, "i-cd")}</symbol>
</defs>`;
