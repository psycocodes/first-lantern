import { forwardRef } from 'react';

export const HowToPlay = forwardRef<HTMLDialogElement>(function HowToPlay(_, ref) {
  return (
    <dialog ref={ref} className="tp-help" aria-labelledby="help-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <form method="dialog">
        <p className="tp-label">Harbor almanac</p>
        <h2 id="help-title" tabIndex={-1}>How to light the harbor</h2>
        <ol>
          <li>
            <b>One goal a day.</b> The whole town decides together whether it happens.
          </li>
          <li>
            <b>Hang your lantern.</b> Pick when you join: 0% means you go first, 70% means you wait until 70% of the
            others are lit.
          </li>
          <li>
            <b>Reset at 00:00 UTC.</b> Lanterns light in waves, like dominoes. Each wave can tip the next person in.
          </li>
          <li>
            <b>Come back for the replay.</b> If enough of the town lit up, the goal <em>Tipped</em>. If not, it
            <em> Fizzled</em>.
          </li>
        </ol>
        <table>
          <tbody>
            <tr><th scope="row">You joined, it tipped</th><td>+10</td></tr>
            <tr><th scope="row">You held out, it fizzled</th><td>+5</td></tr>
            <tr><th scope="row">You held out, it tipped</th><td>−5</td></tr>
            <tr><th scope="row">You joined, it fizzled</th><td>−10</td></tr>
            <tr><th scope="row">Your lantern tipped it</th><td>+15</td></tr>
          </tbody>
        </table>
        <button className="tp-primary">
          Got it, to the harbor
        </button>
      </form>
    </dialog>
  );
});
