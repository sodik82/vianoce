import React, { useState, useEffect, useLayoutEffect } from 'react';

import './Rudolph.css';
import EasterEgg from './EasterEgg';
import { useEasterEgg } from './contexts/EasterEggContext';
import ee2026 from './img/2026vianoce.jpg';
import eeImg from './img/2018risko.jpg';

var seed = [18, 21, 4, 15, 12, 16, 8];

const RUDOLPH = '2026rudolph';
const CATCHES_NEEDED = 3;
// deer 1 already hides the 2018 photo, so Rudolph never goes there
const HIDEOUTS = [0, 2, 3, 4, 5, 6];

function nextHideout(current) {
  const options = HIDEOUTS.filter((i) => i !== current);
  return options[Math.floor(Math.random() * options.length)];
}

function hint(remaining, total) {
  if (remaining === 0) {
    // the final image is waiting behind this photo
    return `Máš všetkých ${total} darčekov! Klikni a pozri sa, čo sa skrýva za fotkou.`;
  }
  if (remaining === 1) {
    return 'Ostáva už len posledný skrytý darček. Nájdeš ho?';
  }
  if (remaining < 5) {
    return `Ostávajú ešte ${remaining} skryté darčeky. Nájdeš ich?`;
  }
  return `Ostáva ešte ${remaining} skrytých darčekov. Nájdeš ich?`;
}

const Deers = () => {
  const [selected, setSelected] = useState(-1);
  const [rudolph, setRudolph] = useState(() => nextHideout(-1));
  const [catches, setCatches] = useState(0);
  const [photoOpen, setPhotoOpen] = useState(false);
  const { register, onVisit, visited, count, total } = useEasterEgg();
  // kept in the context, so it survives a trip to the maze
  const found = visited[RUDOLPH] === true;

  useLayoutEffect(() => {
    register(RUDOLPH);
  }, [register]);

  useEffect(() => {
    if (!photoOpen) {
      return;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPhotoOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [photoOpen]);

  const handleClick = (i) => {
    if (found) {
      setPhotoOpen(true);
    } else if (i === rudolph) {
      if (catches + 1 >= CATCHES_NEEDED) {
        onVisit(RUDOLPH);
        setPhotoOpen(true);
      } else {
        setCatches(catches + 1);
        setRudolph(nextHideout(i));
      }
    }
  };

  const deers = [];
  for (let i = 0; i < 7; i++) {
    const ee = i === 1 && (
      <EasterEgg
        name="deer"
        className="sticky-EE"
        position={{ left: -30, bottom: 70 }}
        text="2018"
      >
        <img alt="2018risko" className="EE-image" src={eeImg} />
      </EasterEgg>
    );
    deers.push(
      <Deer
        key={i}
        selectedIdx={selected}
        onIn={() => setSelected(i)}
        onOut={() => setSelected(-1)}
        onClick={() => handleClick(i)}
        redNose={found || i === rudolph}
        celebrate={found}
        idx={i}
      >
        {ee}
      </Deer>
    );
  }
  return (
    <div>
      {deers}
      {photoOpen && (
        <div className="rudolph-photo" onClick={() => setPhotoOpen(false)}>
          <img alt="2026vianoce" src={ee2026} />
          <div className="rudolph-text">2026 – Podarilo sa ti to!</div>
          <div className="rudolph-hint">{hint(total - count, total)}</div>
        </div>
      )}
    </div>
  );
};

function Deer(props) {
  const { idx, onIn, onOut, onClick, redNose, celebrate, selectedIdx, children } = props;
  var top = 60 * idx;
  let cn = 'deer';
  if (redNose) {
    cn += ' rudolph';
  }
  if (celebrate) {
    cn += ' up';
  } else if (selectedIdx > -1) {
    if (idx === selectedIdx) {
      cn += ' up';
    } else {
      var value = seed[selectedIdx];
      for (var i = 0; i < 6; i++) {
        if (value % 2 === 1) {
          if (idx === indx(selectedIdx, i)) {
            cn += ' up';
          }
          value--;
        }
        value /= 2;
      }
    }
  }
  return (
    <div
      className={cn}
      style={{ top: top + 'px' }}
      onMouseEnter={onIn}
      onMouseLeave={onOut}
      onClick={onClick}
    >
      {redNose && <div className="rudolph-nose" />}
      {children}
    </div>
  );
}

function indx(idx, i) {
  return i < idx ? i : i + 1;
}

export default Deers;
