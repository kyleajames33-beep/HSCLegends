import { route, type Mode } from './missions';

export const nightOps: Record<Mode,{title:string;art:string;story:string;goal:string;win:string}> = {
  play:{
    title:'Through the eye',art:'field/night',
    story:'An evacuation pilot is trapped on the far side of the storm. Follow the distress lights.',
    goal:'Bring home 8 signals in 16 gates. Violet currents shove you one lane after landing. Avoid three strikes.',
    win:'Your wing lights cut a safe path. Another airship falls in behind you.',
  },
  heist:{
    title:'The night watch',art:'heist/harbour',
    story:'There’s a fourth recording in the vault. Security is awake this time.',
    goal:'Collect all 3 crystals and reach the door. The drone fires on its marked tile each turn. Its patrol runs clockwise. Avoid three alarms.',
    win:'The recording plays. The tower operator kept the emergency frequency open all night.',
  },
  match:{
    title:'A moving target',art:'transit/ice',
    story:'The lighthouse recorder has a damaged drive. Each bad read advances its reel.',
    goal:'Find all 8 pairs in 16 tries. After a miss, the unmatched tiles move one space forward in reading order.',
    win:'A clear voice comes through. “We can see your light from here.”',
  },
  duel:{
    title:'Against the tide',art:'tides/twilight',
    story:'The pilot offers a rematch. A rip is pulling boats off the course.',
    goal:'Beat the pilot to marker 40. Squalls cost 3 extra markers unless you reef. You can win by reading two winds ahead.',
    win:'You slip between the last two buoys with the spray still in your eyes.',
  },
  specimens:{
    title:'Nursery lights',art:'field/lagoon',
    story:'The last nursery sits under the dock. The sub can’t leave a species behind.',
    goal:'Rescue at least 24 animals including all four species in 6 dives. Scan groups before you lift them.',
    win:'Under the dock, four different shapes stir in the beam of your torch.',
  },
  tycoon:{
    title:'Pressure drop',art:'tides/trench',
    story:'A second chamber is leaking. The divers need a delivery halfway through the repair.',
    goal:'Make at least 14 tanks by day 4 and 40 by day 9. On days 5 and 6 the farm produces 2 fewer algae.',
    win:'The divers seal the chamber. You hear six knocks on the glass, then six more.',
  },
  knockout:{
    title:'The white ridge',art:'alpine/polar',
    story:'The ridge has shifted. Another crew is stranded above the third camp.',
    goal:'Carry 2, 4, 6 and 8 flares to ledges 4, 8, 12 and 16. Only two ropes remain. Broken ice costs a life.',
    win:'A line of flares marks the path all the way back to base.',
  },
  gamble:{
    title:'Two tickets out',art:'alpine/night',
    story:'Vesper holds the final seats on the rescue flight. This time both passengers need power.',
    goal:'Finish 6 cases with 16 cells for you and 13 for Vesper. She copies your last move but takes cases 2 and 5. Protect once for 2 each.',
    win:'Two sets of lights blink green. Vesper hands you the window seat.',
  },
  type:{
    title:'Meteor shower',art:'transit/giant',
    story:'Fragments are racing towards the second relay. Armoured rocks need a longer burst.',
    goal:'Break 12 rocks. Gold armour needs a second hit on the first letter. You have two hull points.',
    win:'The final fragment burns up over the sea. The radio stays clear.',
  },
};

export function cleared(night=false) {
  try {
    return route.filter(m=>localStorage.getItem((night?'after:':'coast:')+m)==='1');
  } catch {return [];}
}
