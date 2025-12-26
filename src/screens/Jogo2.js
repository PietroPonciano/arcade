import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    SafeAreaView, 
    StatusBar, 
    TouchableOpacity, 
    Vibration,
    BackHandler,
    Platform,
    UIManager,
    Dimensions
} from 'react-native';
import Timer from '../components/Timer';
import Grid from '../components/Grid';
import { generateGrid } from '../utils/generateGrid';

// Ativar LayoutAnimation no Android (igual ao código de referência)
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- CONFIGURAÇÕES GLOBAIS (Estilo Unificado) ---
const INITIAL_TIME = 7000; 
const TIME_DECREMENT = 250; 

const COLORS = {
    bg: '#121214',
    primary: '#8257e5',
    secondary: '#04d361',
    danger: '#e51c44',
    text: '#e1e1e6',
    card: '#202024',
    border: '#29292e',
    info: '#00B4D8',
    header: '#1f1f23', // Mantido para compatibilidade, mas pode ajustar
    success: '#04d361'
};

const APP_STATES = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    INTERMISSION: 'INTERMISSION', 
    GAME_OVER: 'GAME_OVER'
};

export default function App() {
    // --- ESTADOS DE CONTROLE ---
    const [appState, setAppState] = useState(APP_STATES.MENU);
    const [gameMode, setGameMode] = useState('SINGLE'); 
    
    // Dados do Jogo
    const [level, setLevel] = useState(1);
    const [gridData, setGridData] = useState([]);
    const [gridSize, setGridSize] = useState(3);
    const [feedback, setFeedback] = useState(null);
    
    // Timer
    const [timerDuration, setTimerDuration] = useState(INITIAL_TIME);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(INITIAL_TIME);

    // Multiplayer
    const [currentPlayer, setCurrentPlayer] = useState(1);
    const [scores, setScores] = useState({ p1: 0, p2: 0 });

    // --- LÓGICA DO JOGO ---

    const setupLevel = useCallback((lvl) => {
        setFeedback(null);
        setIsTimerRunning(false);
        
        const { gridData, gridSize } = generateGrid(lvl);
        setGridData(gridData);
        setGridSize(gridSize);

        const newDuration = Math.max(2000, INITIAL_TIME - (lvl - 1) * TIME_DECREMENT);
        setTimerDuration(newDuration);
        setTimeRemaining(newDuration);
        
        setTimeout(() => {
            setIsTimerRunning(true);
        }, 400); 
    }, []);

    useEffect(() => {
        if (appState === APP_STATES.PLAYING) {
            setupLevel(level);
        }
    }, [level, appState, setupLevel]);

    useEffect(() => {
        const backAction = () => {
            if (appState !== APP_STATES.MENU) {
                handleExitToMenu();
                return true;
            }
            return false;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [appState]);

    // --- AÇÕES DO USUÁRIO ---

    const handleStartGame = (mode) => {
        setGameMode(mode);
        setCurrentPlayer(1);
        setScores({ p1: 0, p2: 0 });
        setLevel(1);
        setAppState(APP_STATES.PLAYING);
    };

    const handleItemPress = (id, isAnomaly) => {
        setIsTimerRunning(false); 
        
        if (isAnomaly) {
            Vibration.vibrate(50);
            setFeedback('success');
            setTimeout(() => {
                setLevel(prev => prev + 1);
            }, 700);
        } else {
            Vibration.vibrate(400);
            setFeedback('error');
            setTimeout(() => {
                handleGameOver();
            }, 1000);
        }
    };

    const handleTimerFinish = () => {
        if (appState === APP_STATES.PLAYING && isTimerRunning) {
            Vibration.vibrate(800);
            setFeedback('error');
            setIsTimerRunning(false);
            setTimeout(() => {
                handleGameOver();
            }, 500);
        }
    };

    const handleGameOver = () => {
        const finalScore = level - 1; 

        if (gameMode === 'SINGLE') {
            setScores({ p1: finalScore, p2: 0 });
            setAppState(APP_STATES.GAME_OVER);
        } else {
            if (currentPlayer === 1) {
                setScores(prev => ({ ...prev, p1: finalScore }));
                setAppState(APP_STATES.INTERMISSION);
            } else {
                setScores(prev => ({ ...prev, p2: finalScore }));
                setAppState(APP_STATES.GAME_OVER);
            }
        }
    };

    const startPlayerTwo = () => {
        setCurrentPlayer(2);
        setLevel(1);
        setAppState(APP_STATES.PLAYING);
    };

    const handleExitToMenu = () => {
        setIsTimerRunning(false);
        setAppState(APP_STATES.MENU);
        setFeedback(null);
    };

    // --- RENDERIZAÇÃO ---

    const TimeDisplay = useMemo(() => {
        const seconds = Math.floor(timeRemaining / 1000);
        const millis = Math.floor((timeRemaining % 1000) / 100);
        return `${seconds}.${millis}s`;
    }, [timeRemaining]);

    // 1. TELA DE MENU (ESTILO NOVO)
    if (appState === APP_STATES.MENU) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
                <View style={styles.menuContainer}>
                    <Text style={styles.title}>PATTERN HUNT</Text>
                    <Text style={styles.subtitle}>Encontre o intruso</Text>
                    
                    <TouchableOpacity style={styles.menuButton} onPress={() => handleStartGame('SINGLE')}>
                        <Text style={styles.menuButtonText}>1 JOGADOR</Text>
                        <Text style={styles.menuButtonSub}>Errou, volta ao início</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={[styles.menuButton, styles.menuButtonSecondary]} onPress={() => handleStartGame('MULTI')}>
                        <Text style={styles.menuButtonText}>2 JOGADORES</Text>
                        <Text style={styles.menuButtonSub}>Quem vai mais longe?</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // 2. TELA DE INTERVALO (P1 -> P2) (ESTILO NOVO)
    if (appState === APP_STATES.INTERMISSION) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerPrompt}>
                    <Text style={styles.turnTitle}>Fim do Jogador 1</Text>
                    <Text style={styles.turnScore}>Nível alcançado: {scores.p1}</Text>
                    <View style={styles.divider} />
                    <Text style={styles.turnSubtitle}>Pronto, Jogador 2?</Text>
                    
                    <TouchableOpacity style={styles.mainButton} onPress={startPlayerTwo}>
                        <Text style={styles.mainButtonText}>INICIAR JOGADOR 2</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // 3. TELA DE GAME OVER (RESULTADOS) (ESTILO NOVO)
    if (appState === APP_STATES.GAME_OVER) {
        const p1 = scores.p1;
        const p2 = gameMode === 'MULTI' ? scores.p2 : 0;
        
        let title = "FIM DE JOGO";
        let message = `Nível: ${p1}`;
        let titleColor = COLORS.danger;

        if (gameMode === 'MULTI') {
            if (p1 > p2) {
                title = "JOGADOR 1 VENCEU!";
                titleColor = COLORS.primary;
            } else if (p2 > p1) {
                title = "JOGADOR 2 VENCEU!";
                titleColor = COLORS.secondary;
            } else {
                title = "EMPATE!";
                titleColor = COLORS.info;
            }
        }

        return (
            <SafeAreaView style={styles.container}>
                 <View style={styles.centerPrompt}>
                    <Text style={[styles.winnerTitle, { color: titleColor }]}>{title}</Text>
                    
                    {gameMode === 'MULTI' ? (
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
                    ) : (
                         <Text style={[styles.scoreValue, { marginBottom: 30 }]}>Nível {p1}</Text>
                    )}

                    
                    
                    <TouchableOpacity style={[styles.mainButton, { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.border }]} onPress={handleExitToMenu}>
                        <Text style={styles.mainButtonText}>VOLTAR AO MENU</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // 4. TELA DE JOGO (PLAYING)
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

            {/* HEADER ESTILIZADO */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                     {/* LADO ESQUERDO: Botão Voltar + Nível */}
                    <View style={styles.headerLeftGroup}>
                        <TouchableOpacity 
                            style={styles.backButton} 
                            onPress={handleExitToMenu}
                            activeOpacity={0.6}
                        >
                            <Text style={styles.backButtonText}>ᐸ</Text>
                        </TouchableOpacity>

                        <View style={styles.levelBadge}>
                            <Text style={styles.levelText}>NÍVEL {level}</Text>
                        </View>
                    </View>

                    {/* LADO DIREITO: Timer e Player */}
                    <View style={styles.headerRightGroup}>
                        <Text style={styles.timeText}>{TimeDisplay}</Text>
                        
                        {gameMode === 'MULTI' && (
                            <View style={[styles.playerBadge, { borderColor: currentPlayer === 1 ? COLORS.primary : COLORS.secondary, marginLeft: 10 }]}>
                                <Text style={[styles.playerText, { color: currentPlayer === 1 ? COLORS.primary : COLORS.secondary }]}>
                                    P{currentPlayer}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>

            {/* TIMER BARRA */}
            <View style={styles.timerWrapper}>
                <Timer 
                    key={`${currentPlayer}-${level}`} 
                    duration={timerDuration} 
                    onFinish={handleTimerFinish} 
                    isRunning={isTimerRunning}
                    onTimeUpdate={setTimeRemaining}
                />
            </View>
            
            {/* GRID */}
            <View style={[styles.gameArea, styles.centerContent]}>
                {gridData.length > 0 && (
                    <Grid
                        data={gridData}
                        gridSize={gridSize}
                        onItemPress={handleItemPress}
                        feedback={feedback}
                        isGridActive={isTimerRunning}
                    />
                )}
            </View>
            
            {/* FOOTER */}
            <View style={styles.footer}>
                <Text style={styles.instructionText}>
                    Encontre o item diferente antes que o tempo acabe.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    // --- MENU STYLES (IGUAL AO REFERENCE) ---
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
    // --- HEADER ESTILIZADO ---
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        height: 70,
        justifyContent: 'center',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerLeftGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerRightGroup: {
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
        marginLeft: -2,
        lineHeight: 22,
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
    timeText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.success,
        textAlign: 'right',
        fontVariant: ['tabular-nums'], // Evita pulos nos números
    },
    timerWrapper: {
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    // --- GAME AREA ---
    gameArea: {
        flex: 1,
        padding: 10,
    },
    footer: {
        padding: 20,
        backgroundColor: COLORS.bg,
        borderTopWidth: 1,
        borderColor: COLORS.border,
    },
    instructionText: {
        color: COLORS.text,
        textAlign: 'center',
        fontSize: 14,
        opacity: 0.6,
    },
    // --- TELAS DE INTERMISSION / RESULTADO ---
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