'use client';
import { useState } from 'react';
import { LandPicture } from '@/components/world/LandPicture';
import { LANDS, type LandId } from '@/lib/journey';

const COPY: Record<LandId, { title: string; copy: string; alt: string }> = {
  park: { title: 'Every adventure starts in the sunshine.', copy: 'Swings, a merry-go-round, a duck pond and hot-air balloons to ride.', alt: 'A 3D park with swings, a pond, a slide and a rainbow gate' },
  trains: { title: 'All aboard at Railway Junction.', copy: 'Steam engines, a station clock that tells the real time, a turntable, a tunnel, signals and trains to ride.', alt: 'A 3D railway station with a green steam engine and carriages' },
  beach: { title: 'Sand between their toes.', copy: 'Climb the lighthouse, splash down the slide, and say hello to the whale.', alt: 'A 3D beach with a sandcastle, palm trees and a lighthouse' },
  dinos: { title: 'Big, friendly and a little bit loud.', copy: 'Slide down a long neck, dig for bones, and see what hatches.', alt: 'A 3D valley with a blue dinosaur and a volcano' },
  candy: { title: 'A town good enough to eat.', copy: 'Lollipop trees, a gingerbread house and a cupcake carousel.', alt: 'A 3D candy town with a gingerbread house and lollipops' },
  snow: { title: 'Snow day, every day.', copy: 'An igloo, a snowball cannon, penguins and a sleigh.', alt: 'A 3D snowy valley with an igloo and snowmen' },
  space: { title: 'The last stop is among the stars.', copy: 'Bounce on the moon, drive a rover and launch the rocket.', alt: 'A 3D moon base with a rocket and planets' },
};
/** The seven lands of a child's world, for the front page. */
export function RewardWorlds() {
  const [selected, setSelected] = useState(0);
  const land = LANDS[selected];
  const { title, copy, alt } = COPY[land.id];
  return <div style={{ '--world': land.color } as React.CSSProperties}>
    <div className="world-tabs" role="group" aria-label="Look around the lands">{LANDS.map((item, index) => <button key={item.id} aria-pressed={selected === index} onClick={() => setSelected(index)}>{item.name}</button>)}</div>
    <div className="world-stage">
      <div className="world-picture" role="img" aria-label={alt}><LandPicture key={land.id} id={land.id} sizes="(max-width: 700px) 100vw, 760px" /></div>
      <div className="world-copy" aria-live="polite"><h3>{title}</h3><p>{copy}</p><p>{selected ? 'Opens after 12 more steps on the trail. Then it stays open for good.' : 'Open from the very first question.'}</p></div>
    </div>
  </div>;
}
