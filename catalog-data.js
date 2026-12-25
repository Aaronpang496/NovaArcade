// NovaArcade Catalog Data
// Updated with raw.githubusercontent.com image URLs

const DEFAULT_GAMES = [
{id:'velocity-zero',title:'Velocity Zero',url:'https://aaronpang496.github.io/Velocity-Zero/',icon:'./covers/velocity-zero.webp',category:'Racing & Vehicles',featured:true,likes:428,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'chop-chop-kitchen',title:'Chop Chop Kitchen',url:'https://aaronpang496.github.io/Chop-Chop-Kitchen/',icon:'./covers/chop-chop-kitchen.webp',category:'Sandbox & Sim',featured:false,likes:312,rating:4.5,isCustom:false,developer:'Aaron Pang'},
{id:'grapple-escape',title:'Grapple Escape',url:'https://aaronpang496.github.io/Grapple-Escape/',icon:'./covers/grapple-escape.webp',category:'Action',featured:false,likes:356,rating:4.6,isCustom:false,developer:'Aaron Pang'},
{id:'zombie-survival',title:'Zombie Survival',url:'https://aaronpang496.github.io/Zombie-Survival/',icon:'./covers/zombie-survival.webp',category:'Action',featured:true,likes:540,rating:4.9,isCustom:false,developer:'Aaron Pang'},
{id:'city-bus',title:'City Bus',url:'https://aaronpang496.github.io/City-bus/',icon:'./covers/city-bus.webp',category:'Racing & Vehicles',featured:false,likes:234,rating:4.3,isCustom:false,developer:'Aaron Pang'},
{id:'neon-dodger',title:'Neon Dodger',url:'https://aaronpang496.github.io/Neon-Dodger/',icon:'./covers/neon-dodger.webp',category:'Action',featured:false,likes:389,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'gravity-runner',title:'Gravity Runner',url:'https://aaronpang496.github.io/Gravity-Runner/',icon:'./covers/gravity-runner.webp',category:'Action',featured:false,likes:318,rating:4.4,isCustom:false,developer:'Aaron Pang'},
{id:'flight-simulator',title:'Flight Simulator',url:'https://aaronpang496.github.io/flight-simulator/',icon:'./covers/flight-simulator.webp',category:'Racing & Vehicles',featured:false,likes:472,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'perfect-circle',title:'Perfect Circle',url:'https://aaronpang496.github.io/perfect-circle/',icon:'./covers/perfect-circle.webp',category:'Puzzle & Strategy',featured:false,likes:279,rating:4.5,isCustom:false,developer:'Aaron Pang'},
{id:'chess-royal',title:'Chess Royal',url:'https://aaronpang496.github.io/Chess-Royal/',icon:'./covers/chess-royal.webp',category:'Puzzle & Strategy',featured:false,likes:410,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'pixel-chaos',title:'Pixel Chaos',url:'https://aaronpang496.github.io/Pixel-chaos/',icon:'./covers/pixel-chaos.webp',category:'Sandbox & Sim',featured:true,likes:495,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'campfire-nights',title:'Campfire Nights',url:'https://aaronpang496.github.io/Firewood-marsh/',icon:'./covers/campfire-nights.webp',category:'Sandbox & Sim',featured:false,likes:120,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'midnight-convenience',title:'Midnight Convenience',url:'https://aaronpang496.github.io/MIDNIGHT-CONVENIENCE/',icon:'./covers/midnight-convenience.webp',category:'Sandbox & Sim',featured:false,likes:110,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'ghost-hunt-ecto-manor',title:'Ghost Hunt at Ecto Manor 3D',url:'https://aaronpang496.github.io/Ghost-Hunt-at-Ecto-Manor/',icon:'./covers/ghost-hunt-ecto-manor.webp',category:'Action',featured:false,likes:150,rating:4.9,isCustom:false,developer:'Aaron Pang'},
{id:'super-squish-pop-jelly',title:'Super Squish Cozy Pop Jelly',url:'https://aaronpang496.github.io/pop-jelly/',icon:'./covers/super-squish-pop-jelly.webp',category:'Sandbox & Sim',featured:false,likes:130,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'2048',title:'2048',url:'https://aaronpang496.github.io/2048/',icon:'./covers/2048.webp',category:'Puzzle & Strategy',featured:false,likes:1205,rating:4.9,isCustom:false,developer:'Aaron Pang'},
];

const CATEGORIES = ['All Games','Favorites','Recent','Action','Racing & Vehicles','Puzzle & Strategy','Sandbox & Sim','Community Live'];

// Expose globally for browser scripts
if (typeof window !== 'undefined') {
  window.DEFAULT_GAMES = DEFAULT_GAMES;
  window.CATEGORIES = CATEGORIES;
}
