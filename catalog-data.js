// NovaArcade Catalog Data
// Updated with raw.githubusercontent.com image URLs

const DEFAULT_GAMES = [
{id:'velocity-zero',title:'Velocity Zero',url:'https://aaronpang496.github.io/Velocity-Zero/',icon:'https://i.postimg.cc/ydLWbrRS/IMG-5360.png',category:'Racing & Vehicles',featured:true,likes:428,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'chop-chop-kitchen',title:'Chop Chop Kitchen',url:'https://aaronpang496.github.io/Chop-Chop-Kitchen/',icon:'https://i.postimg.cc/k4G7BMVx/IMG-5361.jpg',category:'Sandbox & Sim',featured:false,likes:312,rating:4.5,isCustom:false,developer:'Aaron Pang'},
{id:'grapple-escape',title:'Grapple Escape',url:'https://aaronpang496.github.io/Grapple-Escape/',icon:'https://i.postimg.cc/CK1KfsXb/IMG-5362.png',category:'Action',featured:false,likes:356,rating:4.6,isCustom:false,developer:'Aaron Pang'},
{id:'zombie-survival',title:'Zombie Survival',url:'https://aaronpang496.github.io/Zombie-Survival/',icon:'https://i.postimg.cc/qq2S7WGh/IMG-5342.jpg',category:'Action',featured:true,likes:540,rating:4.9,isCustom:false,developer:'Aaron Pang'},
{id:'city-bus',title:'City Bus',url:'https://aaronpang496.github.io/City-bus/',icon:'https://i.postimg.cc/Bb2kvRCK/IMG-5341.jpg',category:'Racing & Vehicles',featured:false,likes:234,rating:4.3,isCustom:false,developer:'Aaron Pang'},
{id:'neon-dodger',title:'Neon Dodger',url:'https://aaronpang496.github.io/Neon-Dodger/',icon:'https://i.postimg.cc/PJzH7C9B/IMG-5363.png',category:'Action',featured:false,likes:389,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'gravity-runner',title:'Gravity Runner',url:'https://aaronpang496.github.io/Gravity-Runner/',icon:'https://i.postimg.cc/d3HSBGt8/IMG-5395.jpg',category:'Action',featured:false,likes:318,rating:4.4,isCustom:false,developer:'Aaron Pang'},
{id:'flight-simulator',title:'Flight Simulator',url:'https://aaronpang496.github.io/flight-simulator/',icon:'https://i.postimg.cc/JnfSMRjZ/IMG-5339.jpg',category:'Racing & Vehicles',featured:false,likes:472,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'perfect-circle',title:'Perfect Circle',url:'https://aaronpang496.github.io/perfect-circle/',icon:'https://i.postimg.cc/0jp55r4G/IMG-5368.png',category:'Puzzle & Strategy',featured:false,likes:279,rating:4.5,isCustom:false,developer:'Aaron Pang'},
{id:'chess-royal',title:'Chess Royal',url:'https://aaronpang496.github.io/Chess-Royal/',icon:'https://i.postimg.cc/Vvjss5hM/IMG-5373.png',category:'Puzzle & Strategy',featured:false,likes:410,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'pixel-chaos',title:'Pixel Chaos',url:'https://aaronpang496.github.io/Pixel-chaos/',icon:'https://i.postimg.cc/Pxb27F1P/IMG-5686.jpg',category:'Sandbox & Sim',featured:true,likes:495,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'campfire-nights',title:'Campfire Nights',url:'https://aaronpang496.github.io/Firewood-marsh/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5794.jpeg',category:'Sandbox & Sim',featured:false,likes:120,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'midnight-convenience',title:'Midnight Convenience',url:'https://aaronpang496.github.io/MIDNIGHT-CONVENIENCE/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5795.jpeg',category:'Sandbox & Sim',featured:false,likes:110,rating:4.7,isCustom:false,developer:'Aaron Pang'},
{id:'ghost-hunt-ecto-manor',title:'Ghost Hunt at Ecto Manor 3D',url:'https://aaronpang496.github.io/Ghost-Hunt-at-Ecto-Manor/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5792.jpeg',category:'Action',featured:false,likes:150,rating:4.9,isCustom:false,developer:'Aaron Pang'},
{id:'super-squish-pop-jelly',title:'Super Squish Cozy Pop Jelly',url:'https://aaronpang496.github.io/pop-jelly/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5793.jpeg',category:'Sandbox & Sim',featured:false,likes:130,rating:4.8,isCustom:false,developer:'Aaron Pang'},
{id:'bloxd-io',title:'Bloxd.io',url:'https://bloxd.io/',icon:'https://i.postimg.cc/wvC4JVWx/IMG-5421.png',category:'Sandbox & Sim',featured:false,likes:892,rating:4.9,isCustom:false,developer:'Arthur'},
{id:'smashkarts-io',title:'Smash Karts',url:'https://smashkarts.io/',icon:'https://i.postimg.cc/0QTXmfV4/IMG-5413.jpg',category:'Racing & Vehicles',featured:false,likes:754,rating:4.8,isCustom:false,developer:'Tall Team'},
{id:'florr-io',title:'Florr.io',url:'https://florr.io/',icon:'https://i.postimg.cc/j5p3NX8S/IMG-5419.jpg',category:'Action',featured:false,likes:621,rating:4.7,isCustom:false,developer:'Matheus Valadares'},
{id:'slowroads-io',title:'Slow Road',url:'https://slowroads.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5796.jpeg',category:'Racing & Vehicles',featured:false,likes:430,rating:4.6,isCustom:false,developer:'Ian MacLarty'},
{id:'garticphone',title:'Gartic Phone',url:'https://garticphone.com/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5797.jpeg',category:'Puzzle & Strategy',featured:false,likes:910,rating:4.9,isCustom:false,developer:'Gartic'},
{id:'skribbl-io',title:'Skribbl.io',url:'https://skribbl.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5798.jpeg',category:'Puzzle & Strategy',featured:false,likes:845,rating:4.8,isCustom:false,developer:'ticed35'},
{id:'2048',title:'2048',url:'https://aaronpang496.github.io/2048/',icon:'https://i.postimg.cc/Y95Dg3XB/IMG-5417.png',category:'Puzzle & Strategy',featured:false,likes:1205,rating:4.9,isCustom:false,developer:'Aaron Pang'},
{id:'sandspiel',title:'Sandspiel',url:'https://sandspiel.club/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5799.jpeg',category:'Sandbox & Sim',featured:false,likes:345,rating:4.4,isCustom:false,developer:'Max Bittker'},
{id:'infinite-craft',title:'Infinite Craft',url:'https://neal.fun/infinite-craft/',icon:'https://i.postimg.cc/DZz6N13X/IMG-5435.jpg',category:'Puzzle & Strategy',featured:false,likes:1340,rating:4.9,isCustom:false,developer:'Neal Agarwal'},
{id:'arras-io',title:'Arras.io',url:'https://arras.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5800.png',category:'Action',featured:false,likes:432,rating:4.5,isCustom:false,developer:'M28'},
{id:'territorial-io',title:'Territorial.io',url:'https://territorial.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5801.jpeg',category:'Puzzle & Strategy',featured:false,likes:654,rating:4.7,isCustom:false,developer:'Cyborg'},
{id:'evoworld-io',title:'EvoWorld.io',url:'https://evoworld.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5802.jpeg',category:'Action',featured:false,likes:321,rating:4.4,isCustom:false,developer:'EvoWorld'},
{id:'mope-io',title:'Mope.io',url:'https://mope.io/',icon:'https://i.postimg.cc/FKwbT8pB/IMG-5442.jpg',category:'Action',featured:false,likes:567,rating:4.6,isCustom:false,developer:'Mope.io Team'},
{id:'deeeep-io',title:'Deeeep.io',url:'https://deeeep.io/',icon:'https://i.postimg.cc/25gd0MGX/IMG-5443.jpg',category:'Action',featured:false,likes:489,rating:4.6,isCustom:false,developer:'M28'},
{id:'ev-io',title:'Ev.io',url:'https://ev.io/',icon:'https://i.postimg.cc/s2bPTqKs/IMG-5447.jpg',category:'Action',featured:false,likes:834,rating:4.8,isCustom:false,developer:'Addicting Games'},
{id:'powerline-io',title:'Powerline.io',url:'https://powerline.io/',icon:'https://i.postimg.cc/jSnN1v14/IMG-0004.jpg',category:'Action',featured:false,likes:412,rating:4.5,isCustom:false,developer:'Powerline'},
{id:'gulper-io',title:'Gulper.io',url:'https://gulper.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5805.jpeg',category:'Action',featured:false,likes:298,rating:4.3,isCustom:false,developer:'Gulper'},
{id:'wormate-io',title:'Wormate.io',url:'https://wormate.io/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5806.jpeg',category:'Action',featured:false,likes:456,rating:4.6,isCustom:false,developer:'JMS'},
{id:'globle',title:'Globle',url:'https://globle-game.com/',icon:'https://raw.githubusercontent.com/Aaronpang496/NovaArcade/main/IMG_5807.jpeg',category:'Puzzle & Strategy',featured:false,likes:421,rating:4.5,isCustom:false,developer:'Abe'},
{id:'framed',title:'Framed',url:'https://framed.wtf/',icon:'https://i.postimg.cc/6pSsW6YJ/IMG-0022.jpg',category:'Puzzle & Strategy',featured:false,likes:267,rating:4.3,isCustom:false,developer:'Framed'}
];

const CATEGORIES = ['All Games','Favorites','Recent','Action','Racing & Vehicles','Puzzle & Strategy','Sandbox & Sim','Community Live'];

// Expose globally for browser scripts
if (typeof window !== 'undefined') {
  window.DEFAULT_GAMES = DEFAULT_GAMES;
  window.CATEGORIES = CATEGORIES;
}
