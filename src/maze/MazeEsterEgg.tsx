import * as React from 'react';
import { useEasterEgg } from '../contexts/EasterEggContext';

interface Props {
  name: string;
  /** Santa is standing on the egg */
  active: boolean;
  text?: string;
  img: string;
  children: React.ReactNode;
}

export const MazeEsterEgg: React.FC<Props> = (props) => {
  const { name, text, active, img, children } = props;
  const { register, onVisit } = useEasterEgg();

  React.useLayoutEffect(() => {
    register(name);
  }, [name, register]);

  const [closed, setClosed] = React.useState(false);

  const handleClose = React.useCallback(() => setClosed(true), []);

  React.useEffect(() => {
    if (active) {
      setClosed(false);
      onVisit(name);
    }
  }, [active, name, onVisit]);

  React.useEffect(() => {
    if (!active || closed) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, closed, handleClose]);

  return (
    <React.Fragment>
      {children}
      {active && !closed && (
        <div className="maze-ee">
          <button
            className="maze-ee-close"
            onClick={handleClose}
          >
            X
          </button>
          <div className="EE-text">{text}</div>
          <img src={img} alt={name} />
        </div>
      )}
    </React.Fragment>
  );
};
