import { useEffect, useState, type HTMLAttributes } from 'react';
import { daysUntilChristmas, msUntilMidnight } from '../lib/dday';

/** "크리스마스까지 D-n", refreshed at local midnight. */
export default function DdayBadge(props: HTMLAttributes<HTMLDivElement>) {
  const [days, setDays] = useState(() => daysUntilChristmas());

  useEffect(() => {
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setDays(daysUntilChristmas());
        schedule();
      }, msUntilMidnight());
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div {...props} className={`dday ${props.className ?? ''}`}>
      {days === 0 ? (
        <span className="dday-num">메리 크리스마스!</span>
      ) : (
        <>
          <span>크리스마스까지</span>
          <span className="dday-num">D-{days}</span>
        </>
      )}
    </div>
  );
}
