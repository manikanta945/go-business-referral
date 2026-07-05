import { Link } from "react-router-dom";
import "./index.css";

const NotFound = () => {
  return (
    <div className="errorContainer">
      <h1 className="errorCode">404</h1>
      <p className="errorMessage">Page not found</p>
      <Link to="/" className="dashboardLink">
        Back to dashboard
      </Link>
    </div>
  );
};

export default NotFound;
