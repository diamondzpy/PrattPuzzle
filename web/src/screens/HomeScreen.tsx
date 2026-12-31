import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";
import { readSave } from "../lib/storage";
import keys from "../assets/keys.svg";

export function HomeScreen() {
  const { history, position, finished } = readSave();

  return (
    <main className="screen">
      <span className="home-progress">
        <Icon name="trophy" />
        {finished ? "Complete" : `Level ${history.length + 1}`}
      </span>
      <div className="home-content">
        <img className="key-art" src={keys} alt="" draggable="false" />
        <h1>Pratt Puzzle</h1>
        <p>Reorder the operators to match the target.</p>
        <Link className="primary-button" to="/play">
          {finished ? "Results" : history.length || position ? "Continue" : "Start"}
          <Icon name="arrow" size={22} />
        </Link>
        <Link className="text-button" to="/how-to-play">
          <Icon name="help" size={19} /> How to play
        </Link>
      </div>
    </main>
  );
}
