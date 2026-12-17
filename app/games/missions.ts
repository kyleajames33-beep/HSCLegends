// Playable in any order. Each recovered transmission leads to the next scene.
export const missions = {
  play: {
    title:'Sky Run', art:'field/sky', classic:'Quick quiz',
    hook:'Fly the storm corridor', name:'A voice in the static',
    story:'The coast went dark at 04:12. Then someone below the storm started broadcasting your call sign.',
    goal:'Steer through 12 gates. Pick up 4 gold signals and avoid lightning. Three hits ground your airship.',
    win:'The static clears. “We’re still here. Look under the old customs house.” A vault code flashes on the dash.',
    loss:'Your airship sets down on the water. Watch the next two rows before you turn.',
  },
  heist: {
    title:'Heist', art:'heist/vault', classic:'Live heist',
    hook:'Dodge the security grid', name:'Under customs',
    story:'The vault is supposed to be empty. Behind the steel doors, three black boxes are still warm.',
    goal:'Move one tile at a time. Take all 3 crystals to the exit. Red lasers fire on your next move, then shift. Three alarms lock the vault.',
    win:'Inside the crystals is a recording of the blackout. Someone cut it into eight pieces.',
    loss:'The shutters drop. Wait on a safe tile to let a laser sweep past.',
  },
  match: {
    title:'Match', art:'transit/valley', classic:'Classic match',
    hook:'Recover the recording', name:'The missing minutes',
    story:'Every frame has a twin. Reconnect the fragments before the recorder overwrites the night of the blackout.',
    goal:'Flip two tiles to find a pair. Restore all 8 pairs in 20 tries. Spend one energy per pair attempt.',
    win:'In the final frame a red yacht slips out of the harbour. Its crew has the emergency transmitter.',
    loss:'The tape loops back to the beginning. Work from one corner and remember each picture.',
  },
  duel: {
    title:'Duel', art:'tides/noon', classic:'Live duel',
    hook:'Race a rival yacht', name:'The last ferry',
    story:'The harbour pilot lays down a challenge. “Beat my boat to the ferry and I’ll tell you where the transmitter went.”',
    goal:'Beat the red yacht to marker 40. Trim to build boost. Fly the spinnaker in a tailwind. Ties go to the pilot.',
    win:'The pilot tosses over a dive chart. A lab beneath the reef has been transmitting on emergency power.',
    loss:'The ferry pulls away. Save your boost for a tailwind and reef the sail in a squall.',
  },
  specimens: {
    title:'Specimen Lab', art:'tides/reef', classic:'Field guide',
    hook:'Rescue tide pools', name:'The silent reef',
    story:'A burst pipe is draining the nursery. The rescue sub can lift whole colonies if you guide its beam.',
    goal:'Tap a connected group of matching animals to preview a rescue, then lift it. Save 24 animals in 6 dives. Diagonals don’t connect.',
    win:'The last colony is safe. Your sonar picks up a steady knock from the pressure lab below.',
    loss:'The tide has turned. Clear small groups to bring bigger ones together.',
  },
  tycoon: {
    title:'Lab Tycoon', art:'tides/kelp', classic:'Classic lab',
    hook:'Rebuild the deep station', name:'Nine days of air',
    story:'Six researchers are trapped inside. One of them taps instructions against the dome. “Get the oxygen pumps running.”',
    goal:'Deliver 32 oxygen tanks in 9 days. Harvest algae, expand the farm or build pumps. Each pump converts up to 3 algae per day.',
    win:'The researchers surface carrying a flight recorder. There’s a second crew stranded at the mountain relay.',
    loss:'Emergency evacuation begins. A big farm needs enough pumps to keep up.',
  },
  knockout: {
    title:'Knockout', art:'alpine/ascent', classic:'Live knockout',
    hook:'Scale the ice wall', name:'Above the snow line',
    story:'A broken rope dangles from the relay tower. The missing crew have left flares along the ridge.',
    goal:'Reach camps 4, 8 and 12 with 1, 2 and 4 flares or be knocked out. Use a rope before crossing broken ice.',
    win:'Four flares light the summit. A lone courier steps out of the mist carrying the antenna.',
    loss:'The rescue team pulls you off the ridge. Watch the flare quotas and save a rope for the broken ledge.',
  },
  gamble: {
    title:'Trust or Bust', art:'alpine/dusk', classic:'Live game',
    hook:'Negotiate with a courier', name:'A deal with Echo',
    story:'“You need the antenna. I need a way off this mountain.” Echo puts a case of power cells between you.',
    goal:'Get 15 cells from 6 cases. Split a case for 3 each or take all 5. Echo copies your last move but always takes case 3. Protect guarantees 2 each once. If both take, the case breaks.',
    win:'The antenna hums. One warning gets through. A debris field is heading for the satellite.',
    loss:'The antenna fizzles. A split can earn back Echo’s trust after a theft.',
  },
  type: {
    title:'Type It', art:'transit/earth', classic:'Classic recall',
    hook:'Defend the orbital relay', name:'First light',
    story:'The satellite is finally online. Fragments from the old relay are closing in. You have one orbit to clear the path.',
    goal:'Type or tap the letters on a rock to break it. Each shot draws the others closer. Destroy 8 before you take 3 hits.',
    win:'A line of lights flickers on along the coast. For the first time since the storm, every station answers.',
    loss:'The relay goes dark. Aim for the lowest rock first.',
  },
};
export type Mode = keyof typeof missions;
export const route = Object.keys(missions) as Mode[];
export function isMode(path:string):path is Mode {
  return Object.hasOwn(missions,path);
}
