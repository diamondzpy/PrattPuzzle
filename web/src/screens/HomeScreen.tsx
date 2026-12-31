import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";
import { Progress } from "../components/Progress";
import { usePuzzles } from "../lib/usePuzzles";
import keys from "../assets/keys.svg";

export function HomeScreen() {
  const { puzzles, count } = usePuzzles();

  return (
    <main className="screen">
      {puzzles && (
        <Link className="home-progress" to="/puzzles" aria-label={`Puzzles, ${count} of ${puzzles.length} solved`}>
          <Progress count={count} total={puzzles.length} />
        </Link>
      )}
      <div className="home-content">
        <img className="key-art" src={keys} alt="" draggable="false" />
        <h1>Pratt Puzzle</h1>
        <p>Reorder the operators to match the target.</p>
        <Link className="primary-button" to="/puzzles">
          Start <Icon name="arrow" size={22} />
        </Link>
        <Link className="text-button" to="/how-to-play">
          <Icon name="help" size={19} /> How to play
        </Link>
      </div>
    </main>
  );
}
