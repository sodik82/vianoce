import { useEffect } from 'react';

import EasterEgg from './EasterEgg';
import ee2016 from './img/2016.jpg';
import { startSnowfall } from './snowfall';

interface Props {
  active: boolean;
}

const Snezenie = (props: Props) => {
  const { active } = props;
  useEffect(() => {
    if (!active) return undefined;
    return startSnowfall({ collection: '.snowCollection', flakeCount: 250 });
  }, [active]);

  return (
    <div className="ground snowCollection">
      <EasterEgg
        className="photo snowCollection"
        name="2016"
        position={{ bottom: 0, left: '50px' }}
        text="2016"
      >
        <img alt="2016" src={ee2016} className="EE-image" />
      </EasterEgg>
    </div>
  );
};

export default Snezenie;
