import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Animated,
  SafeAreaView,
  Vibration,
  StatusBar,
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';

// Ativar LayoutAnimation no Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SQUARE_SIZE = 45;
const COLORS = {
  bg: '#121214',
  primary: '#8257e5',
  secondary: '#04d361',
  danger: '#e51c44',
  text: '#e1e1e6',
  card: '#202024',
  border: '#29292e',
  info: '#00B4D8'
};

// --- COMPONENTES AUXILIARES ---

const TimerBar = ({ duration, onFinish }) => {
  const widthAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    widthAnim.setValue(1);
    Animated.timing(widthAnim, {
      toValue: 0,
      duration: duration,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished && onFinish) onFinish();
    });
  }, [duration]);

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  return (
    <View style={styles.timerContainer}>
      <Animated.View style={[styles.timerFill, { width: widthInterpolated }]} />
    </View>
  );
};

const Square = ({ color, startPos, shouldMove, bounds }) => {
  const moveAnim = useRef(new Animated.ValueXY(startPos)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();

    if (shouldMove && bounds) {
      const runAnimation = () => {
        const maxX = bounds.w - SQUARE_SIZE;
        const maxY = bounds.h - SQUARE_SIZE;
        const destX = Math.max(0, Math.random() * maxX);
        const destY = Math.max(0, Math.random() * maxY);
        const duration = 1500 + Math.random() * 1500;

        Animated.timing(moveAnim, {
          toValue: { x: destX, y: destY },
          duration: duration,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) runAnimation();
        });
      };
      runAnimation();
    } else {
      moveAnim.setValue(startPos);
      moveAnim.stopAnimation();
    }
    return () => moveAnim.stopAnimation();
  }, [shouldMove, bounds]);

  return (
    <Animated.View
      style={[
        styles.square,
        {
          backgroundColor: color,
          transform: [
            { translateX: moveAnim.x },
            { translateY: moveAnim.y },
            { scale: scaleAnim }
          ],
          left: 0, top: 0
        },
      ]}
    />
  );
};

const Numpad = ({ onPressNumber, onDelete, onConfirm }) => {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <View style={styles.numpadContainer}>
      <View style={styles.numpadGrid}>
        {numbers.map((num) => (
          <TouchableOpacity 
            key={num} 
            style={styles.numButton} 
            onPress={() => onPressNumber(num.toString())}
            activeOpacity={0.7}
          >
            <Text style={styles.numText}>{num}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={[styles.numButton, styles.actionButton]} onPress={onDelete}>
          <Text style={[styles.numText, { color: COLORS.danger }]}>⌫</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.numButton} onPress={() => onPressNumber('0')}>
          <Text style={styles.numText}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.numButton, styles.confirmButton]} onPress={onConfirm}>
          <Text style={[styles.numText, { color: '#fff' }]}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// --- COMPONENTE PRINCIPAL ---

export default function JogoMemoria() {
  const [gameState, setGameState] = useState('MENU');
  const [gameMode, setGameMode] = useState('SOLO');
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  
  const [level, setLevel] = useState(1);
  const [squareCount, setSquareCount] = useState(3);
  const [timeVisible, setTimeVisible] = useState(2000);
  const [generatedSquares, setGeneratedSquares] = useState([]);
  const [gameArea, setGameArea] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if ((gameState === 'VIEWING') && gameArea) {
      startRoundLogic();
    }
  }, [level, gameState, gameArea]);

  const initGame = (mode) => {
    setGameMode(mode);
    setScores({ p1: 0, p2: 0 });
    setCurrentPlayer(1);
    setLevel(1);
    setGameState('VIEWING');
  };

  const startRoundLogic = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    const calculatedTime = Math.max(800, 2000 - (level - 1) * 80);
    const minSquares = 2 + Math.floor((level - 1) / 2);
    const count = minSquares + Math.floor(Math.random() * 3);

    setTimeVisible(calculatedTime);
    setSquareCount(count);
    setUserAnswer("");
    setFeedback(null);
    fadeAnim.setValue(1);

    const maxX = gameArea.w - SQUARE_SIZE;
    const maxY = gameArea.h - SQUARE_SIZE;

    const squaresArray = Array.from({ length: count }).map((_, i) => ({
      id: i,
      color: getRandomColor(),
      x: Math.max(0, Math.random() * maxX),
      y: Math.max(0, Math.random() * maxY)
    }));
    setGeneratedSquares(squaresArray);
  };

  const handleTimerFinish = () => {
    if (gameState === 'VIEWING') {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true
      }).start(() => {
        setGameState('ANSWERING');
        fadeAnim.setValue(1);
      });
    }
  };

  const getRandomColor = () => {
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#1A535C', '#F7FFF7', '#FF9F1C'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleNumPress = (num) => {
    if (userAnswer.length < 2) {
      setUserAnswer(prev => prev + num);
      Vibration.vibrate(10);
    }
  };

  const checkAnswer = () => {
    const intAnswer = parseInt(userAnswer, 10);
    if (isNaN(intAnswer) || userAnswer === "") return;

    if (intAnswer === squareCount) {
      Vibration.vibrate([0, 50]);
      setFeedback({ type: 'success', msg: 'Excelente!' });
      setGameState('FEEDBACK');
    } else {
      Vibration.vibrate(400);
      setFeedback({ type: 'error', msg: `Eram ${squareCount} quadrados` });
      setGameState('FEEDBACK');
    }
  };

  const handleNextAction = () => {
    if (feedback?.type === 'success') {
      setLevel(prev => prev + 1);
      setGameState('VIEWING');
    } else {
      handleGameOver();
    }
  };

  const handleGameOver = () => {
    if (gameMode === 'SOLO') {
      setLevel(1);
      setGameState('VIEWING');
    } else {
      const finalLevel = level - 1;
      
      if (currentPlayer === 1) {
        setScores(prev => ({ ...prev, p1: finalLevel }));
        setGameState('TURN_SWITCH');
      } else {
        setScores(prev => ({ ...prev, p2: finalLevel }));
        setGameState('FINAL_RESULT');
      }
    }
  };

  const startPlayer2 = () => {
    setCurrentPlayer(2);
    setLevel(1);
    setGameState('VIEWING');
  };

  const resetToMenu = () => {
    // Reseta todos os estados críticos e volta para o menu
    setGameState('MENU');
    setGameArea(null);
    setFeedback(null);
    setUserAnswer("");
    setGeneratedSquares([]);
  };

  // --- RENDERIZAÇÃO DAS TELAS ---

  if (gameState === 'MENU') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <View style={styles.menuContainer}>
          <Text style={styles.title}>MEMÓRIA VISUAL</Text>
          <Text style={styles.subtitle}>Treine seu cérebro</Text>
          
          <TouchableOpacity style={styles.menuButton} onPress={() => initGame('SOLO')}>
            <Text style={styles.menuButtonText}>1 JOGADOR</Text>
            <Text style={styles.menuButtonSub}>Errou, volta ao início</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuButton, styles.menuButtonSecondary]} onPress={() => initGame('MULTI')}>
            <Text style={styles.menuButtonText}>2 JOGADORES</Text>
            <Text style={styles.menuButtonSub}>Quem vai mais longe?</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (gameState === 'TURN_SWITCH') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerPrompt}>
          <Text style={styles.turnTitle}>Fim do Jogador 1</Text>
          <Text style={styles.turnScore}>Nível alcançado: {scores.p1}</Text>
          <View style={styles.divider} />
          <Text style={styles.turnSubtitle}>Pronto, Jogador 2?</Text>
          <TouchableOpacity style={styles.mainButton} onPress={startPlayer2}>
            <Text style={styles.mainButtonText}>INICIAR JOGADOR 2</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (gameState === 'FINAL_RESULT') {
    const p1 = scores.p1;
    const p2 = level - 1;

    let winnerText = "EMPATE!";
    let winnerColor = COLORS.info;
    
    if (p1 > p2) {
      winnerText = "JOGADOR 1 VENCEU!";
      winnerColor = COLORS.primary;
    } else if (p2 > p1) {
      winnerText = "JOGADOR 2 VENCEU!";
      winnerColor = COLORS.secondary;
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerPrompt}>
          <Text style={[styles.winnerTitle, { color: winnerColor }]}>{winnerText}</Text>
          
          <View style={styles.scoreBoard}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreLabel}>Jogador 1</Text>
              <Text style={styles.scoreValue}>{p1}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.scoreItem}>
              <Text style={styles.scoreLabel}>Jogador 2</Text>
              <Text style={styles.scoreValue}>{p2}</Text>
            </View>
          </View>



          <TouchableOpacity style={styles.mainButton} onPress={resetToMenu}>
            <Text style={styles.mainButtonText}>VOLTAR AO MENU</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          {/* LADO ESQUERDO: Botão Voltar + Nível */}
          <View style={styles.headerLeftGroup}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={resetToMenu}
              activeOpacity={0.6}
            >
              <Text style={styles.backButtonText}>ᐸ</Text>
            </TouchableOpacity>

            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>NÍVEL {level}</Text>
            </View>
          </View>

          {/* LADO DIREITO: Player (se multi) */}
          {gameMode === 'MULTI' && (
             <View style={[styles.playerBadge, { borderColor: currentPlayer === 1 ? COLORS.primary : COLORS.secondary }]}>
               <Text style={[styles.playerText, { color: currentPlayer === 1 ? COLORS.primary : COLORS.secondary }]}>
                 P{currentPlayer}
               </Text>
             </View>
          )}
        </View>
        
        {gameState === 'VIEWING' && (
          <TimerBar duration={timeVisible} onFinish={handleTimerFinish} />
        )}
      </View>

      <View 
        style={styles.gameArea} 
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          if (!gameArea || gameArea.w !== width || gameArea.h !== height) {
            setGameArea({ w: width, h: height });
          }
        }}
      >
        {gameState === 'VIEWING' && gameArea && (
           <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
             {generatedSquares.map((sq) => (
               <Square 
                 key={sq.id} 
                 color={sq.color} 
                 startPos={{ x: sq.x, y: sq.y }}
                 shouldMove={level > 10}
                 bounds={gameArea}
               />
             ))}
           </Animated.View>
        )}

        {gameState === 'ANSWERING' && (
          <View style={styles.centerPrompt}>
            <Text style={styles.promptText}>Quantos quadrados?</Text>
            <View style={styles.inputDisplay}>
              <Text style={styles.inputText}>{userAnswer || "_"}</Text>
            </View>
          </View>
        )}

        {gameState === 'FEEDBACK' && feedback && (
          <View style={styles.centerPrompt}>
            <View style={[styles.iconCircle, feedback.type === 'error' && { borderColor: COLORS.danger }]}>
                <Text style={styles.feedbackIcon}>{feedback.type === 'success' ? '✓' : '✕'}</Text>
            </View>
            <Text style={styles.feedbackTitle}>{feedback.type === 'success' ? 'ACERTOU!' : 'ERROU...'}</Text>
            <Text style={styles.feedbackSubtitle}>{feedback.msg}</Text>
            
            <TouchableOpacity 
              style={[
                styles.mainButton, 
                { backgroundColor: feedback.type === 'success' ? COLORS.secondary : COLORS.danger }
              ]} 
              onPress={handleNextAction}
            >
              <Text style={styles.mainButtonText}>
                {feedback.type === 'success' ? 'PRÓXIMO' : (gameMode === 'SOLO' ? 'REINICIAR JOGO' : 'CONTINUAR')}
              </Text>
            </TouchableOpacity>
            {feedback.type === 'error' && gameMode === 'SOLO' && (
               <Text style={styles.restartNote}>Voltar ao Nível 1</Text>
            )}
          </View>
        )}
      </View>

      <View style={styles.controlsArea}>
        {gameState === 'ANSWERING' && (
          <Numpad 
            onPressNumber={handleNumPress} 
            onDelete={() => {
              setUserAnswer(prev => prev.slice(0, -1));
              Vibration.vibrate(10);
            }}
            onConfirm={checkAnswer}
          />
        )}
        {gameState === 'VIEWING' && (
           <Text style={styles.hintText}>Memorize a posição e quantidade...</Text>
        )}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  // --- MENU STYLES ---
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 5,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 50,
    opacity: 0.7,
  },
  menuButton: {
    backgroundColor: COLORS.card,
    width: '100%',
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  menuButtonSecondary: {
    borderColor: COLORS.secondary,
  },
  menuButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  menuButtonSub: {
    color: '#888',
    fontSize: 14,
  },
  // --- HEADER & NAV ---
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    height: 80,
    justifyContent: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backButtonText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 22,
    // Pequeno ajuste visual para centralizar a seta
    marginLeft: -2, 
  },
  levelBadge: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  levelText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
  },
  playerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: COLORS.card,
  },
  playerText: {
    fontWeight: '900',
    fontSize: 14,
  },
  // --- GAME ---
  timerContainer: {
    height: 6,
    backgroundColor: COLORS.card,
    borderRadius: 3,
    overflow: 'hidden',
    width: '100%',
  },
  timerFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  gameArea: {
    flex: 1, 
    margin: 10,
    backgroundColor: '#18181b', 
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden', 
    justifyContent: 'center', 
  },
  square: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'absolute',
  },
  centerPrompt: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
  },
  promptText: {
    color: COLORS.text,
    fontSize: 18,
    marginBottom: 15,
    opacity: 0.8,
  },
  inputDisplay: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  inputText: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  controlsArea: {
    height: Dimensions.get('window').height * 0.35,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
  },
  // --- NUMPAD ---
  numpadContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  numpadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  numButton: {
    width: '30%',
    aspectRatio: 1.8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
  },
  numText: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '600',
  },
  actionButton: { backgroundColor: 'transparent' },
  confirmButton: { backgroundColor: COLORS.secondary },
  
  // --- FEEDBACK & RESULTS ---
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  feedbackIcon: {
    fontSize: 40,
    color: '#fff',
  },
  feedbackTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  feedbackSubtitle: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 25,
  },
  mainButton: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    width: '80%',
    alignItems: 'center',
    backgroundColor: COLORS.secondary
  },
  mainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  restartNote: {
    marginTop: 10,
    color: '#666',
    fontSize: 12,
  },
  hintText: {
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    fontStyle: 'italic',
  },
  // --- MULTIPLAYER SCREENS ---
  turnTitle: {
    fontSize: 24,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  turnScore: {
    fontSize: 18,
    color: '#fff',
  },
  divider: {
    height: 1,
    width: '50%',
    backgroundColor: COLORS.border,
    marginVertical: 30,
  },
  turnSubtitle: {
    fontSize: 20,
    color: '#fff',
    marginBottom: 30,
  },
  winnerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 40,
    textAlign: 'center',
  },
  scoreBoard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 50,
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 16,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#888',
    marginBottom: 5,
  },
  scoreValue: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  verticalDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  turnTitleNew: {
    fontSize: 28,
    color: COLORS.text, // Mudança para texto padrão
    fontWeight: 'bold',
    marginBottom: 40,
    letterSpacing: 1,
    opacity: 0.9,
  },
  turnLabel: {
    fontSize: 16,
    color: COLORS.primary,
    textTransform: 'uppercase',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  p1ScoreCard: {
    backgroundColor: COLORS.primary + '30', // Fundo semitransparente com a cor primária
    borderColor: COLORS.primary,
    borderWidth: 2,
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
    width: '60%',
  },
  p1ScoreValue: {
    color: COLORS.primary,
    fontSize: 64,
    fontWeight: '900',
    lineHeight: 70,
  },
  p1ScoreLabel: {
    color: COLORS.text,
    opacity: 0.7,
    marginTop: 5,
    fontSize: 14,
  },
  


  centerPrompt: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },

  turnTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },

  turnScore: {
    fontSize: 20,
    fontWeight: '500',
    color: '#B5FF8A',  // verde suave de destaque
    marginBottom: 15,
  },

  divider: {
    width: '80%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 18,
  },

  turnSubtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },

  mainButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },

  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },


  centerPrompt: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        paddingHorizontal: 20,
    },
    turnTitle: {
        fontSize: 24,
        color: COLORS.text,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    turnSubtitle: {
        fontSize: 18,
        color: COLORS.text,
        marginBottom: 20,
        opacity: 0.8,
    },
    turnScore: {
        fontSize: 32,
        color: COLORS.primary,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    winnerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
    },
    scoreBoard: {
        flexDirection: 'row',
        backgroundColor: COLORS.card,
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 40,
        width: '100%',
        justifyContent: 'space-around',
    },
    scoreItem: {
        alignItems: 'center',
    },
    scoreLabel: {
        color: '#888',
        fontSize: 14,
        marginBottom: 5,
    },
    scoreValue: {
        color: '#fff',
        fontSize: 36,
        fontWeight: 'bold',
    },
    verticalDivider: {
        width: 1,
        backgroundColor: COLORS.border,
        height: '100%',
    },
    divider: {
        height: 1,
        width: '60%',
        backgroundColor: COLORS.border,
        marginVertical: 20,
    },
    mainButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 18,
        paddingHorizontal: 40,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
        marginBottom: 15,
    },
    mainButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});