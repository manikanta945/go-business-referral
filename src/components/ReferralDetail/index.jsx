import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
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

const extractRow = (payload, id) => {
  const data = payload?.data ?? payload;
  if (!data) return null;

  // Case 1: data itself is the single referral row
  if (data.id !== undefined && String(data.id) === String(id)) {
    return data;
  }

  // Case 2: data.referral is the row (some backends nest it)
  if (
    data.referral &&
    data.referral.id !== undefined &&
    String(data.referral.id) === String(id)
  ) {
    return data.referral;
  }

  // Case 3: data.referrals is an array containing the row
  if (Array.isArray(data.referrals)) {
    const match = data.referrals.find((item) => String(item.id) === String(id));
    if (match) return match;
  }

  // Case 4: data itself is an array
  if (Array.isArray(data)) {
    const match = data.find((item) => String(item.id) === String(id));
    if (match) return match;
  }

  return null;
};

const ReferralDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial);
  const [referral, setReferral] = useState(null);

  const fetchReferral = useCallback(async () => {
    setApiStatus(apiStatusConstants.inProgress);
    const jwtToken = Cookies.get("jwt_token");

    try {
      const response = await fetch(`${REFERRALS_URL}?id=${id}`, {
        headers: { Authorization: `Bearer ${jwtToken}` },
      });
      const responseJson = await response.json();

      if (!response.ok) {
        setApiStatus(apiStatusConstants.failure);
        return;
      }

      const row = extractRow(responseJson, id);

      if (row) {
        setReferral({
          id: row.id,
          name: row.name,
          service: row.serviceName ?? row.service,
          date: row.date,
          profit: row.profit,
        });
        setApiStatus(apiStatusConstants.success);
      } else {
        setApiStatus(apiStatusConstants.failure);
      }
    } catch (error) {
      setApiStatus(apiStatusConstants.failure);
    }
  }, [id]);

  useEffect(() => {
    fetchReferral();
  }, [fetchReferral]);

  const onBack = () => {
    navigate("/");
  };

  const renderNotFound = () => (
    <div className="details-root">
      <div className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="Go to dashboard home">
            Go Business
          </Link>
        </div>
      </div>
      <div className="page-container">
        <h1 className="page-title">Referral not found</h1>
        <Link to="/" className="back-link">
          ← Back to dashboard
        </Link>
      </div>
    </div>
  );

  if (apiStatus === apiStatusConstants.failure) {
    return renderNotFound();
  }

  if (apiStatus !== apiStatusConstants.success || !referral) {
    return (
      <div className="details-root">
        <div className="page-container">
          <p className="not-found">Loading...</p>
        </div>
      </div>
    );
  }

  const { name, service, date, profit } = referral;

  const rows = [
    { label: "Referral ID", value: id },
    { label: "Service Name", value: service },
    { label: "Date", value: formatDate(date) },
    { label: "Profit", value: formatProfit(profit) },
  ];

  return (
    <div className="details-root">
      <div className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="Go to dashboard home">
            Go Business
          </Link>
        </div>
      </div>

      <div className="page-container">
        <button className="back-link" onClick={onBack}>
          ← Back to dashboard
        </button>

        <div className="heading-block">
          <h1 className="page-title">Referral Details</h1>
          <p className="page-subtitle">
            Full information for this referral partner.
          </p>
        </div>

        <div className="details-card">
          <div className="details-card-header">
            <h2 className="referral-name">{name}</h2>
            <span className="service-badge">{service}</span>
          </div>

          <div className="details-list">
            {rows.map((row) => (
              <div className="details-row" key={row.label}>
                <div className="details-label">{row.label}</div>
                <div className="details-value">{row.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReferralDetail;
