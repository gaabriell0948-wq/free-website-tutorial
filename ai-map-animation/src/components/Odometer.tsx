import React from 'react';
import {FONTS} from '../config/theme';

/**
 * Rolling-digit counter: every digit is a vertical strip of 0–9 that scrolls
 * to its value, like a mechanical odometer. `value` may be fractional while
 * animating; it is rounded to `decimals` for display.
 */
export const Odometer: React.FC<{
  value: number;
  decimals?: number;
  size: number;
  color?: string;
  suffix?: React.ReactNode;
  font?: string;
}> = ({value, decimals = 1, size, color = '#fff', suffix, font = FONTS.headline}) => {
  const factor = 10 ** decimals;
  // Land exactly on whole display steps (30.365 → 30.4), never between digits.
  const scaled = Math.max(0, value) * factor;
  const intDigits = Math.max(1, Math.floor(Math.max(0, value)).toString().length);
  const total = intDigits + decimals;
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < total; i++) {
    const place = total - 1 - i; // 0 = last digit
    const unit = 10 ** place;
    // The last digit spins continuously; each higher digit rolls over only
    // while the digit below it wraps from 9 to 0, like a real odometer.
    const base = Math.floor(scaled / unit) % 10;
    const roll = place === 0 ? scaled % 1 : Math.max(0, (scaled % unit) - (unit - 1));
    const digitPos = base + roll;
    if (i === intDigits && decimals > 0)
      cells.push(
        <span key="dot" style={{display: 'inline-block'}}>
          .
        </span>,
      );
    cells.push(
      <span key={i} style={{display: 'inline-block', height: size, overflow: 'hidden', verticalAlign: 'top', width: '0.5em', textAlign: 'center'}}>
        <span style={{display: 'block', transform: `translateY(${-(digitPos % 10) * size}px)`}}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => (
            <span key={k} style={{display: 'block', height: size, lineHeight: `${size}px`}}>
              {d}
            </span>
          ))}
        </span>
      </span>,
    );
  }
  return (
    <span style={{fontFamily: font, fontSize: size, lineHeight: `${size}px`, color, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'flex-start'}}>
      {cells}
      {suffix}
    </span>
  );
};
