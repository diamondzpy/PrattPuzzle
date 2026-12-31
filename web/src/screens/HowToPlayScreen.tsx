import { BackButton } from "../components/BackButton";

export function HowToPlayScreen() {
  return (
    <main className="screen panel-screen">
      <BackButton fallbackTo="/" />
      <section className="panel">
        <h1>How to play</h1>
        <div className="instructions">
          <p>Mathematical expressions are usually evaluated using the rules of "BEDMAS" or "PEMDAS".</p>
          <p>In PrattPuzzle, reorder the precedence of operators by dragging and dropping them.</p>
          <p>Solve a puzzle by matching the target value through operator reordering.</p>
          <p>For example, 5 + 20 &divide; 5 &times; 3 - 2 equals 15 when the order is &divide;, &times;, +, -.</p>
          <p>To reach 5, drag the operators into the order +, -, &divide;, &times;. This gives (5 + 20) &divide; 5 &times; (3 - 2).</p>
          <p>Repeated uses of the same operator are evaluated from left to right.</p>
          <p>Good luck and have fun!</p>
        </div>
      </section>
    </main>
  );
}
