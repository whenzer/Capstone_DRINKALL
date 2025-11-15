import React, { useEffect, useState } from 'react';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import RaffleDetailsModal from '../components/RaffleDetailsModal';
import RaffleSkeleton from '../components/RaffleSkeleton';
import { API_BASE_URL } from '../utils/apiService';
import { useNavigate } from 'react-router-dom';
import '../styles/miniGame.css';

const RafflesPage: React.FC = () => {
  const [raffles, setRaffles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRaffle, setSelectedRaffle] = useState<any | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/raffles`);
        if (!res.ok) throw new Error('Failed to load raffles');
        const data = await res.json();
        if (mounted) {
          const list = Array.isArray(data) ? data : [];
          list.sort((a: any, b: any) => new Date(b.createdAt || b.deadline || 0).getTime() - new Date(a.createdAt || a.deadline || 0).getTime());
          setRaffles(list);
        }
      } catch (err) {
        setError((err as Error)?.message || 'Failed to load raffles');
      } finally { if (mounted) setLoading(false); }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleRaffleClick = (raffle: any) => {
    setSelectedRaffle(raffle);
    setShowDetailsModal(true);
  };

  const handleJoinRaffle = (raffle: any) => {
    setShowDetailsModal(false);
    navigate('/mini-game', { state: { raffle } });
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedRaffle(null);
  };

  return (
    <div className="mg-mini-game-page">
      <GlobalHeader />
      <div className="mg-game-container">
        <h1 className="mg-raffles-title">Active Raffles</h1>
        {loading ? (
          <div className="mg-raffles-grid">
            {Array.from({ length: 6 }).map((_, index) => (
              <RaffleSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <p className="error">{error}</p>
        ) : raffles.length === 0 ? (
          <p>No raffles available right now.</p>
        ) : (
          <div className="mg-raffles-grid">
            {raffles.map(r => (
              <div className="mg-raffle-card" key={r._id} onClick={() => handleRaffleClick(r)}>
                {r.prize?.Image && <img src={r.prize.Image} alt={r.title} className="mg-raffle-image" />}
                <div className="mg-raffle-body">
                  <h4>{r.title}</h4>
                  <p className="mg-raffle-prize">{r.prize?.description}</p>
                  <div className="mg-raffle-meta">
                    <span>Limit: {r.limit}</span>
                    <span>Entries: {r.participants?.length || 0}</span>
                    <span>Minimum Order Spend: P{r.minimumPurchase || 0}</span>
                    {r.deadline && <span>Deadline: {new Date(r.deadline).toLocaleString()}</span>}
                  </div>
                  <div className="mg-raffle-actions">
                    <button onClick={(e) => { e.stopPropagation(); handleJoinRaffle(r); }}>
                      Join & Play
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <GlobalFooter />

      <RaffleDetailsModal
        open={showDetailsModal}
        raffle={selectedRaffle}
        onClose={closeDetailsModal}
        onJoin={handleJoinRaffle}
      />
    </div>
  );
};

export default RafflesPage;
