import { Link } from "react-router-dom";
import { Icon } from "./Icons";

export function BackButton({ to = "/" }: { to?: string }) {
  return (
    <Link className="back-button" to={to}>
      <Icon name="back" />
      Back
    </Link>
  );
}
