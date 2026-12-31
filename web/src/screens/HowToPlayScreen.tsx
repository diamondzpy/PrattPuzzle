import { BackButton } from "../components/BackButton";
import { Guide } from "../components/Guide";

export function HowToPlayScreen() {
  return (
    <main className="screen">
      <BackButton />
      <section className="guide">
        <h1>How to play</h1>
        <Guide />
      </section>
    </main>
  );
}
