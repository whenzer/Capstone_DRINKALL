import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { FiChevronRight, FiCheck, FiX, FiCoffee, FiRotateCcw, FiHome, FiHelpCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { API_BASE_URL } from '../utils/apiService';
import '../styles/miniGame.css';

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
  gamePhase: 'loading' | 'playing' | 'finished';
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
    userAnswers: {},
    showResults: false,
    showHints: false,
    particles: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const controls = useAnimation();

  // Fetch recipes from blog API
  useEffect(() => {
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

        // Get at least 5 random recipes, or all available if less than 5
        const shuffled = allRecipes.sort(() => 0.5 - Math.random());
        const selectedRecipes = shuffled.slice(0, Math.max(5, shuffled.length));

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
          gamePhase: 'playing'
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

  const handleAnswerChange = (ingredientName: string, answer: string) => {
    setGameState(prev => ({
      ...prev,
      userAnswers: {
        ...prev.userAnswers,
        [ingredientName]: answer
      }
    }));
  };

  const createParticles = (colorOrCount: string | number, countOrX: number = 10, x?: number, y?: number) => {
    // Prevent particle creation if game is not in playing phase
    if (gameState.gamePhase !== 'playing') return;
    
    // Support two call signatures:
    //  - createParticles(color: string, count?: number)
    //  - createParticles(count: number, x?: number, y?: number)
    let color = '#10b981';
    let count = 10;
    let posX: number | undefined;
    let posY: number | undefined;

    if (typeof colorOrCount === 'string') {
      color = colorOrCount;
      count = typeof countOrX === 'number' ? countOrX : 10;
      posX = x;
      posY = y;
    } else {
      count = colorOrCount;
      posX = countOrX;
      posY = x;
    }

    // Limit particle count to prevent performance issues
    count = Math.min(count, 50);

    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x: typeof posX === 'number' ? posX : Math.random() * 100,
      y: typeof posY === 'number' ? posY : Math.random() * 100,
      color
    }));

    setGameState(prev => ({
      ...prev,
      particles: [...prev.particles, ...newParticles]
    }));

    // Remove particles after animation
    setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        particles: prev.particles.filter(p => !newParticles.find(np => np.id === p.id))
      }));
    }, 2000);
  };

  const checkAnswers = () => {
    if (!currentRecipe || gameState.showResults) return;

    let correctCount = 0;
    currentIngredients.forEach(ingredient => {
      const userAnswer = parseFloat(gameState.userAnswers[ingredient.name]?.trim() || '0');
      const correctAnswer = ingredient.measure;

      // Compare numbers with small tolerance for floating point
      if (Math.abs(userAnswer - correctAnswer) < 0.01) {
        correctCount++;
      }
    });

    const points = Math.round((correctCount / currentIngredients.length) * 100);
    setGameState(prev => ({
      ...prev,
      score: prev.score + points,
      showResults: true
    }));

    // Create particles based on performance
    if (correctCount === currentIngredients.length) {
      createParticles('#10b981', 20); // Green for perfect
    } else if (correctCount > 0) {
      createParticles('#f59e0b', 15); // Yellow for partial
    } else {
      createParticles('#ef4444', 10); // Red for none correct
    }

    // Animate score update
    controls.start({
      scale: [1, 1.2, 1],
      transition: { duration: 0.5 }
    });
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
  };

  const restartGame = () => {
    setGameState({
      currentRecipe: 0,
      score: 0,
      totalQuestions: recipes.length,
      gamePhase: 'playing',
      userAnswers: {},
      showResults: false,
      showHints: false,
      particles: []
    });
  };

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
      <div className="mini-game-page">
        <GlobalHeader />
        <div className="game-container">
          <div className="loading-screen">
            <motion.div
              className="loading-spinner"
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
      <div className="mini-game-page">
        <GlobalHeader />
        <div className="game-container">
          <div className="error-screen">
            <FiX className="error-icon" />
            <h2>Oops! Something went wrong</h2>
            <p>{error}</p>
            <button className="retry-btn" onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        </div>
        <GlobalFooter />
      </div>
    );
  }

  if (gameState.gamePhase === 'finished') {
    const finalScore = Math.round(gameState.score / gameState.totalQuestions);
    return (
      <div className="mini-game-page">
        <GlobalHeader />
        <div className="game-container">
          <motion.div
            className="game-finished"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="final-score"
              animate={controls}
            >
              <div
                className="score-circle"
                style={{ borderColor: getScoreColor(finalScore) }}
              >
                <div className="score-number" style={{ color: getScoreColor(finalScore) }}>
                  {finalScore}
                </div>
                <div className="score-label">Points</div>
              </div>
            </motion.div>

            <h2 className="finished-title">Game Complete!</h2>
            <p className="finished-message">{getScoreMessage(finalScore)}</p>

            <div className="finished-stats">
              <div className="stat">
                <span className="stat-label">Recipes Mixed:</span>
                <span className="stat-value">{gameState.totalQuestions}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Total Score:</span>
                <span className="stat-value">{gameState.score}</span>
              </div>
            </div>

            <div className="finished-actions">
              <motion.button
                className="play-again-btn"
                onClick={restartGame}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiRotateCcw /> Play Again
              </motion.button>
              <motion.button
                className="home-btn"
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiHome /> Home
              </motion.button>
            </div>
          </motion.div>
        </div>
        <GlobalFooter />
      </div>
    );
  }

  return (
    <div className="mini-game-page">
      <GlobalHeader />
      <div className="game-container">
        <div className="game-header">
          <div className="game-progress">
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${((gameState.currentRecipe + 1) / gameState.totalQuestions) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="progress-text">
              Recipe {gameState.currentRecipe + 1} of {gameState.totalQuestions}
            </span>
          </div>
          <motion.div
            className="current-score"
            animate={controls}
          >
            Score: {gameState.score}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={gameState.currentRecipe}
            className="recipe-card"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="recipe-header">
              <h2 className="recipe-title">{currentRecipe?.title}</h2>
              <div className="recipe-header-actions">
                <div className="recipe-type-badge">
                  <FiCoffee />
                  <span>Recipe</span>
                </div>

              </div>
            </div>

            <div className="ingredients-section">
              <h3>Guess the Measurements!</h3>
              <button
                className={`toggle-hints-btn ${gameState.showHints ? 'active' : ''}`}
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
                  className="hints-panel"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="hints-content">
                    <h4>💡 Measurement Hints:</h4>
                    <ul>
                      <li>The unit is already shown next to each ingredient - just enter the number!</li>
                      <li>Common measurements: oz (ounces), cup, tbsp (tablespoon), tsp (teaspoon), ml</li>
                      <li>Liquors are often measured in ounces (oz)</li>
                      <li>Sweeteners and juices are often in ounces or cups</li>
                      <li>Use decimals for precise measurements (e.g., 0.5, 1.25)</li>
                    </ul>
                  </div>
                </motion.div>
              )}
              <div className="ingredients-list">
                {currentIngredients.map((ingredient, index) => (
                  <motion.div
                    key={ingredient.name}
                    className="ingredient-item"
                    data-ingredient={ingredient.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="ingredient-name">
                      {ingredient.name} <span className="unit-display">({ingredient.unit})</span>
                    </div>
                    <div className="measurement-input">
                      <input
                        type="number"
                        placeholder="e.g., 2, 1.5, 0.25..."
                        value={gameState.userAnswers[ingredient.name] || ''}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleAnswerChange(ingredient.name, e.target.value);
                        }}
                        disabled={gameState.showResults}
                        className={gameState.showResults ? 'disabled' : ''}
                        min="0"
                        step="0.01"
                      />
                      {gameState.showResults && (
                        <motion.div
                          className={`result-indicator ${
                            Math.abs(parseFloat(gameState.userAnswers[ingredient.name]?.trim() || '0') - ingredient.measure) < 0.01
                              ? 'correct'
                              : 'incorrect'
                          }`}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2 }}
                          onAnimationComplete={() => {
                            if (Math.abs(parseFloat(gameState.userAnswers[ingredient.name]?.trim() || '0') - ingredient.measure) < 0.01) {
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
                          {Math.abs(parseFloat(gameState.userAnswers[ingredient.name]?.trim() || '0') - ingredient.measure) < 0.01 ? (
                            <FiCheck />
                          ) : (
                            <FiX />
                          )}
                        </motion.div>
                      )}
                    </div>
                    {gameState.showResults && (
                      <motion.div
                        className="correct-answer"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                      >
                        Correct: {ingredient.measure} {ingredient.unit}
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="game-actions">
              {!gameState.showResults ? (
                <motion.button
                  className="check-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    checkAnswers();
                  }}
                  disabled={Object.keys(gameState.userAnswers).length === 0}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Check Answers
                </motion.button>
              ) : (
                <motion.button
                  className="next-btn"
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
      <GlobalFooter />
    </div>
  );
};

export default MiniGame;