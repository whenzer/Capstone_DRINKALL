import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { FiChevronRight, FiCheck, FiX, FiCoffee, FiRotateCcw, FiHome, FiHelpCircle, FiAward, FiStar } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { API_BASE_URL } from '../utils/apiService';
import fetchWithRefresh from '../utils/apiService';
import RaffleModal from '../components/RaffleModal';

interface Recipe {
  id: string;
  title: string;
  ingredients: Array<{ name: string; measure: number; unit: string }>;
  postType: 'Recipe';
}

interface GameState {
  currentRecipe: number;
  score: number;
  totalQuestions: number;
  gamePhase: 'loading' | 'mode-selection' | 'playing' | 'finished';
  gameMode: 'measurement' | 'ingredients';
  userAnswers: Record<string, string>;
  showResults: boolean;
  showHints: boolean;
  particles: Array<{ id: number; x: number; y: number; color: string }>;
}

const MiniGame: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [gameState, setGameState] = useState<GameState>({
    currentRecipe: 0,
    score: 0,
    totalQuestions: 0,
    gamePhase: 'loading',
    gameMode: 'measurement',
    userAnswers: {},
    showResults: false,
    showHints: false,
    particles: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const controls = useAnimation();
  const [pulseCheck, setPulseCheck] = useState(false);
  const [bounceScore, setBounceScore] = useState(false);
  // raffle context when coming from /raffles page
  const location = useLocation();
  const [raffleForGame, setRaffleForGame] = useState<any | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [eligibleOrders, setEligibleOrders] = useState<any[]>([]);
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinMessage, setJoinMessage] = useState<string | null>(null);
  
  // Fetch recipes from blog API
  useEffect(() => {
    // Accept raffle passed via navigation state (from /raffles)
    try {
      const raffle = (location as any)?.state?.raffle;
      if (raffle) setRaffleForGame(raffle);
    } catch {}
    const fetchRecipes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/blog`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch recipes');
        }

        const data = await response.json();
        const allRecipes = Array.isArray(data?.data)
          ? data.data.filter((post: any) => post.postType === 'Recipe' && post.ingredients?.length > 0)
          : [];

        // Get exactly 5 random recipes, or all available if less than 5
        const shuffled = allRecipes.sort(() => 0.5 - Math.random());
        const selectedRecipes = shuffled.slice(0, Math.min(5, shuffled.length));

        const formattedRecipes: Recipe[] = selectedRecipes.map((recipe: any) => ({
          id: recipe._id,
          title: recipe.title,
          ingredients: recipe.ingredients || [],
          postType: 'Recipe'
        }));

        setRecipes(formattedRecipes);
        setGameState(prev => ({
          ...prev,
          totalQuestions: formattedRecipes.length,
          gamePhase: 'mode-selection'
        }));
        setLoading(false);
      } catch (err) {
        console.error('Error fetching recipes:', err);
        setError('Failed to load recipes. Please try again.');
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  

  const currentRecipe = recipes[gameState.currentRecipe];
  const currentIngredients = currentRecipe?.ingredients || [];

  // Generate a stable, recipe-scoped key for storing user answers so
  // identical ingredient names across different recipes don't collide.
  const makeAnswerKey = (ingredient: { name: string; measure: number; unit: string }, index?: number) => {
    // Use the visible recipe index to scope answers. Using the index avoids
    // relying on external IDs which might be missing or duplicated in test data.
    const recipeIndex = `r${gameState.currentRecipe}`;
    const idx = typeof index === 'number' ? index : 0;
    // Include the ingredient index for both modes so keys are unique within a recipe
    if (gameState.gameMode === 'measurement') return `${recipeIndex}:m:${idx}:${ingredient.name}`;
    // For ingredient-guessing mode, use the ingredient index to ensure uniqueness
    return `${recipeIndex}:i:${idx}`;
  };

  // Determine if the user has provided any answers for the currently-visible recipe
  const hasAnswerForCurrent = (() => {
    const recipeIndex = `r${gameState.currentRecipe}`;
    return Object.keys(gameState.userAnswers).some(k => k.startsWith(recipeIndex));
  })();

  const handleAnswerChange = (key: string, answer: string) => {
    // For measurement mode, only allow numeric input with optional decimal point
    // For ingredients mode, allow any text input
    if (gameState.gameMode === 'measurement') {
      if (answer === '' || /^[0-9]*(\.[0-9]*)?$/.test(answer)) {
        // Debug: log answer key and value
        // eslint-disable-next-line no-console
        console.debug('[MiniGame] handleAnswerChange', { key, answer });
        setGameState(prev => ({
          ...prev,
          userAnswers: {
            ...prev.userAnswers,
            [key]: answer
          }
        }));
      }
    } else {
      // Ingredients mode - allow any text
      // Debug: log answer key and value
      // eslint-disable-next-line no-console
      console.debug('[MiniGame] handleAnswerChange', { key, answer });
      setGameState(prev => ({
        ...prev,
        userAnswers: {
          ...prev.userAnswers,
          [key]: answer
        }
      }));
    }
  };

  const createParticles = (colorOrCount: string | number, countOrX: number = 10, x?: number) => {
    // Guard for environments without window (SSR)
    if (typeof window === 'undefined') return;

    // Determine whether first arg is a color or a count
    let color = '#f59e0b';
    let count = 10;
    // default pixel positions (center-ish)
    let px = window.innerWidth / 2;
    let py = window.innerHeight / 2;

    if (typeof colorOrCount === 'string') {
      // Called as createParticles(color, count?)
      color = colorOrCount;
      count = Math.max(1, Math.floor(countOrX));
      // optional pixel positions not supported in this overload, keep defaults or randomize slightly
      px = (Math.random() * window.innerWidth * 0.6) + (window.innerWidth * 0.2);
      py = (Math.random() * window.innerHeight * 0.4) + (window.innerHeight * 0.3);
    } else {
      // Called as createParticles(count, px?, py?)
      count = Math.max(1, Math.floor(colorOrCount));
      if (typeof countOrX === 'number') px = countOrX;
      if (typeof x === 'number') py = x;
    }

    // Convert pixel coordinates to viewport units used by render (vw/vh numbers)
    const xVw = Math.max(0, Math.min(100, (px / window.innerWidth) * 100));
    const yVh = Math.max(0, Math.min(100, (py / window.innerHeight) * 100));

    const createdIds: number[] = [];
    const newParticles = Array.from({ length: count }).map(() => {
      const id = Date.now() + Math.floor(Math.random() * 1000000);
      createdIds.push(id);
      // jitter positions slightly so particles don't overlap exactly
      const jitterX = xVw + (Math.random() - 0.5) * 3;
      const jitterY = yVh + (Math.random() - 0.5) * 3;
      return { id, x: jitterX, y: jitterY, color };
    });

    // Append particles to state
    setGameState(prev => ({
      ...prev,
      particles: [...prev.particles, ...newParticles]
    }));

    // Remove particles after animation completes
    setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        particles: prev.particles.filter(p => !createdIds.includes(p.id))
      }));
    }, 1400);
  };

  const checkAnswers = () => {
    if (!currentRecipe || gameState.showResults) return;

    // Debug: log the current answers snapshot before checking
    // eslint-disable-next-line no-console
    console.debug('[MiniGame] checkAnswers - userAnswers snapshot', { userAnswers: gameState.userAnswers, currentRecipeId: currentRecipe?.id, currentRecipeIndex: gameState.currentRecipe });

    let correctCount = 0;
    currentIngredients.forEach((ingredient, idx) => {
      const key = makeAnswerKey(ingredient, idx);
      if (gameState.gameMode === 'measurement') {
        const userAnswer = parseFloat(gameState.userAnswers[key]?.trim() || '0');
        const correctAnswer = ingredient.measure;
        // Compare numbers with small tolerance for floating point
        if (Math.abs(userAnswer - correctAnswer) < 0.01) {
          correctCount++;
        }
      } else {
        // Ingredients mode - compare text answers (case insensitive)
        const userAnswer = gameState.userAnswers[key]?.trim().toLowerCase() || '';
        const correctAnswer = ingredient.name.toLowerCase();
        if (userAnswer === correctAnswer) {
          correctCount++;
        }
      }
    });

    // New scoring: award 1 point for a recipe only if ALL its ingredients are correct.
    // This makes the total score an integer count of correct recipes (0..totalQuestions).
    const recipePerfect = correctCount === currentIngredients.length;
    const pointsEarned = recipePerfect ? 1 : 0;
    setGameState(prev => ({
      ...prev,
      score: prev.score + pointsEarned,
      showResults: true
    }));

    // Create particles based on performance
    if (correctCount === currentIngredients.length) {
      createParticles('#10b981', 24); // Green for perfect
      createParticles('#3b82f6', 16); // Blue accent
    } else if (correctCount > 0) {
      createParticles('#f59e0b', 18); // Yellow for partial
    } else {
      createParticles('#ef4444', 14); // Red for none correct
    }

    // Animate score update
    controls.start({
      scale: [1, 1.2, 1],
      y: [0, -8, 0],
      transition: { duration: 0.6 }
    });
    setBounceScore(true);
    setTimeout(() => setBounceScore(false), 1200);
  };

  const nextRecipe = () => {
    // Prevent accidental advancement if results aren't shown
    if (!gameState.showResults) return;

    if (gameState.currentRecipe < recipes.length - 1) {
      setGameState(prev => ({
        ...prev,
        currentRecipe: prev.currentRecipe + 1,
        userAnswers: {},
        showResults: false
      }));
    } else {
      setGameState(prev => ({
        ...prev,
        gamePhase: 'finished'
      }));
    }

    // Scroll to top when moving to next recipe or finishing game
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restartGame = () => {
    setGameState({
      currentRecipe: 0,
      score: 0,
      totalQuestions: recipes.length,
      gamePhase: 'mode-selection',
      gameMode: gameState.gameMode,
      userAnswers: {},
      showResults: false,
      showHints: false,
      particles: []
    });
  };

  const loadEligibleOrders = async () => {
    if (!raffleForGame) return setEligibleOrders([]);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/orders`, { method: 'GET' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || 'Failed to load orders');
      const orders = Array.isArray(body.orders) ? body.orders : [];
      const available = orders.filter((o: any) => !o.raffled && (!raffleForGame.minimumPurchase || (o.totalAmount >= raffleForGame.minimumPurchase)));
      setEligibleOrders(available);
    } catch (err) {
      setEligibleOrders([]);
      setJoinMessage((err as Error)?.message || 'Failed to load orders');
    }
  };

  const onClaimWithOrder = async (orderId: string) => {
    if (!raffleForGame) return;
    const entries = Math.min(6, 1 + (gameState.score || 0));
    setJoinLoading(true);
    setJoinMessage(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/raffle/${raffleForGame._id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, entries })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || 'Failed to join raffle');
      setJoinMessage('Successfully joined raffle — good luck!');
      setTimeout(() => {
        setShowClaimModal(false);
        setRaffleForGame(null);
      }, 1200);
    } catch (err) {
      setJoinMessage((err as Error)?.message || 'Failed to join raffle');
    } finally {
      setJoinLoading(false);
    }
  };

  // Claim raffle entries by calling protected API
  

  

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // green
    if (score >= 60) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const getScoreMessage = (score: number) => {
    if (score >= 80) return 'Excellent! You\'re a cocktail master!';
    if (score >= 60) return 'Good job! Keep practicing!';
    return 'Keep trying! You\'ll get better!';
  };

  if (loading) {
    return (
      <div className="mg-mini-game-page">
        <GlobalHeader />
        <div className="mg-game-container">
          <div className="mg-loading-screen">
            <motion.div
              className="mg-loading-spinner"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <h2>Loading Cocktail Recipes...</h2>
            <p>Preparing your mixology challenge!</p>
          </div>
        </div>
        <GlobalFooter />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mg-mini-game-page">
        <GlobalHeader />
        <div className="mg-game-container">
          <div className="mg-error-screen">
            <FiX className="mg-error-icon" />
            <h2>Oops! Something went wrong</h2>
            <p>{error}</p>
            <button className="mg-retry-btn" onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        </div>
        <GlobalFooter />
      </div>
    );
  }

  if (gameState.gamePhase === 'finished') {
    const percentScore = gameState.totalQuestions > 0 ? Math.round((gameState.score / gameState.totalQuestions) * 100) : 0;
    return (
      <div className="mg-mini-game-page">
        <GlobalHeader />
        <div className="mg-game-container">
          <motion.div
            className="mg-game-finished"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="mg-final-score"
              animate={controls}
            >
              <div
                className="mg-score-circle"
                style={{ borderColor: getScoreColor(percentScore) }}
              >
                <div className="mg-score-number" style={{ color: getScoreColor(percentScore) }}>
                  {`${gameState.score}/${gameState.totalQuestions}`}
                </div>
                <div className="mg-score-label">Points</div>
              </div>
            </motion.div>

            <h2 className="mg-finished-title">Game Complete!</h2>
            <p className="mg-finished-message">{getScoreMessage(percentScore)}</p>

            {raffleForGame && (
              <motion.div
                className="mg-finished-raffle-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="mg-finished-raffle-header">
                  <FiAward className="mg-finished-raffle-icon" />
                  <h3 className="mg-finished-raffle-title">Playing for Raffle</h3>
                </div>

                <div className="mg-finished-raffle-card">
                  <div className="mg-finished-raffle-image">
                    {raffleForGame.prize?.Image && (
                      <img src={raffleForGame.prize.Image} alt={raffleForGame.title} />
                    )}
                  </div>
                  <div className="mg-finished-raffle-info">
                    <h4 className="mg-finished-raffle-name">{raffleForGame.title}</h4>
                    <div className="mg-finished-raffle-entries">
                      <FiStar />
                      <span>You earned {Math.min(6, 1 + (gameState.score || 0))} entries!</span>
                    </div>
                  </div>
                </div>

                <motion.button
                  className="mg-finished-claim-btn"
                  onClick={async () => { await loadEligibleOrders(); setShowClaimModal(true); }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiAward />
                  Claim Entries
                </motion.button>
              </motion.div>
            )}
            

            <div className="mg-finished-stats">
              <div className="mg-stat">
                <span className="mg-stat-label">Recipes Mixed:</span>
                <span className="mg-stat-value">{gameState.totalQuestions}</span>
              </div>
              <div className="mg-stat">
                <span className="mg-stat-label">Total Score:</span>
                <span className="mg-stat-value">{gameState.score}</span>
              </div>
            </div>

            <div className="mg-finished-actions">
              <motion.button
                className="mg-play-again-btn"
                onClick={restartGame}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiRotateCcw /> Play Again
              </motion.button>
              <motion.button
                className="mg-home-btn"
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiHome /> Home
              </motion.button>
            </div>
          </motion.div>
        </div>
        {/* Claim modal */}
        <RaffleModal
          open={showClaimModal}
          raffle={raffleForGame}
          orders={eligibleOrders}
          loading={joinLoading}
          message={joinMessage}
          onClose={() => setShowClaimModal(false)}
          onClaim={onClaimWithOrder}
        />
        <GlobalFooter />
      </div>
    );
  }

  if (gameState.gamePhase === 'mode-selection') {
    return (
      <div className="mg-mini-game-page">
        <GlobalHeader />
        <div className="mg-game-container">
          <motion.div
            className="mg-mode-selection"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="mg-mode-title">Choose Your Challenge!</h1>
            <p className="mg-mode-description">Test your cocktail knowledge in two different ways and earn raffle entries!</p>

            <div className="mg-mode-options">
              <motion.div
                className="mg-mode-card"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setGameState(prev => ({ ...prev, gameMode: 'measurement', gamePhase: 'playing' }))}
              >
                <div className="mg-mode-icon">📏</div>
                <h3>Guess Measurements</h3>
                <p>See the ingredients and guess their quantities</p>
                <div className="mg-mode-example">
                  <div className="mg-example-ingredient">Vodka (oz)</div>
                  <div className="mg-example-input">?</div>
                </div>
              </motion.div>

              <motion.div
                className="mg-mode-card"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setGameState(prev => ({ ...prev, gameMode: 'ingredients', gamePhase: 'playing' }))}
              >
                <div className="mg-mode-icon">🥤</div>
                <h3>Guess Ingredients</h3>
                <p>See the measurements and guess what goes in</p>
                <div className="mg-mode-example">
                  <div className="mg-example-measurement">2 oz</div>
                  <div className="mg-example-input">?</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
        <GlobalFooter />
      </div>
    );
  }

  return (
    <>
      <div className="mg-mini-game-page">
      <GlobalHeader />
      <div className="mg-game-container">
        <div className="mg-game-header">
          <div className="mg-game-progress">
            <div className="mg-progress-bar">
              <motion.div
                className="mg-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${((gameState.currentRecipe + 1) / gameState.totalQuestions) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="mg-progress-text">
              Recipe {gameState.currentRecipe + 1} of {gameState.totalQuestions}
            </span>
          </div>
          <motion.div
            className={`mg-current-score ${bounceScore ? 'mg-animate-bounce' : ''}`}
            animate={controls}
          >
            Score: {gameState.score}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={gameState.currentRecipe}
            className="mg-recipe-card"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mg-recipe-header">
              <h2 className="mg-recipe-title">{currentRecipe?.title}</h2>
              <div className="recipe-header-actions">
                <div className="mg-recipe-type-badge">
                  <FiCoffee />
                  <span>Recipe</span>
                </div>

              </div>
            </div>

            <div className="mg-ingredients-section">
              <h3>{gameState.gameMode === 'measurement' ? 'Guess the Measurements!' : 'Guess the Ingredients!'}</h3>
              <button
                className={`mg-toggle-hints-btn ${gameState.showHints ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setGameState(prev => ({ ...prev, showHints: !prev.showHints }));
                }}
              >
                <FiHelpCircle />
                {gameState.showHints ? 'Hide Hints' : 'Show Hints'}
              </button>
              {gameState.showHints && (
                <motion.div
                  className="mg-hints-panel"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mg-hints-content">
                    <h4>💡 {gameState.gameMode === 'measurement' ? 'Measurement Hints:' : 'Ingredient Hints:'}</h4>
                    <ul>
                      {gameState.gameMode === 'measurement' ? (
                        <>
                          <li>The unit is already shown next to each ingredient - just enter the number!</li>
                          <li>Common measurements: oz (ounces), cup, tbsp (tablespoon), tsp (teaspoon), ml</li>
                          <li>Liquors are often measured in ounces (oz)</li>
                          <li>Sweeteners and juices are often in ounces or cups</li>
                          <li>Use decimals for precise measurements (e.g., 0.5, 1.25)</li>
                        </>
                      ) : (
                        <>
                          <li>Think about what typically goes into cocktails</li>
                          <li>Common spirits: vodka, gin, rum, tequila, whiskey</li>
                          <li>Common mixers: soda, juice, syrup, bitters</li>
                          <li>Garnishes and other ingredients: lime, lemon, mint, sugar</li>
                          <li>Pay attention to the measurements - larger amounts are often spirits</li>
                        </>
                      )}
                    </ul>
                  </div>
                </motion.div>
              )}
              <div className="mg-ingredients-list">
                {currentIngredients.map((ingredient, index) => {
                  const itemKey = `${gameState.currentRecipe}-${index}-${gameState.gameMode === 'measurement' ? ingredient.name : ingredient.measure + '-' + ingredient.unit}`;
                  const answerKey = makeAnswerKey(ingredient, index);
                  const rawAnswer = (gameState.userAnswers[answerKey] || '').toString();
                  const isMeasurementMode = gameState.gameMode === 'measurement';
                  const numericAnswer = parseFloat(rawAnswer.trim() || '0');
                  const isCorrect = isMeasurementMode
                    ? Math.abs(numericAnswer - ingredient.measure) < 0.01
                    : rawAnswer.trim().toLowerCase() === ingredient.name.toLowerCase();

                  return (
                    <motion.div
                      key={itemKey}
                      className="mg-ingredient-item"
                      data-ingredient={ingredient.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={
                        gameState.showResults && !isCorrect
                          ? { opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }
                          : { opacity: 1, y: 0 }
                      }
                      style={{
                        boxShadow: gameState.showResults && isCorrect ? '0 0 12px rgba(16,185,129,0.35)' : undefined
                      }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="mg-ingredient-name">
                        {isMeasurementMode ? (
                          <>
                            {ingredient.name} <span className="mg-unit-display">({ingredient.unit})</span>
                          </>
                        ) : (
                          <>
                            <span className="mg-measurement-display">{ingredient.measure} {ingredient.unit}</span>
                          </>
                        )}
                      </div>
                      <div className="mg-measurement-input">
                        <input
                          type={isMeasurementMode ? 'text' : 'text'}
                          inputMode={isMeasurementMode ? 'numeric' : 'text'}
                          pattern={isMeasurementMode ? '[0-9]*(\\.[0-9]*)?' : undefined}
                          placeholder={isMeasurementMode ? 'e.g., 2, 1.5, 0.25...' : 'e.g., vodka, lime juice...'}
                          value={rawAnswer}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleAnswerChange(answerKey, e.target.value);
                          }}
                          disabled={gameState.showResults}
                          className={gameState.showResults ? 'disabled' : ''}
                        />
                        {gameState.showResults && (
                          <motion.div
                            className={`mg-result-indicator ${isCorrect ? 'correct' : 'incorrect'}`}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2 }}
                            onAnimationComplete={() => {
                              if (isCorrect) {
                                try {
                                  const rect = document.querySelector(`[data-ingredient="${ingredient.name}"]`)?.getBoundingClientRect();
                                  if (rect) {
                                    createParticles(8, rect.left + rect.width / 2, rect.top + rect.height / 2);
                                  }
                                } catch (error) {
                                  // Silently handle any DOM query errors
                                  console.warn('Particle creation failed:', error);
                                }
                              }
                            }}
                          >
                            {isCorrect ? <FiCheck /> : <FiX />}
                          </motion.div>
                        )}
                      </div>
                      {gameState.showResults && (
                        <motion.div
                          className="mg-correct-answer"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                        >
                          Correct: {isMeasurementMode ? `${ingredient.measure} ${ingredient.unit}` : ingredient.name}
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="mg-game-actions">
              {!gameState.showResults ? (
                <motion.button
                  className={`mg-check-btn ${pulseCheck ? 'mg-animate-pulse' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPulseCheck(true);
                    setTimeout(() => setPulseCheck(false), 600);
                    checkAnswers();
                  }}
                  disabled={!hasAnswerForCurrent}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Check Answers
                </motion.button>
              ) : (
                <motion.button
                  className="mg-next-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextRecipe();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {gameState.currentRecipe < recipes.length - 1 ? 'Next Recipe' : 'Finish Game'}
                  <FiChevronRight />
                </motion.button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Particle Overlay */}
      <div className="mg-particles-container">
        {gameState.particles.map((p) => {
          const dx = (Math.random() - 0.5) * 60;
          const dy = - (20 + Math.random() * 60);
          const rot = Math.random() * 180;
          return (
            <motion.div
              key={p.id}
              className="mg-particle"
              style={{ left: `${p.x}vw`, top: `${p.y}vh`, backgroundColor: p.color }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, x: dx, y: dy, rotate: rot }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          );
        })}
      </div>
      
      
      
      <GlobalFooter />
    </div>
    
  </>
  );
};

export default MiniGame;
