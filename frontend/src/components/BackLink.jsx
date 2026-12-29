import { Link, useLocation } from 'react-router-dom';

/**
 * Navigates back to `location.state.from` when opened from a hub page
 * (such as Approved Documents), otherwise falls back to `to`.
 */
export default function BackLink({ to, children, ...props }) {
  const location = useLocation();
  const target = location.state?.from || to;
  return (
    <Link to={target} {...props}>
      {children}
    </Link>
  );
}
