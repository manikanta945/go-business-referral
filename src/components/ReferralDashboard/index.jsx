import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import Cookies from "js-cookie";
import "./index.css";

const REFERRALS_URL =
  "https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals";

const apiStatusConstants = {
  initial: "INITIAL",
  inProgress: "IN_PROGRESS",
  success: "SUCCESS",
  failure: "FAILURE",
};

const sortOptions = [
  { optionId: "desc", displayText: "Newest first" },
  { optionId: "asc", displayText: "Oldest first" },
];

const PAGE_SIZE = 10;

const formatDate = (isoDate) => {
  if (!isoDate) return "";
  return isoDate.split("-").join("/");
};

const formatProfit = (profit) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(profit);

const ReferralDashboard = () => {
  const navigate = useNavigate();

  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial);
  const [errorMsg, setErrorMsg] = useState("");

  const [metrics, setMetrics] = useState([]);
  const [serviceSummary, setServiceSummary] = useState(null);
  const [referralShare, setReferralShare] = useState({ link: "", code: "" });
  const [referrals, setReferrals] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const debounceRef = useRef(null);

  const fetchReferrals = useCallback(async (search, sort) => {
    setApiStatus(apiStatusConstants.inProgress);
    const jwtToken = Cookies.get("jwt_token");

    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (sort) params.append("sort", sort);
    const queryString = params.toString();
    const url = queryString
      ? `${REFERRALS_URL}?${queryString}`
      : REFERRALS_URL;

    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${jwtToken}` },
      });
      const responseJson = await response.json();

      if (!response.ok) {
        const status = response.status;
        const message = responseJson?.message || "Something went wrong";
        setErrorMsg(`${message} (${status})`);
        setApiStatus(apiStatusConstants.failure);
        return;
      }

      const data = responseJson?.data ?? responseJson;

      setMetrics(data?.metrics ?? []);
      setServiceSummary(data?.serviceSummary ?? null);
      setReferralShare(data?.referral ?? { link: "", code: "" });
      setReferrals(Array.isArray(data?.referrals) ? data.referrals : []);
      setApiStatus(apiStatusConstants.success);
      setCurrentPage(1);
    } catch (error) {
      setErrorMsg("Unable to reach the server. Please try again.");
      setApiStatus(apiStatusConstants.failure);
    }
  }, []);

  useEffect(() => {
    fetchReferrals("", "desc");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      fetchReferrals(searchInput, sortOrder);
    }, 400);

    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, sortOrder]);

  const onLogout = () => {
    Cookies.remove("jwt_token");
    navigate("/login");
  };

  const onRowClick = (id) => {
    navigate(`/referral/${id}`);
  };

  const copyToClipboard = async (text, setCopied) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      // clipboard write failed silently
    }
  };

  const totalEntries = referrals.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalEntries);
  const currentRows = referrals.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const renderOverview = () => (
    <section className="card" role="region" aria-label="Overview metrics">
      <h2 className="card-title">Overview</h2>
      <div className="overview-grid">
        {metrics.map((metric) => (
          <div className="overview-card" key={metric.id ?? metric.label}>
            <div className="overview-icon" />
            <div className="overview-value">{metric.value}</div>
            <div className="overview-label">{metric.label}</div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderServiceSummary = () => (
    <section className="card" aria-label="Service summary">
      <h2 className="card-title">Service summary</h2>
      <div className="summary-grid">
        <div className="summary-cell">
          <div className="field-label">SERVICE</div>
          <div className="summary-value">{serviceSummary?.service}</div>
        </div>
        <div className="summary-cell">
          <div className="field-label">YOUR REFERRALS</div>
          <div className="summary-value">{serviceSummary?.yourReferrals}</div>
        </div>
        <div className="summary-cell">
          <div className="field-label">ACTIVE REFERRALS</div>
          <div className="summary-value">
            {serviceSummary?.activeReferrals}
          </div>
        </div>
        <div className="summary-cell">
          <div className="field-label">TOTAL REF. EARNINGS</div>
          <div className="summary-value">
            {serviceSummary?.totalRefEarnings}
          </div>
        </div>
      </div>
    </section>
  );

  const renderShareReferral = () => (
    <section className="card" aria-label="Share referral">
      <h2 className="card-title">Refer friends and earn more</h2>
      <div className="copy-fields-row">
        <div className="copy-field">
          <div className="field-label">YOUR REFERRAL LINK</div>
          <div className="copy-row">
            <input
              className="copy-input"
              type="text"
              readOnly
              value={referralShare?.link ?? ""}
            />
            <button
              type="button"
              className="copy-btn"
              onClick={() =>
                copyToClipboard(referralShare?.link ?? "", setLinkCopied)
              }
            >
              {linkCopied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
        <div className="copy-field">
          <div className="field-label">YOUR REFERRAL CODE</div>
          <div className="copy-row">
            <input
              className="copy-input"
              type="text"
              readOnly
              value={referralShare?.code ?? ""}
            />
            <button
              type="button"
              className="copy-btn"
              onClick={() =>
                copyToClipboard(referralShare?.code ?? "", setCodeCopied)
              }
            >
              {codeCopied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  const renderTableBody = () => {
    if (apiStatus === apiStatusConstants.inProgress) {
      return (
        <tr>
          <td colSpan="4" className="empty-row">
            Loading...
          </td>
        </tr>
      );
    }

    if (currentRows.length === 0) {
      return (
        <tr>
          <td colSpan="4" className="empty-row">
            No matching entries
          </td>
        </tr>
      );
    }

    return currentRows.map((referral) => (
      <tr
        key={referral.id}
        className="clickable-row"
        onClick={() => onRowClick(referral.id)}
      >
        <td>{referral.name}</td>
        <td>{referral.serviceName}</td>
        <td>{formatDate(referral.date)}</td>
        <td className="profit">{formatProfit(referral.profit)}</td>
      </tr>
    ));
  };

  const renderPagination = () => {
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
      <div className="pagination-row">
        <p className="entries-info">
          {totalEntries === 0
            ? "Showing 0–0 of 0 entries"
            : `Showing ${startIndex + 1}\u2013${endIndex} of ${totalEntries} entries`}
        </p>
        <div className="pagination-controls">
          <button
            type="button"
            className="page-nav-btn"
            disabled={safePage === 1}
            onClick={() => goToPage(safePage - 1)}
          >
            Previous
          </button>
          {pageNumbers.length > 1 &&
            pageNumbers.map((num) => (
              <button
                type="button"
                key={num}
                className={`page-num-btn ${num === safePage ? "active" : ""}`}
                onClick={() => goToPage(num)}
              >
                {num}
              </button>
            ))}
          <button
            type="button"
            className="page-nav-btn"
            disabled={safePage === totalPages}
            onClick={() => goToPage(safePage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const renderTable = () => (
    <section className="card">
      <h2 className="card-title">All referrals</h2>
      <div className="table-controls">
        <div className="control-group search-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Name or service…"
            aria-label="Search referrals"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <div className="control-group">
          <label className="control-label" htmlFor="sort-select">
            Sort by date
          </label>
          <select
            id="sort-select"
            className="sort-select"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            {sortOptions.map((option) => (
              <option key={option.optionId} value={option.optionId}>
                {option.displayText}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="referrals-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Service</th>
              <th>Date</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>{renderTableBody()}</tbody>
        </table>
      </div>

      {renderPagination()}
    </section>
  );

  return (
    <div className="dashboard-root">
      <div className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="Go to dashboard home">
            Go Business
          </Link>
          <div className="merge">
          <nav aria-label="Primary">
            <button className="btn btn-primary">Try for free</button>
          </nav>
          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={onLogout}
            >
              Log out
            </button>
          </div>
          </div>
        </div>
      </div>

      <div className="page-container">
        <div className="heading-block">
          <h1 className="page-title">Referral Dashboard</h1>
          <p className="page-subtitle">
            Track your referrals, earnings, and partner activity in one place.
          </p>
        </div>

        {apiStatus === apiStatusConstants.failure && (
          <p role="alert" className="error-banner">
            {errorMsg}
          </p>
        )}

        {renderOverview()}
        {renderServiceSummary()}
        {renderShareReferral()}
        {renderTable()}
      </div>

      <footer className="dashboard-footer">
        <nav aria-label="Footer" className="footer-inner">
          <span className="brand">Go Business</span>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#Contact">contact</a>
            <a href="#Privacy">Privacy</a>
            <a href="#Terms">Terms</a>
          </div>
          <p className="footer-copy">© 2024 Go Business</p>
        </nav>
      </footer>
    </div>
  );
};

export default ReferralDashboard;
