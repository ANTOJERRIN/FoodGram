import { useEffect, useState } from "react";
import "../../styles/reels.css";
import axios from "axios";
import BottomNavBar from "../../components/BottomNavBar";
import { useNavigate } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const SAVED_ENDPOINT = `${API_URL}/api/food/save`;

const Saved = () => {
  const userType = localStorage.getItem("userType") || "user";
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    const loadSaved = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const { data } = await axios.get(SAVED_ENDPOINT, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!Array.isArray(data?.savedFoods)) throw new Error("Invalid saved reels response");
        setVideos(data.savedFoods.flatMap(item => item?.food?._id ? [item.food] : []));
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadSaved();
    return () => controller.abort();
  }, [reloadCount]);

  const removeSaved = async (item) => {
    if (removingId) return;
    setRemovingId(item._id);
    setRemoveError("");
    try {
      const { data } = await axios.post(
        SAVED_ENDPOINT,
        { foodId: item._id },
        { withCredentials: true }
      );
      if (data?.saved === false) {
        setVideos(previous => previous.filter(video => video._id !== item._id));
      } else {
        setRemoveError("This reel is still saved. Try removing it again.");
      }
    } catch {
      setRemoveError("Could not confirm removal. Check the updated list before trying again.");
      setReloadCount(count => count + 1);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <>
      <div style={{ padding: 24, minHeight: "100vh", background: "var(--bg)" }}>
        <h2 style={{ color: "var(--text)", marginBottom: 12 }}>Saved</h2>
        {removeError && <p role="alert" style={{ color: "var(--text)" }}>{removeError}</p>}
        {loading ? (
          <p role="status" style={{ color: "var(--muted)" }}>Loading saved reels…</p>
        ) : loadError ? (
          <div>
            <p role="alert" style={{ color: "var(--text)" }}>Could not load saved reels.</p>
            <button type="button" onClick={() => setReloadCount(count => count + 1)}>Try again</button>
          </div>
        ) : videos.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>
            You haven't saved anything yet.
          </p>
        ) : (
          <div
            style={{
              marginTop: 18,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 12,
            }}
          >
            {videos.map((item) => (
              <div
                key={item._id}
                style={{
                  position: "relative",
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#000",
                  height: 180,
                }}
              >
                <video
                  src={item.video}
                  muted
                  loop
                  autoPlay
                  onClick={() => navigate(`/reels/${item._id}`)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    cursor: "pointer",
                  }}
                />
                <button
                  type="button"
                  aria-label={item.description ? `Remove saved reel: ${item.description}` : "Remove saved reel"}
                  onClick={() => removeSaved(item)}
                  disabled={removingId !== null}
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    background: "rgba(0,0,0,0.5)",
                    border: "none",
                    color: "#fff",
                    padding: "4px 8px",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  {removingId === item._id ? "Removing…" : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNavBar userType={userType} />
    </>
  );
};

export default Saved;
